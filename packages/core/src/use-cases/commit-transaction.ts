import { DEFAULT_LOW_STOCK_THRESHOLD } from '../config/constants';
import type { BolKhataRepositories } from '../repositories/interfaces';
import type { Customer, InventoryItem, LedgerEntry, LineItem } from '../types/domain';
import { toPaise } from '../types/money';
import type { VoiceIntentResult } from '../schemas/voice-intent';
import { convertCompatibleUnits, normalizeQuantity } from '../units/unit-normalizer';
import type { ResolvedEntitiesResult } from './resolve-entities';

export interface CommitContext {
  readonly nowIso?: string;
  readonly idFactory?: () => string;
  readonly confirmedCustomerId?: string;
}

export interface CommitResult {
  readonly ledgerEntry: LedgerEntry;
  readonly updatedCustomer?: Customer;
  readonly updatedItems: readonly InventoryItem[];
}

function defaultId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function commitTransaction(
  parsed: VoiceIntentResult,
  resolved: ResolvedEntitiesResult,
  repos: BolKhataRepositories,
  ctx: CommitContext = {}
): Promise<CommitResult> {
  const nowIso = ctx.nowIso ?? new Date().toISOString();
  const nextId = ctx.idFactory ?? defaultId;
  const updatedItems: InventoryItem[] = [];
  const lineItems: LineItem[] = [];

  for (let idx = 0; idx < parsed.entities.items.length; idx++) {
    const rawItem = parsed.entities.items[idx]!;
    const itemRes = resolved.items[idx];
    const norm = normalizeQuantity(rawItem.qty ?? 1, rawItem.unit);
    let catalogItem = itemRes?.matchedItem ?? null;

    if (!catalogItem && (parsed.intent === 'ADD_RESTOCK' || parsed.intent === 'SET_ITEM_PRICE')) {
      catalogItem = {
        id: nextId(),
        name: rawItem.name,
        aliases: [],
        unit: norm.unit,
        stockQty: 0,
        lowStockThreshold: DEFAULT_LOW_STOCK_THRESHOLD,
        defaultPricePaise: toPaise(rawItem.price_paise ?? 0),
        updatedAtIso: nowIso
      };
    }

    const unitPrice = toPaise(rawItem.price_paise ?? catalogItem?.defaultPricePaise ?? 0);
    const total = toPaise(Math.round(unitPrice * norm.qty));

    lineItems.push({
      ...(catalogItem ? { itemId: catalogItem.id } : {}),
      name: catalogItem?.name ?? rawItem.name,
      qty: norm.qty,
      unit: norm.unit,
      unitPricePaise: unitPrice,
      totalPaise: total
    });

    if (catalogItem) {
      const stockDeltaQty = convertCompatibleUnits(norm.qty, norm.unit, catalogItem.unit) ?? norm.qty;
      let newStock = catalogItem.stockQty;
      let newPrice = catalogItem.defaultPricePaise;

      if (parsed.intent === 'ADD_CREDIT_SALE' || parsed.intent === 'ADD_CASH_SALE') {
        newStock = Number(Math.max(0, catalogItem.stockQty - stockDeltaQty).toFixed(3));
      } else if (parsed.intent === 'ADD_RESTOCK') {
        newStock = Number((catalogItem.stockQty + stockDeltaQty).toFixed(3));
      } else if (parsed.intent === 'SET_ITEM_PRICE' && rawItem.price_paise != null) {
        newPrice = toPaise(rawItem.price_paise);
      }

      const savedItem: InventoryItem = {
        ...catalogItem,
        stockQty: newStock,
        defaultPricePaise: newPrice,
        updatedAtIso: nowIso
      };
      await repos.inventory.save(savedItem);
      await repos.opLog.append({
        opId: nextId(),
        entityType: 'item',
        entityId: savedItem.id,
        action: 'UPSERT',
        payloadJson: JSON.stringify(savedItem),
        timestampIso: nowIso,
        synced: false
      });
      updatedItems.push(savedItem);
    }
  }

  const itemsSumPaise = lineItems.reduce((acc, li) => acc + li.totalPaise, 0);
  const amountPaise = toPaise(parsed.entities.amount_paise ?? itemsSumPaise);

  let updatedCustomer: Customer | undefined;
  if (parsed.intent === 'ADD_CREDIT_SALE' || parsed.intent === 'RECORD_PAYMENT_RECEIVED') {
    let customer: Customer | null = null;
    if (ctx.confirmedCustomerId) {
      customer = await repos.customers.getById(ctx.confirmedCustomerId);
    } else if (resolved.customer.status === 'matched') {
      customer = resolved.customer.customer;
    } else if (resolved.customer.status === 'new') {
      customer = {
        id: nextId(),
        name: resolved.customer.spokenName,
        aliases: [],
        whatsappConsent: false,
        balancePaise: toPaise(0),
        updatedAtIso: nowIso
      };
    }

    if (!customer) throw new Error('Customer is required for credit sale or payment');

    const delta = parsed.intent === 'ADD_CREDIT_SALE' ? amountPaise : -amountPaise;
    updatedCustomer = {
      ...customer,
      balancePaise: toPaise(customer.balancePaise + delta),
      updatedAtIso: nowIso
    };
    await repos.customers.save(updatedCustomer);
    await repos.opLog.append({
      opId: nextId(),
      entityType: 'customer',
      entityId: updatedCustomer.id,
      action: 'UPSERT',
      payloadJson: JSON.stringify(updatedCustomer),
      timestampIso: nowIso,
      synced: false
    });
  }

  const entryTypeMap: Record<string, LedgerEntry['type']> = {
    ADD_CREDIT_SALE: 'CREDIT_SALE',
    ADD_CASH_SALE: 'CASH_SALE',
    RECORD_PAYMENT_RECEIVED: 'PAYMENT_RECEIVED',
    ADD_RESTOCK: 'RESTOCK',
    SET_ITEM_PRICE: 'CORRECTION'
  };

  const ledgerEntry: LedgerEntry = {
    id: nextId(),
    type: entryTypeMap[parsed.intent] ?? 'CORRECTION',
    ...(updatedCustomer ? { customerId: updatedCustomer.id, customerName: updatedCustomer.name } : {}),
    items: lineItems,
    amountPaise,
    createdAtIso: nowIso,
    syncStatus: 'pending'
  };

  await repos.ledger.append(ledgerEntry);
  await repos.opLog.append({
    opId: nextId(),
    entityType: 'ledger',
    entityId: ledgerEntry.id,
    action: 'APPEND',
    payloadJson: JSON.stringify(ledgerEntry),
    timestampIso: nowIso,
    synced: false
  });

  return { ledgerEntry, ...(updatedCustomer ? { updatedCustomer } : {}), updatedItems };
}
