import type {
  BolKhataRepositories,
  CustomerRepository,
  InventoryRepository,
  LedgerRepository,
  OperationLogRepository
} from '../src/repositories/interfaces';
import type { Customer, InventoryItem, LedgerEntry, OperationLogEntry } from '../src/types/domain';

export function createInMemoryRepos(
  seedCustomers: Customer[] = [],
  seedItems: InventoryItem[] = []
): BolKhataRepositories {
  const customersMap = new Map(seedCustomers.map((c) => [c.id, c]));
  const itemsMap = new Map(seedItems.map((i) => [i.id, i]));
  const ledgerList: LedgerEntry[] = [];
  const opLogList: OperationLogEntry[] = [];

  const customers: CustomerRepository = {
    async getById(id) { return customersMap.get(id) ?? null; },
    async listAll() { return [...customersMap.values()]; },
    async save(customer) { customersMap.set(customer.id, customer); }
  };

  const inventory: InventoryRepository = {
    async getById(id) { return itemsMap.get(id) ?? null; },
    async listAll() { return [...itemsMap.values()]; },
    async save(item) { itemsMap.set(item.id, item); }
  };

  const ledger: LedgerRepository = {
    async getById(id) { return ledgerList.find((e) => e.id === id) ?? null; },
    async listAll() { return [...ledgerList]; },
    async listByCustomer(customerId) { return ledgerList.filter((e) => e.customerId === customerId); },
    async append(entry) { ledgerList.push(entry); }
  };

  const opLog: OperationLogRepository = {
    async append(op) { opLogList.push(op); },
    async listUnsynced() { return opLogList.filter((o) => !o.synced); },
    async markSynced(opIds) {
      const set = new Set(opIds);
      for (let i = 0; i < opLogList.length; i++) {
        if (set.has(opLogList[i]!.opId)) opLogList[i] = { ...opLogList[i]!, synced: true };
      }
    }
  };

  return { customers, inventory, ledger, opLog };
}
