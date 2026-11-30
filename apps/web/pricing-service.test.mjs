import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { calculatePriceSuggestions, createPricingService } from './services/pricing-service.mjs';

const require = createRequire(import.meta.url);
const { createRateProvider } = require('./services/rate-provider.js');
const now = new Date('2026-01-29T12:00:00.000Z');

function sampleData({ highDemand = false, autoApplyPricing } = {}) {
  const movements = highDemand
    ? [
        { id: 'recent', itemId: 'rice', change: -8, unit: 'kg', reason: 'voice_sale', time: '2026-01-28T12:00:00.000Z' },
        { id: 'old', itemId: 'rice', change: -2, unit: 'kg', reason: 'manual_sale', time: '2026-01-10T12:00:00.000Z' },
      ]
    : [1, 8, 15, 22].map((days, index) => ({ id: `sale-${index}`, itemId: 'rice', change: -2, unit: 'kg', reason: 'manual_sale', time: new Date(now.getTime() - days * 86_400_000).toISOString() }));
  return { inventory: [{ id: 'rice', name: 'Rice', quantity: 20, unit: 'kg', pricePerUnit: 50 }], inventoryMovements: movements, transactions: [], settings: { ...(autoApplyPricing === undefined ? {} : { autoApplyPricing }) } };
}

function harness(options = {}) {
  const state = sampleData(options); const saved = []; const listeners = new Set();
  const store = {
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    updateItem(id, changes) { const item = state.inventory.find((row) => row.id === id); Object.assign(item, changes); for (const listener of listeners) listener(); return item; },
    updateItems(updates) { for (const { id, changes } of updates) Object.assign(state.inventory.find((row) => row.id === id), changes); for (const listener of listeners) listener(); },
  };
  const service = createPricingService({ getData: () => state, inventoryStore: store, persist: (...args) => saved.push(args), now: () => now, provider: options.provider });
  return { state, saved, service };
}

test('flat or low demand leaves the shop rate unchanged', () => {
  const [row] = calculatePriceSuggestions({ inventory: sampleData().inventory, movements: sampleData().inventoryMovements, now });
  assert.equal(row.status, 'unchanged');
  assert.equal(row.suggestedPrice, null);
});

test('high demand suggests a rate rise capped at ten percent without changing the current rate', () => {
  const data = sampleData({ highDemand: true });
  const [row] = calculatePriceSuggestions({ inventory: data.inventory, movements: data.inventoryMovements, now });
  assert.equal(row.status, 'suggestion');
  assert.equal(row.suggestedPercent, 10);
  assert.equal(row.suggestedPrice, 55);
  assert.equal(data.inventory[0].pricePerUnit, 50);
});

test('suggestions respect the once-per-week per-item limit', () => {
  const data = sampleData({ highDemand: true });
  data.inventory[0].lastPriceUpdateAt = '2026-01-25T12:00:00.000Z';
  const [row] = calculatePriceSuggestions({ inventory: data.inventory, movements: data.inventoryMovements, now });
  assert.equal(row.status, 'cooldown');
});

test('baseline and rate history are stored, and a suggestion needs owner confirmation by default', () => {
  const { state, saved, service } = harness({ highDemand: true });
  assert.equal(state.settings.autoApplyPricing, undefined);
  service.evaluate();
  assert.equal(state.inventory[0].baselinePrice, 50);
  assert.deepEqual(state.inventory[0].rateHistory, []);
  assert.equal(service.getSuggestions().length, 1);
  const result = service.applySuggestedRate('rice');
  assert.equal(result.price, 55);
  assert.equal(state.inventory[0].pricePerUnit, 55);
  assert.equal(state.inventory[0].rateHistory.at(-1).reason, 'owner_confirmed_demand');
  assert.equal(state.inventory[0].rateHistory.at(-1).baselinePrice, 50);
  assert.ok(saved.some(([action]) => action === 'pricing_rate_updated'));
});

test('auto-apply is opt-in and only runs after the owner enables it', () => {
  const { state, service } = harness({ highDemand: true });
  service.evaluate();
  assert.equal(state.inventory[0].pricePerUnit, 50);
  service.setAutoApply(true);
  assert.equal(state.inventory[0].pricePerUnit, 55);
  assert.equal(state.inventory[0].rateHistory.at(-1).reason, 'demand_auto_apply');
});

test('manual rate changes also retain baseline and append a capped history', () => {
  const { state, service } = harness();
  service.evaluate();
  service.setPrices([{ itemId: 'rice', price: 52 }]);
  assert.equal(state.inventory[0].baselinePrice, 50);
  assert.equal(state.inventory[0].pricePerUnit, 52);
  assert.equal(state.inventory[0].rateHistory.at(-1).reason, 'owner_manual');
});

test('rate provider returns no fabricated market rate and validates supplied official data', async () => {
  assert.equal(await createRateProvider().getOfficialIndex({ item: { name: 'Rice' } }), null);
  const provider = createRateProvider(async () => ({ index: 123.45, source: 'official board', asOf: '2026-01-29' }));
  assert.deepEqual(await provider.getOfficialIndex({}), { index: 123.45, source: 'official board', asOf: '2026-01-29' });
  assert.equal(await createRateProvider(async () => ({ index: -1 })).getOfficialIndex({}), null);
});

test('invalid current prices and invalid rates are handled safely', () => {
  const data = sampleData({ highDemand: true });
  data.inventory[0].pricePerUnit = Number.NaN;
  assert.equal(calculatePriceSuggestions({ inventory: data.inventory, movements: data.inventoryMovements, now })[0].status, 'missing_rate');
  const { service } = harness();
  assert.throws(() => service.setPrices([{ itemId: 'rice', price: Infinity }]), /finite positive/);
});
