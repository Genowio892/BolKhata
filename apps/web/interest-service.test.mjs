import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allocateInterestPayment, calculateInterest, createInterestService } from './services/interest-service.mjs';

const day = 86_400_000;
const origin = new Date('2026-01-01T00:00:00.000Z');
const config = { interestEnabled: true, monthlyInterestRate: 3, interestGracePeriodDays: 30 };
const customer = { id: 'c1', amount: 1000, interestEnabled: true };
const debit = { id: 'd1', customerId: 'c1', type: 'debit', amount: 1000, date: origin.toISOString() };

test('charges simple interest only after the grace period on an unpaid debit', () => {
  const summary = calculateInterest({ customer, transactions: [debit], settings: config, now: new Date(origin.getTime() + 40 * day) });
  assert.equal(summary.principalDue, 1000);
  assert.equal(summary.accruedInterest, 10);
});

test('a partial payment clears accrued interest first and allocates the rest to the oldest principal', () => {
  const paymentDate = new Date(origin.getTime() + 40 * day);
  const allocation = allocateInterestPayment({ customer, transactions: [debit], amount: 510, settings: config, date: paymentDate });
  assert.equal(allocation.interestPaid, 10);
  assert.equal(allocation.principalPaid, 500);
  assert.deepEqual(allocation.principalAllocations, [{ debitId: 'd1', amount: 500 }]);
  const payment = { id: 'p1', customerId: 'c1', type: 'credit', amount: 510, interestPaid: allocation.interestPaid, principalAllocations: allocation.principalAllocations, date: paymentDate.toISOString() };
  const after = calculateInterest({ customer: { ...customer, amount: 500 }, transactions: [debit, payment], settings: config, now: paymentDate });
  assert.equal(after.principalDue, 500);
  assert.equal(after.accruedInterest, 0);
});

test('payment inside the grace period is allocated entirely to principal', () => {
  const paymentDate = new Date(origin.getTime() + 10 * day);
  const allocation = allocateInterestPayment({ customer, transactions: [debit], amount: 250, settings: config, date: paymentDate });
  assert.equal(allocation.interestPaid, 0);
  assert.equal(allocation.principalPaid, 250);
  assert.equal(allocation.remainingPrincipal, 750);
});

test('zero monthly rate accrues no interest and preserves principal allocation', () => {
  const allocation = allocateInterestPayment({ customer, transactions: [debit], amount: 250, settings: { ...config, monthlyInterestRate: 0 }, date: new Date(origin.getTime() + 90 * day) });
  assert.equal(allocation.interestPaid, 0);
  assert.equal(allocation.principalPaid, 250);
  assert.equal(calculateInterest({ customer, transactions: [debit], settings: { ...config, monthlyInterestRate: 0 }, now: new Date(origin.getTime() + 90 * day) }).accruedInterest, 0);
});

test('interest is opt-in at both global and per-customer level', () => {
  const off = calculateInterest({ customer: { ...customer, interestEnabled: false }, transactions: [debit], settings: config, now: new Date(origin.getTime() + 60 * day) });
  assert.equal(off.enabled, false);
  assert.equal(off.accruedInterest, 0);
});

test('owner can waive current interest as a separate saved adjustment', () => {
  const data = { customers: [{ ...customer }], transactions: [debit], settings: config };
  const saved = [];
  const service = createInterestService({ getData: () => data, persist: (...args) => saved.push(args), now: () => new Date(origin.getTime() + 40 * day) });
  assert.equal(service.summary('c1').accruedInterest, 10);
  assert.equal(service.waiveInterest('c1').amount, 10);
  assert.equal(service.summary('c1').accruedInterest, 0);
  assert.equal(saved[0][0], 'interest_waived');
});

test('interest periods respect opt-in start and pause when the customer switch is turned off', () => {
  let clock = new Date(origin.getTime() + 40 * day);
  const data = { customers: [{ ...customer, interestEnabled: false }], transactions: [debit], settings: { ...config, interestEnabled: false } };
  const service = createInterestService({ getData: () => data, now: () => clock });
  service.setEnabled(true);
  service.setCustomerEnabled('c1', true);
  clock = new Date(clock.getTime() + 10 * day);
  assert.equal(service.summary('c1').accruedInterest, 10);
  service.setCustomerEnabled('c1', false);
  clock = new Date(clock.getTime() + 10 * day);
  assert.equal(service.summary('c1').accruedInterest, 10);
});

test('rejects invalid interest settings and payment amounts', () => {
  assert.throws(() => calculateInterest({ customer, transactions: [debit], settings: { ...config, monthlyInterestRate: Infinity }, now: origin }), /between 0% and 100%/);
  assert.throws(() => calculateInterest({ customer, transactions: [debit], settings: { ...config, interestGracePeriodDays: -1 }, now: origin }), /whole number/);
  assert.throws(() => allocateInterestPayment({ customer, transactions: [debit], amount: NaN, settings: config, date: origin }), /finite positive/);
});
