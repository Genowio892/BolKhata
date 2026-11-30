import assert from 'node:assert/strict';
import { test } from 'node:test';
import lexicon from './lexicon.json' with { type: 'json' };
import { resolveProduct } from './services/product-resolver.mjs';

const inventory = [
  { id: 'rice-1', name: 'Rice', synonyms: [], quantity: 20, unit: 'kg', pricePerUnit: 50 },
  { id: 'wheat-1', name: 'Wheat', synonyms: ['atta'], quantity: 15, unit: 'kg', pricePerUnit: 30 },
  { id: 'oil-1', name: 'Mustard Oil', synonyms: ['sarson oil'], quantity: 10, unit: 'litre', pricePerUnit: 170 },
];

test('resolves common spoken aliases from the lexicon', () => {
  for (const alias of ['chawal', 'chaawal', 'arisi', 'चावल']) {
    assert.equal(resolveProduct({ item: alias }, { inventory }).item?.id, 'rice-1', alias);
  }
  assert.equal(resolveProduct({ item: 'gehu' }, { inventory }).item?.id, 'wheat-1');
  assert.equal(resolveProduct({ item: 'chini' }, { inventory: [{ id: 'sugar', name: 'Sugar', unit: 'kg' }] }).item?.name, 'Sugar');
  assert.ok(lexicon.rice.includes('chawal'));
});

test('uses amount and rate to calculate quantity and rounds weight to three decimals', () => {
  const result = resolveProduct({ item: 'chawal', amount: 250 }, { inventory });
  assert.equal(result.amount, 250);
  assert.equal(result.quantity, 5);
  assert.equal(result.unit, 'kg');
  assert.equal(result.calculation, 'amount_divided_by_rate');
});

test('uses spoken weight and rate to calculate amount rounded to two decimals', () => {
  const result = resolveProduct({ item: 'rice', amount: null, quantity: { value: 2, unit: 'kg' } }, { inventory });
  assert.equal(result.quantity, 2);
  assert.equal(result.amount, 100);
  assert.equal(result.calculation, 'quantity_times_rate');
});

test('converts grams, millilitres, and dozens into the inventory base unit', () => {
  const rice = resolveProduct({ item: 'rice', quantity: { value: 500, unit: 'g' } }, { inventory });
  assert.equal(rice.quantity, 0.5);
  assert.equal(rice.amount, 25);
  const oil = resolveProduct({ item: 'mustard oil', quantity: { value: 500, unit: 'ml' } }, { inventory });
  assert.equal(oil.quantity, 0.5);
  assert.equal(oil.amount, 85);
  const biscuits = resolveProduct({ item: 'biscuit', quantity: { value: 2, unit: 'dozen' } }, {
    inventory: [{ id: 'b1', name: 'Biscuits', unit: 'piece', pricePerUnit: 2 }],
  });
  assert.equal(biscuits.quantity, 24);
  assert.equal(biscuits.amount, 48);
});

test('uses editable inventory prices first and configured rates as a fallback', () => {
  const noStoredRate = [{ id: 'rice-1', name: 'Rice', unit: 'kg' }];
  const fallback = resolveProduct({ item: 'rice', amount: 100 }, { inventory: noStoredRate, rates: { items: { Rice: { price: 20 } } } });
  assert.equal(fallback.pricePerUnit, 20);
  assert.equal(fallback.quantity, 5);
});

test('keeps unknown and fuzzy items unresolved and offers suggestions or add-new', () => {
  const fuzzy = resolveProduct({ item: 'chawel', amount: 250 }, { inventory });
  assert.equal(fuzzy.item, null);
  assert.equal(fuzzy.needsReview, true);
  assert.equal(fuzzy.itemMatches[0].name, 'Rice');
  assert.equal(fuzzy.quantity, null);
  assert.equal(fuzzy.addAsNewItem, true);
  const missing = resolveProduct({ item: 'dragonfruit' }, { inventory });
  assert.deepEqual(missing.itemMatches, []);
  assert.equal(missing.addAsNewItem, true);
});

test('does not calculate across incompatible units or without a usable rate', () => {
  const mismatch = resolveProduct({ item: 'rice', quantity: { value: 1, unit: 'litre' } }, { inventory });
  assert.equal(mismatch.unitMismatch, true);
  assert.equal(mismatch.quantity, null);
  assert.equal(mismatch.amount, null);
  const noRate = resolveProduct({ item: 'rice', quantity: { value: 2, unit: 'kg' } }, { inventory: [{ id: 'r', name: 'Rice', unit: 'kg' }], rates: { items: {} } });
  assert.equal(noRate.quantity, 2);
  assert.equal(noRate.amount, null);
});

test('rejects invalid numbers and flags large amounts for extra confirmation', () => {
  assert.equal(resolveProduct({ item: 'rice', amount: -5 }, { inventory }).amount, null);
  assert.equal(resolveProduct({ item: 'rice', amount: Infinity }, { inventory }).amount, null);
  assert.equal(resolveProduct({ item: 'rice', amount: 1_000_000_001 }, { inventory }).amount, null);
  assert.equal(resolveProduct({ item: 'rice', amount: 50_001 }, { inventory }).requiresExtraConfirmation, true);
  assert.equal(resolveProduct({ item: 'rice', amount: 50_000 }, { inventory }).requiresExtraConfirmation, false);
});
