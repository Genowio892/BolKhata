import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseVoiceSale } from './voice-sales.mjs';

const stock = [
  { id: 'wheat-1', name: 'Wheat', synonyms: ['gehu'], unit: 'kg', pricePerUnit: 30, quantity: 20 },
  { id: 'biscuits-1', name: 'Biscuits', synonyms: ['biscuit'], unit: 'packet', pricePerUnit: 10, quantity: 8 }
];

test('converts a spoken rupee sale into kg at the saved per-kg rate and marks liya as debit', () => {
  const sale = parseVoiceSale('Ramu ne 200 ka gehu liya', [], stock);
  assert.equal(sale.name, 'Ramu');
  assert.equal(sale.itemId, 'wheat-1');
  assert.equal(sale.quantity, 6.667);
  assert.equal(sale.amount, 200);
  assert.equal(sale.paymentMode, 'debit');
});

test('recognizes spoken item counts and debt intent', () => {
  const sale = parseVoiceSale('Ramu ne do biscuit liye udhaar', [], stock);
  assert.equal(sale.itemId, 'biscuits-1');
  assert.equal(sale.quantity, 2);
  assert.equal(sale.amount, 20);
  assert.equal(sale.paymentMode, 'debit');
});

test('treats a payment without an item as repayment and does not allocate stock', () => {
  const payment = parseVoiceSale('Ramu ne 500 diye', [], stock);
  assert.equal(payment.name, 'Ramu');
  assert.equal(payment.amount, 500);
  assert.equal(payment.paymentMode, 'credit');
  assert.equal(payment.itemId, '');
});


test('keeps a part payment separate from the remaining udhaar balance', () => {
  const sale = parseVoiceSale('Ramu ne 200 ka gehu liya, 100 diye, baaki udhaar', [], stock);
  assert.equal(sale.paymentMode, 'debit');
  assert.equal(sale.amount, 200);
  assert.equal(sale.partialPaid, 100);
  assert.equal(sale.debtAmount, 100);
});

test('parses the required udhaar example into the known customer, amount, and debit mode', () => {
  const result = parseVoiceSale('Ramesh ne 500 rupaye udhaar liya', [{ id: 'ramesh', name: 'Ramesh' }], stock);
  assert.equal(result.customerId, 'ramesh');
  assert.equal(result.name, 'Ramesh');
  assert.equal(result.amount, 500);
  assert.equal(result.paymentMode, 'debit');
});

test('parses a spoken regional amount and resolves Rice at the saved rate', () => {
  const inventory = [{ id: 'rice', name: 'Rice', synonyms: ['chawal'], unit: 'kg', pricePerUnit: 50, quantity: 20 }];
  const result = parseVoiceSale('Ramesh ne dhai sau ka chawal liya', [{ id: 'ramesh', name: 'Ramesh' }], inventory);
  assert.equal(result.customerId, 'ramesh');
  assert.equal(result.amount, 250);
  assert.equal(result.itemId, 'rice');
  assert.equal(result.quantity, 5);
  assert.equal(result.paymentMode, 'debit');
});

test('keeps an unknown customer and item unresolved for owner review', () => {
  const result = parseVoiceSale('Aman ne 100 ka dragonfruit liya', [], []);
  assert.equal(result.name, 'Aman');
  assert.equal(result.customerExact, false);
  assert.equal(result.itemId, '');
  assert.equal(result.needsItemReview, true);
  assert.equal(result.addAsNewItem, true);
});

test('parses kilo, gram, half kilo, and dozen into base units', () => {
  assert.equal(parseVoiceSale('Ramu 2 kilo gehu', [], stock).quantity, 2);
  assert.equal(parseVoiceSale('Ramu 500 gram gehu', [], stock).quantity, 0.5);
  assert.equal(parseVoiceSale('Ramu aadha kilo gehu', [], stock).quantity, 0.5);
  assert.equal(parseVoiceSale('Ramu 2 dozen biscuit', [], stock).quantity, 24);
});
