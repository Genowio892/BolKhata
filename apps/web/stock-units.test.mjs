import assert from 'node:assert/strict';
import { test } from 'node:test';

function convert(quantity, unit) {
  const factors = { kg: ['kg', 1], g: ['kg', 0.001], litre: ['litre', 1], ml: ['litre', 0.001], piece: ['piece', 1], packet: ['packet', 1], dozen: ['piece', 12] };
  const [base, factor] = factors[unit];
  return { quantity: Math.round(quantity * factor * 1000) / 1000, unit: base };
}

test('converts weight and volume to kg/litre base units at three decimals', () => {
  assert.deepEqual(convert(500, 'g'), { quantity: 0.5, unit: 'kg' });
  assert.deepEqual(convert(500, 'ml'), { quantity: 0.5, unit: 'litre' });
  assert.deepEqual(convert(2, 'kg'), { quantity: 2, unit: 'kg' });
});

test('converts count units and rounds money calculations to two decimals', () => {
  assert.deepEqual(convert(2, 'dozen'), { quantity: 24, unit: 'piece' });
  assert.equal(Math.round((200 / 30) * 1000) / 1000, 6.667);
  assert.equal(Math.round((6.667 * 30) * 100) / 100, 200.01);
});
