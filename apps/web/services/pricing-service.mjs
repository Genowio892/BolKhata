import { calculateStockAlerts } from './alert-service.mjs';

const MAX_RATE = 1_000_000_000;
const MAX_HISTORY = 200;
const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const validRate = (value) => { const rate = Number(value); return Number.isFinite(rate) && rate >= 0 && rate <= MAX_RATE ? rate : null; };

export function calculatePriceSuggestions({ inventory = [], movements = [], transactions = [], now = new Date(), demandThreshold = 1.5, maxIncreasePercent = 10, cooldownDays = 7 } = {}) {
  const threshold = Number(demandThreshold); const cap = Number(maxIncreasePercent); const cooldown = Number(cooldownDays);
  if (!Number.isFinite(threshold) || threshold <= 1 || !Number.isFinite(cap) || cap <= 0 || cap > 10 || !Number.isFinite(cooldown) || cooldown < 7) throw new RangeError('Pricing requires a demand threshold above 1, a maximum rise up to 10%, and at least a 7-day cooldown.');
  const nowTime = now instanceof Date ? now.getTime() : new Date(now).getTime();
  if (!Number.isFinite(nowTime)) throw new RangeError('Pricing needs a valid date.');
  const demand = calculateStockAlerts({ inventory, movements, transactions, now: new Date(nowTime) });
  const demandById = new Map(demand.map((row) => [row.itemId, row]));
  return inventory.map((item) => {
    const currentPrice = validRate(item.pricePerUnit);
    const baselinePrice = validRate(item.baselinePrice) ?? currentPrice;
    const sales = demandById.get(item.id) ?? { demand7: 0, demand28: 0 };
    const averageWeekly = sales.demand28 / 4;
    const ratio = averageWeekly > 0 ? sales.demand7 / averageWeekly : 0;
    const lastUpdate = item.lastPriceUpdateAt ? new Date(item.lastPriceUpdateAt).getTime() : null;
    const weeklyLimit = Number.isFinite(lastUpdate) && nowTime - lastUpdate < cooldown * 86_400_000;
    let suggestedPercent = null; let suggestedPrice = null; let status = 'unchanged';
    if (currentPrice === null || currentPrice <= 0) status = 'missing_rate';
    else if (ratio >= threshold && !weeklyLimit) {
      suggestedPercent = Math.min(cap, Math.round((ratio - 1) * 5 * 10) / 10);
      if (suggestedPercent > 0) {
        suggestedPrice = roundMoney(currentPrice * (1 + suggestedPercent / 100));
        status = suggestedPrice > currentPrice ? 'suggestion' : 'unchanged';
      }
    } else if (ratio >= threshold && weeklyLimit) status = 'cooldown';
    return { itemId: item.id ?? null, name: String(item.name ?? 'Item'), currentPrice, baselinePrice, demand7: sales.demand7, weeklyAverage28: roundMoney(averageWeekly), demandRatio: Number(ratio.toFixed(3)), suggestedPercent, suggestedPrice, status, lastPriceUpdateAt: item.lastPriceUpdateAt ?? null };
  });
}

