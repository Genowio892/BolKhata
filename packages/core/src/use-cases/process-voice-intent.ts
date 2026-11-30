import { BOLKHATA_CONFIG } from "../constants/config.js";
import { deductStock, getLowStockItems, restockItem, updateItemPrice } from "../inventory/inventory-service.js";
import { applyEntryToCustomerBalance, canUndoEntry, computeDailySummary, computeTotalPendingCredit, createLedgerEntry, type DailySummary } from "../ledger/ledger-service.js";
import { findFuzzyMatches } from "../matching/phonetic.js";
import type { VoiceParseResult } from "../schemas/voice-intent.js";
import type { Customer, InventoryItem, LedgerEntry, LineItemRecord, SyncOperation } from "../types/entities.js";
import { toPaise, type Paise } from "../types/money.js";
import { computeLineTotalPaise, convertToBaseUnit, normalizeUnit } from "../units/normalize.js";

export interface ExecutionContext {
  readonly customers: readonly Customer[];
  readonly items: readonly InventoryItem[];
  readonly ledger: readonly LedgerEntry[];
  readonly nowIso: string;
  readonly deviceId: string;
  readonly idFactory: () => string;
  readonly confirmed?: boolean;
}

export type VoiceActionOutcome =
  | { readonly status: "NEEDS_CLARIFICATION"; readonly question: string; readonly candidates?: readonly string[] }
  | { readonly status: "NEEDS_CONFIRMATION"; readonly summary: { readonly intent: VoiceParseResult["intent"]; readonly customerName?: string; readonly amountPaise: Paise; readonly items: readonly LineItemRecord[]; readonly reasons: readonly string[] } }
  | { readonly status: "COMMITTED"; readonly entry?: LedgerEntry; readonly updatedCustomers: readonly Customer[]; readonly updatedItems: readonly InventoryItem[]; readonly syncOps: readonly SyncOperation[] }
  | { readonly status: "QUERY_RESULT"; readonly pendingCreditPaise?: Paise; readonly lowStockItems?: readonly InventoryItem[]; readonly customerBalance?: { readonly customer: Customer }; readonly dailySummary?: DailySummary };

