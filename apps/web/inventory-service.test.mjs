import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createInventoryService } from './services/inventory-service.mjs';

function harness(options = {}) {
  const state = { inventory: [{ id: 'rice', name: 'Rice', quantity: 10, unit: 'kg', pricePerUnit: 50 }], inventoryMovements: [] };
  const saved = []; const events = [];
  const service = createInventoryService({ getData: () => state, persist: (...args) => saved.push(args), notify: (event) => events.push(event), crossTab: options.crossTab ?? false, now: () => new Date('2026-01-02T03:04:05.000Z'), ...options });
  return { state, saved, events, service };
}

test('restock adds converted quantity to existing stock and logs it', () => {
  const { state, saved, events, service } = harness();
  service.restock('rice', 500, 'g', 55);
  assert.equal(state.inventory[0].quantity, 10.5);
  assert.equal(state.inventory[0].pricePerUnit, 55);
  assert.equal(state.inventoryMovements[0].change, 0.5);
  assert.equal(state.inventoryMovements[0].reason, 'restock');
  assert.equal(saved.length, 1);
  assert.equal(events.length, 1);
});

test('stock sale mutations persist and reject negative stock', () => {
  const { state, service } = harness();
  service.adjustQuantity('rice', -4, 'voice_sale');
  assert.equal(state.inventory[0].quantity, 6);
  assert.equal(state.inventoryMovements[0].reason, 'voice_sale');
  assert.throws(() => service.adjustQuantity('rice', -7, 'voice_sale'), /below zero/);
  assert.equal(state.inventory[0].quantity, 6);
});

test('adds items, updates prices, and records stock changes', () => {
  const { state, service, saved } = harness();
  const item = service.addItem({ name: 'Sugar', quantity: 500, inputUnit: 'g', pricePerUnit: 42 });
  assert.equal(item.quantity, 0.5);
  assert.equal(item.unit, 'kg');
  service.updateItem(item.id, { quantity: 1.25, pricePerUnit: 45 }, 'inventory_edited');
  assert.equal(state.inventory[1].quantity, 1.25);
  assert.equal(state.inventory[1].pricePerUnit, 45);
  assert.equal(state.inventoryMovements[1].change, 0.75);
  assert.equal(saved.length, 2);
});

test('stores editable reorder and maximum levels with sensible defaults', () => {
  const { state, service } = harness();
  const added = service.addItem({ name: 'Eggs', quantity: 12, inputUnit: 'piece' });
  assert.equal(added.reorderLevel, 10);
  assert.equal(added.maxStockLevel, 60);
  service.restock('rice', 1, 'kg', null, { itemSettings: { reorderLevel: 3, maxStockLevel: 24 } });
  assert.equal(state.inventory[0].reorderLevel, 3);
  assert.equal(state.inventory[0].maxStockLevel, 24);
  assert.throws(() => service.updateItem('rice', { reorderLevel: 10, maxStockLevel: 5 }), /above the reorder/u);
});

test('replacement records import and reset stock deltas while retaining movement history', () => {
  const { state, service } = harness();
  const previous = structuredClone(state.inventory);
  state.inventory = [{ id: 'rice', name: 'Rice', quantity: 4, unit: 'kg' }, { id: 'salt', name: 'Salt', quantity: 3, unit: 'kg' }];
  service.replaceInventory(state.inventory, { previousItems: previous, reason: 'backup_import', persist: false });
  assert.deepEqual(state.inventoryMovements.map((movement) => movement.change), [-6, 3]);
  const priorLog = structuredClone(state.inventoryMovements);
  state.inventory = [];
  service.replaceInventory([], { previousItems: [{ id: 'rice', name: 'Rice', quantity: 4, unit: 'kg' }, { id: 'salt', name: 'Salt', quantity: 3, unit: 'kg' }], movementLog: priorLog, reason: 'inventory_reset', persist: false });
  assert.equal(state.inventory.length, 0);
  assert.equal(state.inventoryMovements.length, 4);
  assert.equal(state.inventoryMovements.at(-1).reason, 'inventory_reset');
});

test('subscribers receive updates and can unsubscribe', () => {
  const { service } = harness(); let count = 0;
  const unsubscribe = service.subscribe(() => { count += 1; });
  service.adjustQuantity('rice', -1, 'manual_sale');
  unsubscribe();
  service.adjustQuantity('rice', -1, 'manual_sale');
  assert.equal(count, 1);
});

test('validates prices, quantity, units, and malformed stock changes', () => {
  const { service } = harness();
  assert.throws(() => service.restock('rice', -1, 'kg'), /positive/);
  assert.throws(() => service.restock('rice', 1, 'litre'), /compatible/);
  assert.throws(() => service.addItem({ name: 'Invalid', quantity: Infinity, inputUnit: 'kg' }), /valid positive/);
  assert.throws(() => service.updateItem('rice', { pricePerUnit: NaN }), /valid number/);
});

test('receives same-owner cross-tab messages without rebroadcasting', () => {
  const posted = []; const storageWrites = [];
  const channel = { onmessage: null, postMessage: (message) => posted.push(message), close() {} };
  const storage = { setItem: (...args) => storageWrites.push(args) };
  const { state, saved, events, service } = harness({ channelFactory: () => channel, storage, owner: () => 'store-1', crossTab: true });
  const message = { id: 'external-1', sourceId: 'other-tab', owner: 'store-1', action: 'restock', inventory: [{ id: 'rice', name: 'Rice', quantity: 18, unit: 'kg' }], movements: [{ id: 'm1', item: 'Rice', change: 8 }] };
  channel.onmessage({ data: message });
  channel.onmessage({ data: message });
  assert.equal(state.inventory[0].quantity, 18);
  assert.equal(saved[0][0], 'inventory_synced');
  assert.equal(events.filter((event) => event.remote).length, 1);
  assert.equal(posted.length, 0);
  assert.equal(storageWrites.length, 0);
  service.close();
});

test('uses storage events to sync when BroadcastChannel is unavailable', () => {
  const listeners = new Map(); const saved = []; const state = { inventory: [], inventoryMovements: [] };
  const eventTarget = { addEventListener: (type, listener) => listeners.set(type, listener), removeEventListener: (type) => listeners.delete(type) };
  const service = createInventoryService({ getData: () => state, persist: (...args) => saved.push(args), owner: () => 'store-2', eventTarget, channelFactory: null, crossTab: true });
  listeners.get('storage')({ newValue: JSON.stringify({ id: 'storage-1', sourceId: 'other', owner: 'store-2', action: 'restock', inventory: [{ id: 'i1', name: 'Rice', quantity: 4, unit: 'kg' }], movements: [] }) });
  assert.equal(state.inventory[0].quantity, 4);
  assert.equal(saved[0][0], 'inventory_synced');
  service.close();
});
