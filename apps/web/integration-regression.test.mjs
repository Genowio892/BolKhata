import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateStockAlerts } from './services/alert-service.mjs';
import { createInventoryService } from './services/inventory-service.mjs';
import { createPricingService } from './services/pricing-service.mjs';
import { calculateInterest, allocateInterestPayment } from './services/interest-service.mjs';
import { parseVoiceSale } from './voice-sales.mjs';

const now = new Date('2026-01-29T12:00:00.000Z');
const day = 86_400_000;

function inventoryHarness(data) {
  const events = []; const saved = [];
  const inventoryStore = createInventoryService({ getData: () => data, persist: (...args) => saved.push(args), notify: (event) => events.push(event), crossTab: false, now: () => now });
  return { inventoryStore, events, saved };
}

test('voice approval parser recognizes the spoken udhaar example', () => {
  const entry = parseVoiceSale('Ramesh ne 500 rupaye udhaar liya', [{ id: 'ramesh', name: 'Ramesh' }], []);
  assert.deepEqual([entry.name, entry.amount, entry.paymentMode], ['Ramesh', 500, 'debit']);
});

test('spoken chawal sale computes 5 kg at ₹50/kg and emits an immediate low-stock update', () => {
  const rice = { id: 'rice', name: 'Rice', synonyms: ['chawal'], category: 'Grains', quantity: 20, unit: 'kg', pricePerUnit: 50, reorderLevel: 16, maxStockLevel: 100 };
  const entry = parseVoiceSale('Ramesh ne dhai sau ka chawal liya', [{ id: 'ramesh', name: 'Ramesh' }], [rice]);
  assert.deepEqual([entry.amount, entry.quantity, entry.unit, entry.itemId], [250, 5, 'kg', 'rice']);
  const data = { inventory: [rice], inventoryMovements: [], transactions: [] };
  const { inventoryStore, events } = inventoryHarness(data);
  inventoryStore.adjustQuantity(entry.itemId, -entry.quantity, 'voice_sale');
  const [alert] = calculateStockAlerts({ inventory: data.inventory, movements: data.inventoryMovements, now });
  assert.equal(data.inventory[0].quantity, 15);
  assert.equal(alert.status, 'low');
  assert.equal(events.length, 1);
});

test('restocking ten kilograms adds to the existing quantity and refreshes the shared inventory event', () => {
  const data = { inventory: [{ id: 'rice', name: 'Rice', quantity: 15, unit: 'kg', pricePerUnit: 50, reorderLevel: 16, maxStockLevel: 100 }], inventoryMovements: [], transactions: [] };
  const { inventoryStore, events } = inventoryHarness(data);
  inventoryStore.restock('rice', 10, 'kg');
  assert.equal(data.inventory[0].quantity, 25);
  assert.equal(events.length, 1);
  assert.equal(data.inventoryMovements.at(-1).reason, 'restock');
});

test('high demand surfaces a suggested rise and changes the rate only when applied', () => {
  const data = {
    inventory: [{ id: 'rice', name: 'Rice', quantity: 20, unit: 'kg', pricePerUnit: 50 }],
    inventoryMovements: [
      { id: 'recent', itemId: 'rice', item: 'Rice', change: -8, unit: 'kg', reason: 'voice_sale', time: '2026-01-28T12:00:00.000Z' },
      { id: 'older', itemId: 'rice', item: 'Rice', change: -2, unit: 'kg', reason: 'manual_sale', time: '2026-01-10T12:00:00.000Z' },
    ], transactions: [], settings: { autoApplyPricing: false },
  };
  const { inventoryStore } = inventoryHarness(data);
  const pricing = createPricingService({ getData: () => data, inventoryStore, now: () => now });
  pricing.evaluate();
  assert.equal(pricing.getSuggestions()[0].suggestedPercent, 10);
  assert.equal(data.inventory[0].pricePerUnit, 50);
  pricing.applySuggestedRate('rice');
  assert.equal(data.inventory[0].pricePerUnit, 55);
});

test('overdue interest remains a separate line and a partial payment clears it before principal', () => {
  const customer = { id: 'c1', amount: 1000, interestEnabled: true };
  const transactions = [{ id: 'd1', customerId: 'c1', type: 'debit', amount: 1000, date: new Date(now.getTime() - 40 * day).toISOString() }];
  const settings = { interestEnabled: true, monthlyInterestRate: 3, interestGracePeriodDays: 30 };
  assert.equal(calculateInterest({ customer, transactions, settings, now }).accruedInterest, 10);
  const payment = allocateInterestPayment({ customer, transactions, settings, amount: 510, date: now });
  assert.deepEqual([payment.interestPaid, payment.principalPaid, payment.remainingPrincipal], [10, 500, 500]);
});
