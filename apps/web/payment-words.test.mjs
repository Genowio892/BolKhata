import assert from 'node:assert/strict';
import { test } from 'node:test';
import words from './payment-words.json' with { type: 'json' };
import { classifyPayment } from './payment-words.mjs';

test('every supported language has debt, repayment, and paid phrase fixtures', () => {
  assert.equal(Object.keys(words).length, 22);
  for (const [language, groups] of Object.entries(words)) {
    for (const kind of ['debt', 'repay', 'paid']) assert.ok(groups[kind].length >= 3, `${language} needs at least three ${kind} phrases`);
  }
});

test('phrase matching is case insensitive and respects whole phrase boundaries', () => {
  assert.equal(classifyPayment('RAMU PAID IN FULL').mode, 'paid');
  assert.equal(classifyPayment('Ramu unpaid in fully today').mode, 'unknown');
  assert.equal(classifyPayment('Ramu ne paise de diye').mode, 'repay');
  assert.equal(classifyPayment('Ramu ne 100 cash de diya aur baaki udhaar').mode, 'partial');
});

test('each language phrase is recognized in its category', () => {
  for (const groups of Object.values(words)) {
    for (const kind of ['debt', 'repay', 'paid']) for (const phrase of groups[kind]) {
      const result = classifyPayment(`Ramu ${phrase}`);
      assert.ok(result[kind].length, `not recognized: ${phrase}`);
    }
  }
});