export function processVoiceIntent(parsed: VoiceParseResult, ctx: ExecutionContext): VoiceActionOutcome {
  if (parsed.intent === "UNKNOWN") return { status: "NEEDS_CLARIFICATION", question: parsed.clarifying_question ?? "Samajh nahi aaya, phir se boliye." };
  if (parsed.intent === "QUERY_PENDING_CREDIT") return { status: "QUERY_RESULT", pendingCreditPaise: computeTotalPendingCredit(ctx.customers) };
  if (parsed.intent === "QUERY_LOW_STOCK") return { status: "QUERY_RESULT", lowStockItems: getLowStockItems(ctx.items) };
  if (parsed.intent === "QUERY_DAILY_SUMMARY") return { status: "QUERY_RESULT", dailySummary: computeDailySummary(ctx.ledger, ctx.nowIso.slice(0, 10)) };
  if (parsed.intent === "QUERY_CUSTOMER_BALANCE") {
    if (!parsed.entities.customer) return { status: "NEEDS_CLARIFICATION", question: "Kis grahak ka hisaab dekhna hai?" };
    const matches = findFuzzyMatches(parsed.entities.customer, ctx.customers, (c) => [c.name, ...c.aliases]);
    if (matches.length === 0) return { status: "NEEDS_CLARIFICATION", question: `${parsed.entities.customer} naam ka grahak nahi mila.` };
    if (matches.length > 1 && (matches[0]?.score ?? 0) - (matches[1]?.score ?? 0) < 0.15) return { status: "NEEDS_CLARIFICATION", question: `Kaunse ${parsed.entities.customer}?`, candidates: matches.map((m) => m.entity.name) };
    return { status: "QUERY_RESULT", customerBalance: { customer: matches[0]!.entity } };
  }
  if (parsed.intent === "UNDO_LAST") {
    const last = [...ctx.ledger].reverse().find((e) => e.type !== "CORRECTION_REVERSAL");
    if (!last || !canUndoEntry(last, ctx.ledger, Date.parse(ctx.nowIso))) return { status: "NEEDS_CLARIFICATION", question: "Abhi koi pichhli entry wapas karne ke liye nahi hai." };
    const reversalSign = last.type === "CREDIT_SALE" ? -1 : last.type === "PAYMENT_RECEIVED" ? 1 : 0;
    const reversalEntry = createLedgerEntry({ id: ctx.idFactory(), type: "CORRECTION_REVERSAL", ...(last.customerId ? { customerId: last.customerId } : {}), ...(last.customerName ? { customerName: last.customerName } : {}), items: last.items, amountPaise: toPaise(reversalSign * last.amountPaise), reversesEntryId: last.id, transcript: parsed.transcript, nowIso: ctx.nowIso, deviceId: ctx.deviceId });
    const updatedCustomers: Customer[] = [];
    if (last.customerId) { const cust = ctx.customers.find((c) => c.id === last.customerId); if (cust) updatedCustomers.push(applyEntryToCustomerBalance(cust, reversalEntry)); }
    return { status: "COMMITTED", entry: reversalEntry, updatedCustomers, updatedItems: [], syncOps: [{ opId: ctx.idFactory(), entityType: "ledger", entityId: reversalEntry.id, payload: reversalEntry, timestamp: ctx.nowIso, deviceId: ctx.deviceId, synced: false }] };
  }
  const confirmReasons: string[] = [];
  if (parsed.confidence < BOLKHATA_CONFIG.CONFIDENCE_AUTO_COMMIT_THRESHOLD) confirmReasons.push("LOW_CONFIDENCE");
  let resolvedCustomer: Customer | undefined;
  if (parsed.intent === "ADD_CREDIT_SALE" || parsed.intent === "RECORD_PAYMENT_RECEIVED") {
    if (!parsed.entities.customer) return { status: "NEEDS_CLARIFICATION", question: "Grahak ka naam batayein." };
    const matches = findFuzzyMatches(parsed.entities.customer, ctx.customers, (c) => [c.name, ...c.aliases]);
    if (matches.length > 1 && (matches[0]?.score ?? 0) - (matches[1]?.score ?? 0) < 0.15) return { status: "NEEDS_CLARIFICATION", question: `Kaunse ${parsed.entities.customer}?`, candidates: matches.map((m) => m.entity.name) };
    if (matches.length === 0) {
      confirmReasons.push("NEW_CUSTOMER");
      resolvedCustomer = { id: ctx.idFactory(), name: parsed.entities.customer, aliases: [], whatsappConsent: false, balancePaise: toPaise(0), avatarColor: "#1D4ED8", updatedAt: ctx.nowIso };
    } else resolvedCustomer = matches[0]!.entity;
  }
  const lineItems: LineItemRecord[] = [], updatedItems: InventoryItem[] = [];
  let computedTotalPaise = 0;
  for (const rawItem of parsed.entities.items) {
    const itemMatches = findFuzzyMatches(rawItem.name, ctx.items, (i) => [i.name, ...i.aliases]);
    if (itemMatches.length === 0) {
      confirmReasons.push("UNKNOWN_ITEM");
      const normalized = normalizeUnit(rawItem.qty ?? 1, rawItem.unit);
      const unitPrice = toPaise(rawItem.price_paise ?? 0);
      const lineTotal = computeLineTotalPaise(normalized.qty, unitPrice);
      computedTotalPaise += lineTotal;
      lineItems.push({ itemId: ctx.idFactory(), name: rawItem.name, qty: normalized.qty, unit: normalized.unit, unitPricePaise: unitPrice, lineTotalPaise: lineTotal });
      continue;
    }
    const matchedItem = itemMatches[0]!.entity;
    if (parsed.intent === "SET_ITEM_PRICE") {
      const nextPrice = toPaise(rawItem.price_paise ?? parsed.entities.amount_paise ?? 0);
      if (nextPrice <= 0) return { status: "NEEDS_CLARIFICATION", question: `${matchedItem.name} ka naya daam batayein.` };
      updatedItems.push(updateItemPrice(matchedItem, nextPrice, ctx.nowIso));
      continue;
    }
    const normalized = normalizeUnit(rawItem.qty ?? 1, rawItem.unit ?? matchedItem.unit);
    const qtyInBase = convertToBaseUnit(normalized.qty, normalized.unit, matchedItem.unit) ?? normalized.qty;
    const unitPrice = toPaise(rawItem.price_paise ?? matchedItem.pricePerUnitPaise);
    const lineTotal = computeLineTotalPaise(qtyInBase, unitPrice);
    computedTotalPaise += lineTotal;
    lineItems.push({ itemId: matchedItem.id, name: matchedItem.name, qty: qtyInBase, unit: matchedItem.unit, unitPricePaise: unitPrice, lineTotalPaise: lineTotal });
    if (parsed.intent === "ADD_CREDIT_SALE" || parsed.intent === "ADD_CASH_SALE") updatedItems.push(deductStock(matchedItem, qtyInBase, ctx.nowIso));
    else if (parsed.intent === "ADD_RESTOCK") updatedItems.push(restockItem(matchedItem, qtyInBase, ctx.nowIso));
  }
  const finalAmountPaise = toPaise(parsed.entities.amount_paise !== null ? parsed.entities.amount_paise : computedTotalPaise);
  if (parsed.intent !== "SET_ITEM_PRICE" && finalAmountPaise <= 0) return { status: "NEEDS_CLARIFICATION", question: "Kul rakam kitni hai?" };
  if (finalAmountPaise >= BOLKHATA_CONFIG.HIGH_AMOUNT_CONFIRM_PAISE) confirmReasons.push("HIGH_AMOUNT");
  if (confirmReasons.length > 0 && !ctx.confirmed) return { status: "NEEDS_CONFIRMATION", summary: { intent: parsed.intent, ...(resolvedCustomer ? { customerName: resolvedCustomer.name } : {}), amountPaise: finalAmountPaise, items: lineItems, reasons: confirmReasons } };
  if (parsed.intent === "SET_ITEM_PRICE") return { status: "COMMITTED", updatedCustomers: [], updatedItems, syncOps: updatedItems.map((item) => ({ opId: ctx.idFactory(), entityType: "item", entityId: item.id, payload: item, timestamp: ctx.nowIso, deviceId: ctx.deviceId, synced: false })) };
  const entryType = parsed.intent === "ADD_CREDIT_SALE" ? "CREDIT_SALE" : parsed.intent === "ADD_CASH_SALE" ? "CASH_SALE" : parsed.intent === "RECORD_PAYMENT_RECEIVED" ? "PAYMENT_RECEIVED" : "RESTOCK";
  const entry = createLedgerEntry({ id: ctx.idFactory(), type: entryType, ...(resolvedCustomer ? { customerId: resolvedCustomer.id, customerName: resolvedCustomer.name } : {}), items: lineItems, amountPaise: finalAmountPaise, transcript: parsed.transcript, nowIso: ctx.nowIso, deviceId: ctx.deviceId });
  const updatedCustomers = resolvedCustomer ? [applyEntryToCustomerBalance(resolvedCustomer, entry)] : [];
  return { status: "COMMITTED", entry, updatedCustomers, updatedItems, syncOps: [{ opId: ctx.idFactory(), entityType: "ledger", entityId: entry.id, payload: entry, timestamp: ctx.nowIso, deviceId: ctx.deviceId, synced: false }] };
}
