const MAX_QUANTITY = 1_000_000_000;
const MAX_MOVEMENTS = 2_000;
const unitTable = Object.freeze({
  kg: { base: 'kg', factor: 1 }, kilo: { base: 'kg', factor: 1 },
  g: { base: 'kg', factor: 0.001 }, gram: { base: 'kg', factor: 0.001 }, grams: { base: 'kg', factor: 0.001 },
  litre: { base: 'litre', factor: 1 }, liter: { base: 'litre', factor: 1 }, l: { base: 'litre', factor: 1 },
  ml: { base: 'litre', factor: 0.001 }, piece: { base: 'piece', factor: 1 }, pieces: { base: 'piece', factor: 1 },
  packet: { base: 'packet', factor: 1 }, packets: { base: 'packet', factor: 1 }, dozen: { base: 'piece', factor: 12 },
});

const roundQuantity = (value) => Math.round((value + Number.EPSILON) * 1000) / 1000;
const roundPrice = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const finiteNonnegative = (value, label, { positive = false } = {}) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > MAX_QUANTITY || (positive && number <= 0)) throw new RangeError(`${label} must be a valid ${positive ? 'positive ' : ''}number.`);
  return number;
};
const clone = (value) => JSON.parse(JSON.stringify(value));
const normalizeUnit = (unit) => String(unit ?? '').trim().toLocaleLowerCase();

function validateThresholds(item, settings = {}) {
  const unit = normalizeUnit(settings.unit ?? item.unit);
  const countUnit = ['piece', 'pieces', 'packet', 'packets'].includes(unit);
  const fallbackReorder = countUnit ? 10 : 5;
  const reorderLevel = finiteNonnegative(settings.reorderLevel ?? item.reorderLevel ?? item.lowStockThreshold ?? fallbackReorder, 'Reorder level');
  const maxStockLevel = finiteNonnegative(settings.maxStockLevel ?? item.maxStockLevel ?? Math.max(reorderLevel * 6, countUnit ? 60 : 30), 'Maximum stock level');
  if (maxStockLevel <= reorderLevel) throw new RangeError('Maximum stock level must be above the reorder level.');
  return { reorderLevel, maxStockLevel };
}

function convertToUnit(quantity, fromUnit, toUnit) {
  const from = unitTable[normalizeUnit(fromUnit)];
  const to = unitTable[normalizeUnit(toUnit)];
  if (!from || !to || from.base !== to.base) throw new RangeError('Choose a compatible stock unit.');
  return roundQuantity(quantity * from.factor / to.factor);
}

function validateInventory(items) {
  return items.map((item, index) => {
    if (!item || typeof item !== 'object' || !String(item.name ?? '').trim()) throw new TypeError('Every inventory item needs a name.');
    const quantity = roundQuantity(finiteNonnegative(item.quantity ?? 0, `Inventory quantity ${index + 1}`));
    const pricePerUnit = item.pricePerUnit === null || item.pricePerUnit === undefined || item.pricePerUnit === ''
      ? item.pricePerUnit
      : roundPrice(finiteNonnegative(item.pricePerUnit, `Inventory price ${index + 1}`));
    return { ...item, id: item.id ?? `stock-${index}-${String(item.name).trim().toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')}`, quantity, ...(pricePerUnit === undefined ? {} : { pricePerUnit }) };
  });
}

function movementFor(item, change, reason, now) {
  return { id: `move-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`, time: now.toISOString(), itemId: item.id ?? null, item: item.name ?? '', change: roundQuantity(change), unit: item.unit ?? '', reason };
}

