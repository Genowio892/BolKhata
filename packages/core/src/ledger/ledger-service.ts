import { BOLKHATA_CONFIG } from "../constants/config.js";
import type { Customer, LedgerEntry, LineItemRecord } from "../types/entities.js";
import { toPaise, type Paise } from "../types/money.js";

export interface DailySummary {
  readonly dateIso: string;
  readonly cashSalesPaise: Paise;
  readonly creditSalesPaise: Paise;
  readonly paymentsReceivedPaise: Paise;
  readonly restockSpendPaise: Paise;
  readonly transactionCount: number;
}

export function createLedgerEntry(params: {
  readonly id: string;
  readonly type: LedgerEntry["type"];
  readonly customerId?: string;
  readonly customerName?: string;
  readonly items: readonly LineItemRecord[];
  readonly amountPaise: Paise;
  readonly reversesEntryId?: string;
  readonly transcript?: string;
  readonly nowIso: string;
  readonly deviceId: string;
}): LedgerEntry {
  return {
    id: params.id,
    type: params.type,
    ...(params.customerId !== undefined ? { customerId: params.customerId } : {}),
    ...(params.customerName !== undefined ? { customerName: params.customerName } : {}),
    items: params.items,
    amountPaise: params.amountPaise,
    ...(params.reversesEntryId !== undefined ? { reversesEntryId: params.reversesEntryId } : {}),
    ...(params.transcript !== undefined ? { transcript: params.transcript } : {}),
    createdAt: params.nowIso,
    deviceId: params.deviceId,
  };
}

export function applyEntryToCustomerBalance(customer: Customer, entry: LedgerEntry): Customer {
  let delta = 0;
  if (entry.type === "CREDIT_SALE") delta = entry.amountPaise;
  else if (entry.type === "PAYMENT_RECEIVED") delta = -entry.amountPaise;
  else if (entry.type === "CORRECTION_REVERSAL") delta = entry.amountPaise;
  return { ...customer, balancePaise: toPaise(customer.balancePaise + delta), updatedAt: entry.createdAt };
}

export function canUndoEntry(entry: LedgerEntry, allEntries: readonly LedgerEntry[], nowMs: number): boolean {
  if (entry.type === "CORRECTION_REVERSAL") return false;
  const ageMs = nowMs - Date.parse(entry.createdAt);
  if (ageMs < 0 || ageMs > BOLKHATA_CONFIG.UNDO_WINDOW_MS) return false;
  return !allEntries.some((e) => e.reversesEntryId === entry.id);
}

export function computeTotalPendingCredit(customers: readonly Customer[]): Paise {
  let sum = 0;
  for (const c of customers) if (c.balancePaise > 0) sum += c.balancePaise;
  return toPaise(sum);
}

export function computeDailySummary(entries: readonly LedgerEntry[], datePrefix: string): DailySummary {
  const reversedIds = new Set(entries.map((e) => e.reversesEntryId).filter((id): id is string => Boolean(id)));
  let cash = 0, credit = 0, payments = 0, restock = 0, count = 0;
  for (const entry of entries) {
    if (!entry.createdAt.startsWith(datePrefix)) continue;
    if (entry.type === "CORRECTION_REVERSAL" || reversedIds.has(entry.id)) continue;
    count += 1;
    if (entry.type === "CASH_SALE") cash += entry.amountPaise;
    else if (entry.type === "CREDIT_SALE") credit += entry.amountPaise;
    else if (entry.type === "PAYMENT_RECEIVED") payments += entry.amountPaise;
    else if (entry.type === "RESTOCK") restock += entry.amountPaise;
  }
  return {
    dateIso: datePrefix,
    cashSalesPaise: toPaise(cash),
    creditSalesPaise: toPaise(credit),
    paymentsReceivedPaise: toPaise(payments),
    restockSpendPaise: toPaise(restock),
    transactionCount: count,
  };
}
