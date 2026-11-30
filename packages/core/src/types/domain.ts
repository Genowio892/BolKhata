import type { Paise } from './money';
import type { CanonicalUnit } from './units';

export type LedgerEntryType =
  | 'CREDIT_SALE'
  | 'CASH_SALE'
  | 'PAYMENT_RECEIVED'
  | 'RESTOCK'
  | 'CORRECTION';

export interface Customer {
  readonly id: string;
  readonly name: string;
  readonly aliases: readonly string[];
  readonly phone?: string;
  readonly whatsappConsent: boolean;
  readonly balancePaise: Paise;
  readonly dueDateIso?: string;
  readonly updatedAtIso: string;
}

export interface InventoryItem {
  readonly id: string;
  readonly name: string;
  readonly aliases: readonly string[];
  readonly unit: CanonicalUnit;
  readonly stockQty: number;
  readonly lowStockThreshold: number;
  readonly defaultPricePaise: Paise;
  readonly updatedAtIso: string;
}

export interface LineItem {
  readonly itemId?: string;
  readonly name: string;
  readonly qty: number;
  readonly unit: CanonicalUnit;
  readonly unitPricePaise: Paise;
  readonly totalPaise: Paise;
}

export interface LedgerEntry {
  readonly id: string;
  readonly type: LedgerEntryType;
  readonly customerId?: string;
  readonly customerName?: string;
  readonly items: readonly LineItem[];
  readonly amountPaise: Paise;
  readonly note?: string;
  readonly reversesEntryId?: string;
  readonly createdAtIso: string;
  readonly syncStatus: 'pending' | 'synced' | 'conflict';
}

export interface OperationLogEntry {
  readonly opId: string;
  readonly entityType: 'customer' | 'item' | 'ledger';
  readonly entityId: string;
  readonly action: 'UPSERT' | 'APPEND';
  readonly payloadJson: string;
  readonly timestampIso: string;
  readonly synced: boolean;
}

export type NumeralSystem = 'latn' | 'native';
export type NumberWordStyle = 'colloquial' | 'formal';

export interface UserSettings {
  readonly languageId: string;
  readonly hinglishPreferredScript: 'hi' | 'en';
  readonly ttsSpeed: number;
  readonly numberWordStyle: NumberWordStyle;
  readonly numeralSystem: NumeralSystem;
  readonly fontSizeSp: number;
  readonly reducedMotion: boolean;
  readonly wakeWordEnabled: boolean;
  readonly cloudSyncEnabled: boolean;
}
