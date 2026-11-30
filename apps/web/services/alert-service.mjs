const MAX_NUMBER = 1_000_000_000;
const MAX_DEMAND_WEEKS = 52;
const UNIT_FACTORS = Object.freeze({
  kg: { base: 'kg', factor: 1 }, kilo: { base: 'kg', factor: 1 },
  g: { base: 'kg', factor: 0.001 }, gram: { base: 'kg', factor: 0.001 }, grams: { base: 'kg', factor: 0.001 },
  litre: { base: 'litre', factor: 1 }, liter: { base: 'litre', factor: 1 }, l: { base: 'litre', factor: 1 }, ml: { base: 'litre', factor: 0.001 },
  piece: { base: 'piece', factor: 1 }, pieces: { base: 'piece', factor: 1 }, packet: { base: 'packet', factor: 1 }, packets: { base: 'packet', factor: 1 }, dozen: { base: 'piece', factor: 12 },
});
const normalize = (value) => String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/gu, ' ').trim();
const valid = (value) => { const number = Number(value); return Number.isFinite(number) && number >= 0 && number <= MAX_NUMBER ? number : null; };
const round3 = (value) => Math.round((value + Number.EPSILON) * 1000) / 1000;

function baseQuantity(quantity, sourceUnit, itemUnit) {
  const value = valid(quantity); const from = UNIT_FACTORS[normalize(sourceUnit)]; const to = UNIT_FACTORS[normalize(itemUnit)];
  if (value === null || !from || !to || from.base !== to.base) return null;
  return round3(value * from.factor / to.factor);
}

function thresholdsFor(item) {
  const countUnit = ['piece', 'pieces', 'packet', 'packets'].includes(normalize(item.unit));
  const fallbackReorder = countUnit ? 10 : 5;
  const storedReorder = valid(item.reorderLevel ?? item.lowStockThreshold);
  const reorderLevel = storedReorder ?? fallbackReorder;
  const fallbackMax = Math.max(reorderLevel * 6, countUnit ? 60 : 30);
  const storedMax = valid(item.maxStockLevel);
  const maxStockLevel = storedMax !== null && storedMax > reorderLevel ? storedMax : fallbackMax;
  return { reorderLevel, maxStockLevel };
}

function timestamp(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.getTime() : null;
}

function summarizeStock({ name, status, quantity, unit, daysRemaining }) {
  const amount = Number(quantity.toFixed(3)).toString();
  if (status === 'overstock') return `${name} overstock`;
  if (status === 'out') return `${name} out of stock: ${amount} ${unit} left`;
  if (status === 'low') return `${name} low: ${amount} ${unit} left${daysRemaining === null ? '' : ` (about ${daysRemaining} days)`}`;
  return `${name} healthy: ${amount} ${unit} left`;
}

