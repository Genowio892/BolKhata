import type { BolKhataRepositories } from '../repositories/interfaces';
import type { Customer, InventoryItem } from '../types/domain';
import type { Paise } from '../types/money';
import { toPaise } from '../types/money';

export interface DailySummary {
  readonly cashSalesPaise: Paise;
  readonly creditSalesPaise: Paise;
  readonly paymentsReceivedPaise: Paise;
  readonly transactionCount: number;
}

export async function getTotalPendingCredit(
  repos: BolKhataRepositories
): Promise<{ totalPendingPaise: Paise; debtors: readonly Customer[] }> {
  const customers = await repos.customers.listAll();
  const debtors = customers
    .filter((c) => c.balancePaise > 0)
    .sort((a, b) => b.balancePaise - a.balancePaise);
  const total = debtors.reduce((acc, c) => acc + c.balancePaise, 0);
  return { totalPendingPaise: toPaise(total), debtors };
}

export async function getLowStockItems(
  repos: BolKhataRepositories
): Promise<readonly InventoryItem[]> {
  const items = await repos.inventory.listAll();
  return items
    .filter((item) => item.stockQty <= item.lowStockThreshold)
    .sort((a, b) => a.stockQty - b.stockQty);
}

export async function getDailySummary(
  repos: BolKhataRepositories,
  isoDatePrefix: string
): Promise<DailySummary> {
  const entries = await repos.ledger.listAll();
  const reversedIds = new Set(
    entries.map((e) => e.reversesEntryId).filter((id): id is string => Boolean(id))
  );

  let cash = 0;
  let credit = 0;
  let payments = 0;
  let count = 0;

  for (const entry of entries) {
    if (!entry.createdAtIso.startsWith(isoDatePrefix)) continue;
    if (entry.type === 'CORRECTION' || reversedIds.has(entry.id)) continue;
    count++;
    if (entry.type === 'CASH_SALE') cash += entry.amountPaise;
    if (entry.type === 'CREDIT_SALE') credit += entry.amountPaise;
    if (entry.type === 'PAYMENT_RECEIVED') payments += entry.amountPaise;
  }

  return {
    cashSalesPaise: toPaise(cash),
    creditSalesPaise: toPaise(credit),
    paymentsReceivedPaise: toPaise(payments),
    transactionCount: count
  };
}