export function createInventoryService({
  getData,
  persist = () => {},
  notify = () => {},
  owner = () => 'local',
  storage = globalThis.localStorage,
  eventTarget = globalThis.window,
  channelFactory = typeof globalThis.BroadcastChannel === 'function' ? (name) => new globalThis.BroadcastChannel(name) : null,
  crossTab = true,
  now = () => new Date(),
} = {}) {
  if (typeof getData !== 'function') throw new TypeError('InventoryService requires a getData function.');
  const listeners = new Set();
  const sourceId = `tab-${Math.random().toString(36).slice(2, 10)}`;
  const seen = new Set();
  const channel = crossTab ? channelFactory?.('bolkhata-inventory') ?? null : null;

  function data() {
    const current = getData();
    if (!current) throw new Error('Inventory data is not available.');
    if (!Array.isArray(current.inventory)) current.inventory = [];
    if (!Array.isArray(current.inventoryMovements)) current.inventoryMovements = [];
    return current;
  }

  function emit(action, details, { broadcast = true } = {}) {
    const current = data();
    const message = {
      id: `${sourceId}-${now().getTime()}-${Math.random().toString(36).slice(2, 8)}`,
      sourceId, owner: String(typeof owner === 'function' ? owner() : owner), action,
      details: clone(details), inventory: clone(current.inventory), movements: clone(current.inventoryMovements),
    };
    seen.add(message.id);
    for (const listener of listeners) listener(message);
    notify(message);
    if (broadcast && channel) {
      try { channel.postMessage(message); } catch { /* Local persistence and subscribers still receive the mutation. */ }
    }
    if (broadcast && !channel && storage?.setItem) {
      try { storage.setItem(`bolkhata:inventory-sync:${encodeURIComponent(message.owner)}`, JSON.stringify(message)); } catch { /* BroadcastChannel remains available where storage is restricted. */ }
    }
    return message;
  }

  function persistAndEmit(action, details, options = {}) {
    if (options.persist !== false) persist(action, details);
    return emit(action, details, options);
  }

  function record(item, change, reason) {
    const current = data();
    current.inventoryMovements.push(movementFor(item, change, reason, now()));
    if (current.inventoryMovements.length > MAX_MOVEMENTS) current.inventoryMovements.splice(0, current.inventoryMovements.length - MAX_MOVEMENTS);
  }

  function receive(message) {
    if (!message || message.sourceId === sourceId || !message.id || seen.has(message.id)) return;
    const currentOwner = String(typeof owner === 'function' ? owner() : owner);
    if (String(message.owner) !== currentOwner || !Array.isArray(message.inventory)) return;
    let syncedInventory;
    try { syncedInventory = validateInventory(message.inventory); } catch { return; }
    seen.add(message.id);
    data().inventory = syncedInventory;
    data().inventoryMovements = Array.isArray(message.movements) ? clone(message.movements) : data().inventoryMovements;
    persist('inventory_synced', { action: message.action, sourceId: message.sourceId });
    const localMessage = { ...message, remote: true };
    for (const listener of listeners) listener(localMessage);
    notify(localMessage);
  }

  if (channel) channel.onmessage = (event) => receive(event.data);
  const storageListener = (event) => {
    if (event?.newValue) {
      try { receive(JSON.parse(event.newValue)); } catch { /* Ignore unrelated or malformed storage events. */ }
    }
  };
  eventTarget?.addEventListener?.('storage', storageListener);

  function adjustQuantity(itemId, delta, reason = 'stock_adjustment', options = {}) {
    const change = Number(delta);
    if (!Number.isFinite(change) || change === 0 || Math.abs(change) > MAX_QUANTITY) throw new RangeError('Stock change must be a finite, nonzero number.');
    const item = data().inventory.find((entry) => entry.id === itemId);
    if (!item) throw new Error('Inventory item was not found.');
    const current = finiteNonnegative(item.quantity ?? 0, 'Current stock');
    const roundedChange = roundQuantity(change);
    if (roundedChange === 0) throw new RangeError('Stock change is below the supported precision.');
    const next = roundQuantity(current + roundedChange);
    if (next < 0) throw new RangeError('Stock cannot go below zero.');
    if (next > MAX_QUANTITY) throw new RangeError('Stock quantity is too large.');
    item.quantity = next;
    item.updatedAt = now().toISOString();
    record(item, roundedChange, reason);
    persistAndEmit(reason, { itemId, item: item.name, change: roundedChange, unit: item.unit }, options);
    return item;
  }

  function restock(itemId, quantity, inputUnit, pricePerUnit, options = {}) {
    const added = finiteNonnegative(quantity, 'Restock quantity', { positive: true });
    const item = data().inventory.find((entry) => entry.id === itemId);
    if (!item) throw new Error('Inventory item was not found.');
    const unit = normalizeUnit(item.unit || inputUnit);
    const baseUnit = unit === 'g' ? 'kg' : unit === 'ml' ? 'litre' : unit;
    const converted = convertToUnit(added, inputUnit || unit, baseUnit);
    if (converted <= 0) throw new RangeError('Restock quantity is below the supported precision.');
    const current = finiteNonnegative(item.quantity ?? 0, 'Current stock');
    if (current + converted > MAX_QUANTITY) throw new RangeError('Restock quantity is too large.');
    const thresholds = validateThresholds(item, { ...(options.itemSettings ?? {}), unit: baseUnit });
    item.quantity = roundQuantity(current + converted);
    item.unit = baseUnit;
    Object.assign(item, thresholds);
    if (pricePerUnit !== null && pricePerUnit !== undefined && pricePerUnit !== '') item.pricePerUnit = roundPrice(finiteNonnegative(pricePerUnit, 'Price'));
    item.updatedAt = now().toISOString();
    record(item, converted, 'restock');
    persistAndEmit('stock_restocked', { itemId, item: item.name, change: converted, unit: baseUnit, pricePerUnit: item.pricePerUnit ?? null }, options);
    return item;
  }

  function addItem(input, options = {}) {
    const name = String(input?.name ?? '').trim();
    if (!name) throw new RangeError('Item name is required.');
    const quantity = finiteNonnegative(input.quantity, 'Initial quantity', { positive: true });
    const inputUnit = normalizeUnit(input.inputUnit ?? input.unit);
    if (!unitTable[inputUnit]) throw new RangeError('Choose a valid stock unit.');
    const unit = unitTable[inputUnit].base;
    const converted = convertToUnit(quantity, inputUnit, unit);
    if (converted <= 0) throw new RangeError('Initial quantity is below the supported precision.');
    const pricePerUnit = input.pricePerUnit === null || input.pricePerUnit === undefined || input.pricePerUnit === '' ? undefined : roundPrice(finiteNonnegative(input.pricePerUnit, 'Price'));
    const thresholds = validateThresholds(input, { unit, reorderLevel: input.reorderLevel, maxStockLevel: input.maxStockLevel });
    const item = { ...input, ...thresholds, id: input.id || `stock-${now().getTime()}-${Math.random().toString(36).slice(2, 7)}`, name, quantity: converted, unit, ...(pricePerUnit === undefined ? {} : { pricePerUnit }), updatedAt: now().toISOString() };
    delete item.inputUnit;
    data().inventory.push(item);
    record(item, converted, 'stock_added');
    persistAndEmit('stock_added', { itemId: item.id, item: name, change: converted, unit }, options);
    return item;
  }

  function updateItems(updates, reason = 'inventory_edited', options = {}) {
    const prepared = updates.map(({ id, changes }) => {
      const item = data().inventory.find((entry) => entry.id === id);
      if (!item) throw new Error(`Inventory item ${id} was not found.`);
      const patch = { ...changes };
      if (Object.hasOwn(patch, 'quantity')) patch.quantity = roundQuantity(finiteNonnegative(patch.quantity, 'Quantity'));
      if (Object.hasOwn(patch, 'pricePerUnit')) patch.pricePerUnit = roundPrice(finiteNonnegative(patch.pricePerUnit, 'Price'));
      if (Object.hasOwn(patch, 'reorderLevel') || Object.hasOwn(patch, 'maxStockLevel')) Object.assign(patch, validateThresholds(item, patch));
      return { item, patch };
    });
    const changed = [];
    for (const { item, patch } of prepared) {
      const before = finiteNonnegative(item.quantity ?? 0, 'Current stock');
      Object.assign(item, patch, { updatedAt: now().toISOString() });
      const delta = roundQuantity((Number(item.quantity) || 0) - before);
      record(item, delta, reason);
      changed.push({ itemId: item.id, item: item.name, change: delta, unit: item.unit });
    }
    persistAndEmit(reason, { items: changed }, options);
    return changed;
  }

  function replaceInventory(items, { reason = 'inventory_replaced', previousItems = data().inventory, movementLog = data().inventoryMovements, ...options } = {}) {
    if (!Array.isArray(items)) throw new TypeError('Inventory must be an array.');
    const current = data();
    current.inventoryMovements = Array.isArray(movementLog) ? clone(movementLog) : [];
    current.inventory = validateInventory(items);
    const before = new Map((previousItems ?? []).map((item) => [item.id, item]));
    const after = new Map(current.inventory.map((item) => [item.id, item]));
    const ids = new Set([...before.keys(), ...after.keys()]);
    for (const id of ids) {
      const oldItem = before.get(id); const newItem = after.get(id); const item = newItem ?? oldItem;
      const oldQuantity = Number(oldItem?.quantity) || 0; const newQuantity = Number(newItem?.quantity) || 0;
      if (!oldItem || !newItem || oldQuantity !== newQuantity || oldItem.unit !== newItem.unit) record(item, newQuantity - oldQuantity, reason);
    }
    persistAndEmit(reason, { count: current.inventory.length }, options);
    return current.inventory;
  }

  return Object.freeze({
    getItems: () => data().inventory,
    getMovements: () => data().inventoryMovements,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    adjustQuantity,
    restock,
    addItem,
    updateItems,
    updateItem(id, changes, reason, options) { return updateItems([{ id, changes }], reason, options)[0]; },
    replaceInventory,
    close() { channel?.close?.(); eventTarget?.removeEventListener?.('storage', storageListener); listeners.clear(); },
  });
}

export const InventoryService = Object.freeze({ create: createInventoryService });
if (typeof window !== 'undefined') window.InventoryService = InventoryService;