export function calculateStockAlerts({ inventory = [], movements = [], transactions = [], now = new Date(), demandWeeks = 8 } = {}) {
  const nowTime = now instanceof Date ? now.getTime() : timestamp(now);
  if (nowTime === null || !Number.isFinite(nowTime)) throw new RangeError('Alert calculation needs a valid date.');
  const horizon7 = nowTime - 7 * 86_400_000;
  const horizon28 = nowTime - 28 * 86_400_000;
  const weeks = Number(demandWeeks);
  if (!Number.isFinite(weeks) || weeks <= 0 || weeks > MAX_DEMAND_WEEKS) throw new RangeError('Demand weeks must be between 0 and 52.');
  const sales = new Map();
  const saleMovements = [];
  const addSale = (item, quantity, unit, date, source) => {
    const when = timestamp(date); const moved = baseQuantity(quantity, unit, item.unit);
    if (when === null || when > nowTime || when < horizon28 || moved === null || moved <= 0) return;
    const row = sales.get(item.id) ?? { last7: 0, last28: 0 };
    row.last28 += moved;
    if (when >= horizon7) row.last7 += moved;
    sales.set(item.id, row);
    if (source === 'movement') saleMovements.push({ itemId: item.id, when, quantity: moved });
  };

  for (const movement of movements) {
    if (!['voice_sale', 'manual_sale'].includes(movement.reason) || Number(movement.change) >= 0) continue;
    const item = inventory.find((entry) => entry.id === movement.itemId);
    if (item) addSale(item, Math.abs(Number(movement.change)), movement.unit || item.unit, movement.time, 'movement');
  }
  for (const transaction of transactions) {
    if (!['debit', 'paid'].includes(transaction.type)) continue;
    const quantity = valid(transaction.quantity);
    if (quantity === null || quantity <= 0) continue;
    const item = inventory.find((entry) => normalize(entry.name) === normalize(transaction.service));
    if (!item) continue;
    const when = timestamp(transaction.date);
    if (when === null) continue;
    const duplicateMovement = saleMovements.some((movement) => movement.itemId === item.id && Math.abs(movement.when - when) <= 10_000);
    if (!duplicateMovement) addSale(item, quantity, transaction.unit || item.unit, transaction.date, 'transaction');
  }

  return inventory.map((item) => {
    const quantity = valid(item.quantity) ?? 0;
    const unit = item.unit || 'piece';
    const thresholds = thresholdsFor(item);
    const demand = sales.get(item.id) ?? { last7: 0, last28: 0 };
    const weeklyDemand = demand.last7 > 0 ? demand.last7 : demand.last28 / 4;
    const dailyDemand = demand.last7 > 0 ? demand.last7 / 7 : demand.last28 > 0 ? demand.last28 / 28 : 0;
    const daysRemaining = quantity <= 0 || dailyDemand <= 0 ? null : Math.ceil(quantity / dailyDemand);
    let status = 'healthy';
    if (quantity <= 0) status = 'out';
    else if (quantity < thresholds.reorderLevel) status = 'low';
    else if (quantity > thresholds.maxStockLevel || (weeklyDemand > 0 && quantity > weeklyDemand * weeks)) status = 'overstock';
    const alert = { itemId: item.id ?? null, name: String(item.name ?? 'Item'), quantity, unit, status, ...thresholds, demand7: round3(demand.last7), demand28: round3(demand.last28), daysRemaining };
    alert.summary = summarizeStock(alert);
    return alert;
  });
}

export function createAlertService({ getData, persist = () => {}, onNotify = () => {}, now = () => new Date(), demandWeeks = 8 } = {}) {
  if (typeof getData !== 'function') throw new TypeError('AlertService requires a getData function.');

  function getAlerts() {
    const data = getData() ?? {};
    return calculateStockAlerts({ inventory: data.inventory ?? [], movements: data.inventoryMovements ?? [], transactions: data.transactions ?? [], now: now(), demandWeeks });
  }

  function evaluate() {
    const data = getData();
    if (!data) return { alerts: [], transitions: [] };
    const alerts = getAlerts();
    const previous = data.inventoryAlertStates;
    const initialized = previous && typeof previous === 'object' && !Array.isArray(previous);
    const transitions = initialized ? alerts.filter((alert) => previous[alert.itemId] !== undefined && previous[alert.itemId] !== alert.status) : [];
    const newItemAlerts = initialized ? alerts.filter((alert) => previous[alert.itemId] === undefined && alert.status !== 'healthy') : [];
    const notifications = [...transitions, ...newItemAlerts].map((alert) => ({ ...alert, notification: alert.status === 'healthy' ? `${alert.name} is back to a healthy stock level` : alert.summary }));
    const next = Object.fromEntries(alerts.filter((alert) => alert.itemId !== null).map((alert) => [alert.itemId, alert.status]));
    const changed = !initialized || JSON.stringify(previous) !== JSON.stringify(next);
    data.inventoryAlertStates = next;
    if (changed) persist(initialized ? 'stock_alerts_updated' : 'stock_alerts_initialized', { transitions: notifications.map(({ itemId, status }) => ({ itemId, status })) });
    if (notifications.length) onNotify(notifications);
    return { alerts, transitions: notifications };
  }

  return Object.freeze({
    getAlerts,
    evaluate,
    thresholdDefaults: thresholdsFor,
    getAttention: () => getAlerts().filter((alert) => alert.status !== 'healthy'),
    demandWeeks,
  });
}

export const AlertService = Object.freeze({ create: createAlertService, calculate: calculateStockAlerts });
if (typeof window !== 'undefined') window.AlertService = AlertService;
