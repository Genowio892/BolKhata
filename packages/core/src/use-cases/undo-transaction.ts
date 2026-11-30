import { UNDO_WINDOW_MS } from '../config/constants';
import type { BolKhataRepositories } from '../repositories/interfaces';
import type { LedgerEntry } from '../types/domain';
import { toPaise } from '../types/money';
import { convertCompatibleUnits } from '../units/unit-normalizer';

export interface UndoResult {
  readonly success: boolean;
  readonly reason?: 'NOTHING_TO_UNDO' | 'WINDOW_EXPIRED' | 'ALREADY_REVERSED';
  readonly correctionEntry?: LedgerEntry;
}

export async function undoLastTransaction(
  repos: BolKhataRepositories,
  nowMs = Date.now(),
  idFactory: () => string = () => `${Date.now().toString(36)}-undo`
): Promise<UndoResult> {
  const entries = await repos.ledger.listAll();
  if (entries.length === 0) return { success: false, reason: 'NOTHING_TO_UNDO' };

  const reversedIds = new Set(
    entries.map((e) => e.reversesEntryId).filter((id): id is string => Boolean(id))
  );

  const target = [...entries]
    .reverse()
    .find((e) => e.type !== 'CORRECTION' && !reversedIds.has(e.id));

  if (!target) return { success: false, reason: 'ALREADY_REVERSED' };
  if (nowMs - Date.parse(target.createdAtIso) > UNDO_WINDOW_MS) {
    return { success: false, reason: 'WINDOW_EXPIRED' };
  }

  const nowIso = new Date(nowMs).toISOString();
  if (target.customerId) {
    const customer = await repos.customers.getById(target.customerId);
    if (customer) {
      const reverseDelta =
        target.type === 'CREDIT_SALE'
          ? -target.amountPaise
          : target.type === 'PAYMENT_RECEIVED'
            ? target.amountPaise
            : 0;
      await repos.customers.save({
        ...customer,
        balancePaise: toPaise(customer.balancePaise + reverseDelta),
        updatedAtIso: nowIso
      });
    }
  }

  for (const li of target.items) {
    if (!li.itemId) continue;
    const item = await repos.inventory.getById(li.itemId);
    if (!item) continue;
    const delta = convertCompatibleUnits(li.qty, li.unit, item.unit) ?? li.qty;
    const restoredQty =
      target.type === 'CREDIT_SALE' || target.type === 'CASH_SALE'
        ? item.stockQty + delta
        : target.type === 'RESTOCK'
          ? Math.max(0, item.stockQty - delta)
          : item.stockQty;
    await repos.inventory.save({
      ...item,
      stockQty: Number(restoredQty.toFixed(3)),
      updatedAtIso: nowIso
    });
  }

  const correctionEntry: LedgerEntry = {
    id: idFactory(),
    type: 'CORRECTION',
    ...(target.customerId ? { customerId: target.customerId } : {}),
    ...(target.customerName ? { customerName: target.customerName } : {}),
    items: target.items,
    amountPaise: target.amountPaise,
    reversesEntryId: target.id,
    note: `Undo of ${target.id}`,
    createdAtIso: nowIso,
    syncStatus: 'pending'
  };

  await repos.ledger.append(correctionEntry);
  return { success: true, correctionEntry };
}
