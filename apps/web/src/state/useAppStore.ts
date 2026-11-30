import { create } from 'zustand';
import { DEFAULT_FONT_SIZE_SP, type Customer, type InventoryItem, type PipelineOutcome, type UserSettings } from '@bolkhata/core';

export type ScreenRoute = 'onboarding' | 'home' | 'udhaar' | 'stock' | 'hisaab' | 'settings';

interface AppState {
  screen: ScreenRoute; isListening: boolean; liveTranscript: string; lastReplyText: string;
  syncStatus: 'offline' | 'syncing' | 'synced'; undoDeadlineMs: number | null;
  pendingOutcome: Extract<PipelineOutcome, { status: 'needs_confirmation' }> | null;
  customers: readonly Customer[]; inventory: readonly InventoryItem[]; settings: UserSettings;
  setScreen: (screen: ScreenRoute) => void; setListening: (listening: boolean) => void;
  setLiveTranscript: (text: string) => void; setLastReplyText: (text: string) => void;
  setSyncStatus: (status: 'offline' | 'syncing' | 'synced') => void;
  setPendingOutcome: (outcome: Extract<PipelineOutcome, { status: 'needs_confirmation' }> | null) => void;
  setUndoDeadlineMs: (ms: number | null) => void;
  setData: (customers: readonly Customer[], inventory: readonly InventoryItem[]) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  screen: 'home', isListening: false, liveTranscript: '', lastReplyText: '',
  syncStatus: 'offline', undoDeadlineMs: null, pendingOutcome: null,   customers: [
    { id: 'ramesh', name: 'रमेश', aliases: ['Ramesh'], phone: '+919876543210', whatsappConsent: true, balancePaise: 12000 as Customer['balancePaise'], updatedAtIso: '2026-11-27T00:00:00.000Z' },
    { id: 'suresh', name: 'सुरेश', aliases: ['Suresh'], phone: '+919876543211', whatsappConsent: true, balancePaise: 0 as Customer['balancePaise'], updatedAtIso: '2026-11-27T00:00:00.000Z' }
  ],
  inventory: [
    { id: 'chawal', name: 'चावल', aliases: ['Chawal', 'Rice'], unit: 'kg', stockQty: 24, lowStockThreshold: 5, defaultPricePaise: 6000 as InventoryItem['defaultPricePaise'], updatedAtIso: '2026-11-27T00:00:00.000Z' },
    { id: 'chini', name: 'चीनी', aliases: ['Sugar', 'Chini'], unit: 'kg', stockQty: 3, lowStockThreshold: 5, defaultPricePaise: 4800 as InventoryItem['defaultPricePaise'], updatedAtIso: '2026-11-27T00:00:00.000Z' }
  ],
  settings: {
    languageId: 'hi', hinglishPreferredScript: 'hi', ttsSpeed: 0.95, numberWordStyle: 'colloquial',
    numeralSystem: 'latn', fontSizeSp: DEFAULT_FONT_SIZE_SP, reducedMotion: false, wakeWordEnabled: false, cloudSyncEnabled: false
  },
  setScreen: (screen) => set({ screen }), setListening: (isListening) => set({ isListening }),
  setLiveTranscript: (liveTranscript) => set({ liveTranscript }), setLastReplyText: (lastReplyText) => set({ lastReplyText }),
  setSyncStatus: (syncStatus) => set({ syncStatus }),
  setPendingOutcome: (pendingOutcome) => set({ pendingOutcome }), setUndoDeadlineMs: (undoDeadlineMs) => set({ undoDeadlineMs }),
  setData: (customers, inventory) => set({ customers, inventory }),
  updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } }))
}));
