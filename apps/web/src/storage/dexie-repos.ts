import Dexie, { type Table } from 'dexie';
import type { BolKhataRepositories, Customer, InventoryItem, LedgerEntry, OperationLogEntry } from '@bolkhata/core';

class BolKhataDb extends Dexie {
  customers!: Table<Customer, string>;
  inventory!: Table<InventoryItem, string>;
  ledger!: Table<LedgerEntry, string>;
  opLog!: Table<OperationLogEntry, string>;
  constructor() {
    super('bolkhata_db_v1');
    this.version(1).stores({ customers: 'id, name, updatedAtIso', inventory: 'id, name, stockQty', ledger: 'id, customerId, type, createdAtIso', opLog: 'opId, synced, timestampIso' });
  }
}

export function createDexieRepositories(): BolKhataRepositories {
  const db = new BolKhataDb();
  return {
    customers: { getById: async (id) => (await db.customers.get(id)) ?? null, listAll: async () => db.customers.toArray(), save: async (c) => { await db.customers.put(c); } },
    inventory: { getById: async (id) => (await db.inventory.get(id)) ?? null, listAll: async () => db.inventory.toArray(), save: async (i) => { await db.inventory.put(i); } },
    ledger: { getById: async (id) => (await db.ledger.get(id)) ?? null, listAll: async () => db.ledger.orderBy('createdAtIso').toArray(), listByCustomer: async (cid) => db.ledger.where('customerId').equals(cid).toArray(), append: async (e) => { await db.ledger.put(e); } },
    opLog: { append: async (op) => { await db.opLog.put(op); }, listUnsynced: async () => db.opLog.filter((op) => !op.synced).toArray(), markSynced: async (opIds) => { await db.opLog.where('opId').anyOf([...opIds]).modify({ synced: true }); } }
  };
}
