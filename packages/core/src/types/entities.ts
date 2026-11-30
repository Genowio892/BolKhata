import type { Paise } from "./money.js";

export type CanonicalUnit = "kg" | "g" | "litre" | "ml" | "piece" | "dozen" | "packet";
export type LedgerEntryType = "CREDIT_SALE" | "CASH_SALE" | "PAYMENT_RECEIVED" | "RESTOCK" | "CORRECTION_REVERSAL";

export interface LineItemRecord {
  readonly itemId: string;
  readonly name: string;
  readonly qty: number;
  readonly unit: CanonicalUnit;
  readonly unitPricePaise: Paise;
  readonly lineTotalPaise: Paise;
}

export interface Customer {
  readonly id: string;
  readonly name: string;
  readonly aliases: readonly string[];
  readonly phone?: string;
  readonly whatsappConsent: boolean;
  readonly balancePaise: Paise;
  readonly avatarColor: string;
  readonly updatedAt: string;
}

export interface InventoryItem {
  readonly id: string;
  readonly name: string;
  readonly aliases: readonly string[];
  readonly unit: CanonicalUnit;
  readonly stockQty: number;
  readonly lowStockThreshold: number;
  readonly pricePerUnitPaise: Paise;
  readonly iconKey: string;
  readonly updatedAt: string;
}

export interface LedgerEntry {
  readonly id: string;
  readonly type: LedgerEntryType;
  readonly customerId?: string;
  readonly customerName?: string;
  readonly items: readonly LineItemRecord[];
  readonly amountPaise: Paise;
  readonly reversesEntryId?: string;
  readonly transcript?: string;
  readonly createdAt: string;
  readonly deviceId: string;
}

export interface SyncOperation {
  readonly opId: string;
  readonly entityType: "customer" | "item" | "ledger";
  readonly entityId: string;
  readonly payload: unknown;
  readonly timestamp: string;
  readonly deviceId: string;
  readonly synced: boolean;
}

export interface ShopSettings {
  readonly languageId: string;
  readonly numeralSystem: "latn" | "deva" | "arabext" | "beng" | "taml";
  readonly voiceSpeed: number;
  readonly numWordStyle: "standard" | "colloquial";
  readonly fontScale: number;
  readonly reducedMotion: boolean;
  readonly wakeWordEnabled: boolean;
  readonly syncEnabled: boolean;
}
