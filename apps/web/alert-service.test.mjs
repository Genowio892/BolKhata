import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateStockAlerts, createAlertService } from './services/alert-service.mjs';

const now = new Date('2026-06-29T12:00:00.000Z');

test('classifies out, low, healthy, and overstock states with defaults and explicit levels', () => {
  const inventory = [
    { id: 'out', name: 'Out', quantity: 0, unit: 'kg' },
    { id: 'low', name: 'Rice', quantity: 4, unit: 'kg' },
    { id: 'healthy', name: 'Wheat', quantity: 5, unit: 'kg' },
    { id: 'over', name: 'Sugar', quantity: 50, unit: 'kg', reorderLevel: 5, maxStockLevel: 40 },
  ];
  const results = calculateStockAlerts({ inventory, now });
  assert.deepEqual(results.map(({ status }) => status), ['out', 'low', 'healthy', 'overstock']);
  assert.equal(results[1].reorderLevel, 5);
  assert.equal(results[1].maxStockLevel, 30);
});

test('estimates days remaining from recent sale movements and formats a useful summary', () => {
  const inventory = [{ id: 'rice', name: 'Rice', quantity: 3, unit: 'kg', reorderLevel: 5, maxStockLevel: 30 }];
  const movements = [{ itemId: 'rice', change: -3.5, unit: 'kg', reason: 'voice_sale', time: '2026-06-28T12:00:00.000Z' }];
  const [alert] = calculateStockAlerts({ inventory, movements, now });
  assert.equal(alert.daysRemaining, 6);
  assert.equal(alert.summary, 'Rice low: 3 kg left (about 6 days)');
});

test('derives overstock from eight weeks of demand and excludes duplicate transactions', () => {
  const inventory = [{ id: 'rice', name: 'Rice', quantity: 11, unit: 'kg', reorderLevel: 1, maxStockLevel: 100 }];
  const movements = [{ id: 'move-1', itemId: 'rice', change: -4, unit: 'kg', reason: 'manual_sale', time: '2026-06-20T12:00:00.000Z' }];
  const transactions = [
    { id: 'tx-1', type: 'debit', service: 'Rice', quantity: 4, unit: 'kg', date: '2026-06-20T12:00:02.000Z' },
    { id: 'tx-legacy', type: 'debit', service: 'Rice', quantity: 1, unit: 'kg', date: '2026-06-21T12:00:00.000Z' },
  ];
  const [alert] = calculateStockAlerts({ inventory, movements, transactions, now });
  assert.equal(alert.demand28, 5);
  assert.equal(alert.status, 'overstock');
});

test('converts g/ml and dozen demand to the inventory unit', () => {
  const inventory = [{ id: 'rice', name: 'Rice', quantity: 1, unit: 'kg' }, { id: 'egg', name: 'Egg', quantity: 1, unit: 'piece' }];
  const movements = [
    { itemId: 'rice', change: -500, unit: 'g', reason: 'voice_sale', time: '2026-06-28T12:00:00.000Z' },
    { itemId: 'egg', change: -1, unit: 'dozen', reason: 'manual_sale', time: '2026-06-28T12:00:00.000Z' },
  ];
  const results = calculateStockAlerts({ inventory, movements, now });
  assert.equal(results[0].demand7, 0.5);
  assert.equal(results[1].demand7, 12);
});

test('notifies only on a status crossing and does not notify on repeated evaluation', () => {
  const data = { inventory: [{ id: 'rice', name: 'Rice', quantity: 4, unit: 'kg' }], inventoryMovements: [], transactions: [] };
  const persisted = []; const notifications = [];
  const alerts = createAlertService({ getData: () => data, persist: (...args) => persisted.push(args), onNotify: (events) => notifications.push(...events), now: () => now });
  alerts.evaluate();
  alerts.evaluate();
  assert.equal(notifications.length, 0);
  data.inventory[0].quantity = 0;
  alerts.evaluate();
  alerts.evaluate();
  assert.equal(notifications.length, 1);
  assert.match(notifications[0].notification, /out of stock/u);
  assert.equal(persisted.filter(([action]) => action === 'stock_alerts_updated').length, 1);
});

test('alerts when a new item is added below its reorder level and when it recovers', () => {
  const data = { inventory: [{ id: 'rice', name: 'Rice', quantity: 8, unit: 'kg' }], inventoryMovements: [], transactions: [], inventoryAlertStates: { rice: 'healthy' } };
  const notifications = [];
  const alerts = createAlertService({ getData: () => data, onNotify: (events) => notifications.push(...events), now: () => now });
  data.inventory.push({ id: 'salt', name: 'Salt', quantity: 2, unit: 'kg' });
  alerts.evaluate();
  data.inventory[1].quantity = 10;
  alerts.evaluate();
  assert.equal(notifications.length, 2);
  assert.match(notifications[0].notification, /Salt low/u);
  assert.match(notifications[1].notification, /healthy stock/u);
});

test('rejects an invalid demand horizon and safely treats malformed inventory quantities as zero', () => {
  assert.throws(() => calculateStockAlerts({ inventory: [], now, demandWeeks: Infinity }), /Demand weeks/u);
  assert.equal(calculateStockAlerts({ inventory: [{ id: 'x', name: 'X', quantity: Infinity, unit: 'piece' }], now })[0].status, 'out');
});