export function createPricingService({ getData, inventoryStore, persist = () => {}, provider = globalThis.bolKhataRateProvider, now = () => new Date(), demandThreshold = 1.5, maxIncreasePercent = 10, cooldownDays = 7 } = {}) {
  if (typeof getData !== 'function') throw new TypeError('PricingService requires a getData function.');
  if (!inventoryStore) throw new TypeError('PricingService requires the shared inventory store.');
  let evaluating = false;
  let evaluateAgain = false;

  function data() {
    const current = getData();
    if (!current) throw new Error('Pricing data is not available.');
    if (!current.settings || typeof current.settings !== 'object') current.settings = {};
    return current;
  }

  function options() {
    const current = data();
    return { inventory: current.inventory ?? [], movements: current.inventoryMovements ?? [], transactions: current.transactions ?? [], now: now(), demandThreshold, maxIncreasePercent, cooldownDays };
  }

  function getSuggestions() {
    return calculatePriceSuggestions(options()).filter((row) => row.status === 'suggestion');
  }

  function commitRate(itemId, price, reason, demandRatio = null) {
    const current = data();
    const item = (current.inventory ?? []).find((row) => row.id === itemId);
    if (!item) throw new Error('Inventory item was not found.');
    const nextPrice = validRate(price);
    if (nextPrice === null || nextPrice <= 0) throw new RangeError('Rate must be a finite positive amount.');
    const previousPrice = validRate(item.pricePerUnit);
    if (previousPrice === null || previousPrice <= 0) throw new RangeError('Set a valid current rate before updating it.');
    const changedAt = now().toISOString();
    const baselinePrice = validRate(item.baselinePrice) ?? previousPrice;
    const history = Array.isArray(item.rateHistory) ? item.rateHistory.slice(-MAX_HISTORY + 1) : [];
    history.push({ previousPrice, price: nextPrice, baselinePrice, changedAt, reason, ...(demandRatio === null ? {} : { demandRatio }) });
    inventoryStore.updateItem(itemId, { pricePerUnit: nextPrice, baselinePrice, rateHistory: history, lastPriceUpdateAt: changedAt }, 'pricing_rate_updated', { persist: false });
    persist('pricing_rate_updated', { itemId, item: item.name, previousPrice, price: nextPrice, reason, demandRatio });
    return { ok: true, item: (current.inventory ?? []).find((row) => row.id === itemId), previousPrice, price: nextPrice, changedAt };
  }

  function evaluate() {
    if (evaluating) { evaluateAgain = true; return { suggestions: getSuggestions(), applied: [] }; }
    evaluating = true;
    const current = data(); const metadataUpdates = [];
    for (const item of current.inventory ?? []) {
      const price = validRate(item.pricePerUnit);
      if (price === null) continue;
      const changes = {};
      if (validRate(item.baselinePrice) === null) changes.baselinePrice = price;
      if (!Array.isArray(item.rateHistory)) changes.rateHistory = [];
      if (Object.keys(changes).length) metadataUpdates.push({ id: item.id, changes });
    }
    if (metadataUpdates.length) {
      inventoryStore.updateItems(metadataUpdates, 'pricing_baseline_initialized', { persist: false });
      persist('pricing_baseline_initialized', { count: metadataUpdates.length });
    }
    let suggestions = getSuggestions(); const applied = [];
    if (current.settings.autoApplyPricing === true) {
      for (const suggestion of suggestions) {
        const result = commitRate(suggestion.itemId, suggestion.suggestedPrice, 'demand_auto_apply', suggestion.demandRatio);
        applied.push(result);
      }
      if (applied.length) suggestions = getSuggestions();
    }
    const result = { suggestions, applied };
    evaluating = false;
    if (evaluateAgain) { evaluateAgain = false; return evaluate(); }
    return result;
  }

  function applySuggestedRate(itemId) {
    const suggestion = getSuggestions().find((row) => row.itemId === itemId);
    if (!suggestion) return { ok: false, message: 'There is no current demand-based rate suggestion for this item.' };
    return commitRate(itemId, suggestion.suggestedPrice, 'owner_confirmed_demand', suggestion.demandRatio);
  }

  function setPrices(updates = []) {
    const changes = updates.map(({ itemId, price }) => {
      const parsed = validRate(price);
      if (parsed === null || parsed <= 0) throw new RangeError('Rate must be a finite positive amount.');
      const item = (data().inventory ?? []).find((row) => row.id === itemId);
      if (!item) throw new Error('Inventory item was not found.');
      const previousPrice = validRate(item.pricePerUnit);
      if (previousPrice === parsed) return null;
      if (previousPrice === null || previousPrice <= 0) throw new RangeError('Set a valid current rate before updating it.');
      const changedAt = now().toISOString();
      const baselinePrice = validRate(item.baselinePrice) ?? previousPrice;
      const history = Array.isArray(item.rateHistory) ? item.rateHistory.slice(-MAX_HISTORY + 1) : [];
      history.push({ previousPrice, price: parsed, baselinePrice, changedAt, reason: 'owner_manual' });
      return { itemId, changes: { pricePerUnit: parsed, baselinePrice, rateHistory: history, lastPriceUpdateAt: changedAt }, previousPrice, price: parsed };
    }).filter(Boolean);
    if (changes.length) {
      inventoryStore.updateItems(changes.map(({ itemId, changes: patch }) => ({ id: itemId, changes: patch })), 'pricing_rate_updated', { persist: false });
      persist('pricing_rate_updated', { updates: changes.map(({ itemId, previousPrice, price }) => ({ itemId, previousPrice, price, reason: 'owner_manual' })) });
    }
    return changes;
  }

  function setAutoApply(enabled) {
    if (typeof enabled !== 'boolean') throw new TypeError('Auto-apply setting must be true or false.');
    data().settings.autoApplyPricing = enabled;
    persist('pricing_auto_apply_updated', { enabled });
    return enabled ? evaluate() : { suggestions: getSuggestions(), applied: [] };
  }

  async function getOfficialIndex(itemId) {
    const item = (data().inventory ?? []).find((row) => row.id === itemId);
    if (!item || typeof provider?.getOfficialIndex !== 'function') return null;
    return provider.getOfficialIndex({ item: { id: item.id, name: item.name }, asOf: now().toISOString() });
  }

  return Object.freeze({ getSuggestions, evaluate, applySuggestedRate, setPrices, setAutoApply, getOfficialIndex, provider });
}

export const PricingService = Object.freeze({ create: createPricingService, calculate: calculatePriceSuggestions });
if (typeof window !== 'undefined') window.PricingService = PricingService;
