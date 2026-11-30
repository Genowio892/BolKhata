import type { Customer, InventoryItem, LedgerEntry, OperationLogEntry } from '../types/domain';

export interface CustomerRepository {
  getById(id: string): Promise<Customer | null>;
  listAll(): Promise<readonly Customer[]>;
  save(customer: Customer): Promise<void>;
}

export interface InventoryRepository {
  getById(id: string): Promise<InventoryItem | null>;
  listAll(): Promise<readonly InventoryItem[]>;
  save(item: InventoryItem): Promise<void>;
}

export interface LedgerRepository {
  getById(id: string): Promise<LedgerEntry | null>;
  listAll(): Promise<readonly LedgerEntry[]>;
  listByCustomer(customerId: string): Promise<readonly LedgerEntry[]>;
  append(entry: LedgerEntry): Promise<void>;
}

export interface OperationLogRepository {
  append(op: OperationLogEntry): Promise<void>;
  listUnsynced(): Promise<readonly OperationLogEntry[]>;
  markSynced(opIds: readonly string[]): Promise<void>;
}

export interface BolKhataRepositories {
  readonly customers: CustomerRepository;
  readonly inventory: InventoryRepository;
  readonly ledger: LedgerRepository;
  readonly opLog: OperationLogRepository;
}
