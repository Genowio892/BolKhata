import type { Customer, InventoryItem, LedgerEntry, ShopSettings, SyncOperation } from "../types/entities.js";
import type { Paise } from "../types/money.js";

export interface AudioCaptureResult {
  readonly blob?: Blob;
  readonly mimeType?: string;
  readonly durationMs: number;
  readonly transcript?: string;
}

export interface SpeechInputAdapter {
  startListening(locale: string, onPartialTranscript?: (text: string) => void): Promise<void>;
  stopListening(): Promise<AudioCaptureResult>;
  isOnDeviceSupported(locale: string): Promise<boolean>;
}

export interface SpeechOutputAdapter {
  speak(text: string, locale: string, rate?: number): Promise<void>;
  stop(): Promise<void>;
}

export interface StorageAdapter {
  getCustomers(): Promise<readonly Customer[]>;
  saveCustomer(customer: Customer): Promise<void>;
  getItems(): Promise<readonly InventoryItem[]>;
  saveItem(item: InventoryItem): Promise<void>;
  getLedgerEntries(limit?: number): Promise<readonly LedgerEntry[]>;
  appendLedgerEntry(entry: LedgerEntry): Promise<void>;
  enqueueSyncOp(op: SyncOperation): Promise<void>;
  getPendingSyncOps(): Promise<readonly SyncOperation[]>;
  markSyncOpsDone(opIds: readonly string[]): Promise<void>;
  getSettings(): Promise<ShopSettings>;
  saveSettings(settings: ShopSettings): Promise<void>;
}

export interface ShareAdapter {
  shareWhatsAppReceipt(phone: string | undefined, message: string): Promise<void>;
}

export interface HapticsAdapter {
  impact(style: "light" | "medium" | "heavy"): Promise<void>;
  notify(type: "success" | "warning" | "error"): Promise<void>;
}

export interface WakeWordAdapter {
  readonly isSupported: boolean;
  start(phrase: string, onDetected: () => void): Promise<void>;
  stop(): Promise<void>;
}

export interface NumberSpeakerAdapter {
  toWords(amountPaise: Paise, lang: string, style?: "standard" | "colloquial"): Promise<string>;
  digitsToWords(digits: string, lang: string): Promise<string>;
}
