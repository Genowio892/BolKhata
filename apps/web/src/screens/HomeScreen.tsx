import React from 'react';
import { translate } from '@bolkhata/i18n';
import { useAppStore } from '../state/useAppStore';

export interface HomeScreenProps {
  readonly onMicToggle: () => void;
  readonly onConfirmPending: () => void;
  readonly onCancelPending: () => void;
  readonly onUndo: () => void;
  readonly onParseTranscript: (transcript: string) => Promise<void>;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onMicToggle,
  onConfirmPending,
  onCancelPending,
}) => {
  const { settings, isListening, liveTranscript, lastReplyText, syncStatus, pendingOutcome, setScreen } = useAppStore();
  const langId = settings.languageId;

  return (
    <div className="mx-auto min-h-screen max-w-[768px] overflow-hidden bg-white px-8 pb-8">
      <header className="flex h-[168px] items-center justify-between gap-3">
        <h1 className="relative top-7 text-[clamp(38px,7vw,52px)] font-black leading-none text-[#1e4fa3]">{translate(langId, 'app_name')}</h1>
        <div className="relative top-7 shrink-0 rounded-full bg-[#e1f3e7] px-5 py-3 text-[clamp(18px,3.8vw,28px)] font-bold text-[#2c7a52]">
          <span className="mr-2 inline-block h-3 w-3 rounded-full bg-[#42b879]" />
          {syncStatus === 'synced' ? 'सेव और सिंक' : 'फोन में सुरक्षित'}
        </div>
      </header>

      <main className="pt-16">
        <button
          type="button"
          onClick={onMicToggle}
          className={`mx-auto flex aspect-square w-[520px] max-w-[82vw] flex-col items-center justify-center rounded-full bg-[#2459bd] text-white shadow-[0_18px_28px_rgba(36,89,189,.28)] transition active:scale-[.98] ${isListening ? 'animate-pulse ring-8 ring-blue-200' : ''}`}
          aria-label={isListening ? 'सुन रहे हैं' : 'दबाएं और बोलें'}
        >
          <svg viewBox="0 0 100 130" className="h-[92px] w-[92px]" fill="none" aria-hidden="true">
            <rect x="31" y="3" width="38" height="74" rx="19" fill="white" />
            <path d="M14 62c0 20 15 37 36 37s36-17 36-37" stroke="white" strokeWidth="10" strokeLinecap="round" />
            <path d="M50 99v24" stroke="white" strokeWidth="10" strokeLinecap="round" />
          </svg>
          <span className="mt-5 whitespace-nowrap text-[clamp(25px,6.3vw,48px)] font-black">{isListening ? 'सुन रहे हैं' : 'दबाएं और बोलें'}</span>
        </button>

        {liveTranscript && <p className="mx-auto mt-3 max-w-md rounded-xl bg-slate-100 px-4 py-2 text-center font-semibold">{liveTranscript}</p>}
        {lastReplyText && <p className="mx-auto mt-3 max-w-md text-center font-bold text-[#2459bd]">{lastReplyText}</p>}

        <div className="mt-16 grid grid-cols-2 gap-8">
          {[
            { route: 'udhaar' as const, icon: '📒', label: 'उधार लिस्ट' },
            { route: 'stock' as const, icon: '📦', label: 'स्टॉक' },
            { route: 'hisaab' as const, icon: '📊', label: 'आज का हिसाब' },
            { route: 'settings' as const, icon: '⚙️', label: 'सेटिंग्स' },
          ].map((tile) => (
            <button
              key={tile.route}
              type="button"
              onClick={() => setScreen(tile.route)}
              className="flex h-[242px] flex-col items-center justify-center rounded-[28px] border-2 border-[#7b858b] bg-[#f2f6fb] px-2 shadow-[0_7px_14px_rgba(15,23,42,.12)]"
            >
              <span className="text-[72px] leading-none">{tile.icon}</span>
              <span className="mt-4 whitespace-nowrap text-[clamp(22px,5.3vw,40px)] font-black text-slate-950">{tile.label}</span>
            </button>
          ))}
        </div>
      </main>

      {pendingOutcome && (
        <div className="fixed inset-0 z-50 flex items-center bg-slate-950/20 px-5">
          <div className="mx-auto w-full max-w-[560px] rounded-[32px] border-[12px] border-[#2459bd] bg-white p-6 text-center shadow-2xl">
            <p className="rounded-xl bg-slate-100 px-4 py-5 text-xl italic text-slate-700">“{pendingOutcome.parsed.transcript}”</p>
            <h2 className="mt-6 text-[clamp(26px,7vw,42px)] font-black leading-tight">{pendingOutcome.promptText}</h2>
            <div className="mt-7 grid grid-cols-2 gap-4">
              <button type="button" onClick={onCancelPending} className="min-h-[68px] rounded-full border-2 border-red-600 text-xl font-bold text-red-700">× रद्द करें</button>
              <button type="button" onClick={onConfirmPending} className="min-h-[68px] rounded-full bg-[#2e9d5d] text-xl font-bold text-white">✓ हाँ, लिख लें</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
