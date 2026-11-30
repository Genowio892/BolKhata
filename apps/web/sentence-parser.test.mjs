import assert from 'node:assert/strict';
import { test } from 'node:test';
import paymentWords from './payment-words.json' with { type: 'json' };
import { classifyPayment } from './payment-words.mjs';
import { parseSentence } from './services/sentence-parser.mjs';

const customers = [{ id: 'r1', name: 'Ramesh Sharma' }, { id: 'r2', name: 'Ramesh' }, { id: 'p1', name: 'Priya' }];

test('separates known customer, amount, item, and transaction type', () => {
  const result = parseSentence('Ramesh ne 500 rupaye ka chawal liya', { customers });
  assert.equal(result.customer.name, 'Ramesh');
  assert.equal(result.customer.id, 'r2');
  assert.equal(result.amount, 500);
  assert.equal(result.item.text, 'chawal');
  assert.equal(result.type, 'debit');
});

test('uses regional number words and currency context without treating weights as money', () => {
  assert.equal(parseSentence('Ramesh ne do sau pachas rupaye udhaar liya', { customers }).amount, 250);
  assert.equal(parseSentence('Ramesh ne dhai sau ka chawal liya', { customers }).amount, 250);
  assert.equal(parseSentence('Ramesh ne ₹500 rice liya', { customers }).amount, 500);
  const weight = parseSentence('Ramesh ne 2 kilo chawal liya', { customers });
  assert.equal(weight.amount, null);
  assert.deepEqual(weight.quantity, { value: 2, unit: 'kilo', text: '2' });
  assert.equal(weight.item.text, 'chawal');
});

test('keeps an unknown customer unresolved and returns ranked suggestions', () => {
  const result = parseSentence('Ramesh Sharm ne 500 rupaye udhaar liya', { customers });
  assert.equal(result.customer.name, null);
  assert.equal(result.customer.id, null);
  assert.equal(result.customer.matches[0].name, 'Ramesh Sharma');
  assert.ok(result.customer.matches[0].score > 0.7);
});

test('does not invent a customer, amount, item, or transaction mode', () => {
  const result = parseSentence('hello there', { customers });
  assert.equal(result.customer.name, null);
  assert.equal(result.amount, null);
  assert.equal(result.item.text, '');
  assert.equal(result.type, null);
  assert.equal(result.mode, 'unknown');
});

test('matches an inventory item only when its name or synonym occurs', () => {
  const inventory = [{ id: 'rice-1', name: 'Rice', synonyms: ['chawal'], quantity: 8, unit: 'kg' }];
  const result = parseSentence('Ramesh ne 250 ka chawal liya', { customers, inventory });
  assert.deepEqual(result.item, { text: 'chawal', name: 'Rice', id: 'rice-1', exact: true });
});

test('recognizes debt, repayment, and paid phrases across Hindi, Hinglish, Marathi, Tamil, Bengali, and English', () => {
  const fixtures = [
    ['hi', 'debt', 'debit'], ['hi', 'repay', 'credit'], ['hi', 'paid', 'cash_sale'],
    ['hinglish', 'debt', 'debit'], ['hinglish', 'repay', 'credit'], ['hinglish', 'paid', 'cash_sale'],
    ['mr', 'debt', 'debit'], ['mr', 'repay', 'credit'], ['mr', 'paid', 'cash_sale'],
    ['ta', 'debt', 'debit'], ['ta', 'repay', 'credit'], ['ta', 'paid', 'cash_sale'],
    ['bn', 'debt', 'debit'], ['bn', 'repay', 'credit'], ['bn', 'paid', 'cash_sale'],
    ['en', 'debt', 'debit'], ['en', 'repay', 'credit'], ['en', 'paid', 'cash_sale'],
  ];
  for (const [language, category, expectedMode] of fixtures) {
    const phrase = paymentWords[language][category].find((candidate) => classifyPayment(candidate).mode === category);
    assert.ok(phrase, `missing unique ${category} fixture for ${language}`);
    const result = parseSentence(`Ramesh ne 500 ${phrase}`, { customers });
    assert.equal(result.amount, 500, `${language} amount`);
    assert.equal(result.mode, expectedMode, `${language} ${category}`);
  }
});

test('uses the action verb as the mode signal when no payment phrase is present', () => {
  assert.equal(parseSentence('Ramesh ne 500 liya', { customers }).type, 'debit');
  assert.equal(parseSentence('Ramesh ko 500 diya', { customers }).type, 'credit');
});

for (const [language, category, expectedMode] of [
  ['hi', 'debt', 'debit'], ['hi', 'repay', 'credit'], ['hi', 'paid', 'cash_sale'],
  ['hinglish', 'debt', 'debit'], ['hinglish', 'repay', 'credit'], ['hinglish', 'paid', 'cash_sale'],
  ['mr', 'debt', 'debit'], ['mr', 'repay', 'credit'], ['mr', 'paid', 'cash_sale'],
  ['ta', 'debt', 'debit'], ['ta', 'repay', 'credit'], ['ta', 'paid', 'cash_sale'],
  ['bn', 'debt', 'debit'], ['bn', 'repay', 'credit'], ['bn', 'paid', 'cash_sale'],
  ['en', 'debt', 'debit'], ['en', 'repay', 'credit'], ['en', 'paid', 'cash_sale'],
]) {
  const phrase = paymentWords[language][category].find((candidate) => classifyPayment(candidate).mode === category);
  test(`${language} ${category} phrase maps to ${expectedMode}`, () => {
    assert.ok(phrase, `missing phrase for ${language} ${category}`);
    assert.equal(parseSentence(`Ramesh ne 500 ${phrase}`, { customers }).mode, expectedMode);
  });
}
