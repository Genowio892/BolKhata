import React, { useState } from 'react';
import { getAllLanguages, translate } from '@bolkhata/i18n';
import { useAppStore } from '../state/useAppStore';

export const OnboardingScreen: React.FC<{ readonly onRequestMic: () => Promise<boolean> }> = ({ onRequestMic }) => {
  const { settings, updateSettings, setScreen } = useAppStore();
  const [query, setQuery] = useState('');
  const [step, setStep] = useState<'lang' | 'mic' | 'demo'>('lang');
  const langId = settings.languageId;
  const languages = getAllLanguages().filter((l) => l.display_name_native.toLowerCase().includes(query.toLowerCase()) || l.id.toLowerCase().includes(query.toLowerCase()));

  if (step === 'lang') {
    return (
      <main className="mx-auto max-w-[680px] p-4 pt-10">
        <h1 className="text-[44px] font-black leading-tight text-slate-950">{translate(langId, 'onboarding_pick_lang')}</h1>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={translate(langId, 'onboarding_search_lang')} className="mt-10 w-full rounded-lg border-2 border-slate-400 p-3 text-lg" />
        <div className="mt-4 flex flex-wrap gap-2">
          {languages.map((l) => (
            <button key={l.id} type="button" onClick={() => { updateSettings({ languageId: l.id }); setScreen('home'); }} className="min-h-[38px] rounded border border-slate-500 bg-white px-3 py-1 text-[18px] text-slate-900 active:border-blue-700">
              {l.display_name_native}
            </button>
          ))}
        </div>
      </main>
    );
  }
  if (step === 'mic') {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center p-6 text-center">
        <span className="text-6xl" aria-hidden="true">🎙️</span>
        <h1 className="mt-4 text-2xl font-bold">{translate(langId, 'onboarding_mic_title')}</h1>
        <p className="mt-2 text-slate-700">{translate(langId, 'onboarding_mic_desc')}</p>
        <button type="button" onClick={async () => { await onRequestMic(); setStep('demo'); }} className="mt-6 min-h-[56px] w-full rounded-2xl bg-blue-700 px-6 py-4 text-xl font-bold text-white">
          {translate(langId, 'onboarding_mic_allow')}
        </button>
      </main>
    );
  }
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center p-6 text-center">
      <h1 className="text-2xl font-bold">{translate(langId, 'onboarding_demo_title')}</h1>
      <p className="mt-4 rounded-2xl bg-blue-50 p-5 text-2xl font-bold text-blue-900">“{translate(langId, 'onboarding_demo_phrase')}”</p>
      <button type="button" onClick={() => setScreen('home')} className="mt-8 min-h-[56px] w-full rounded-2xl bg-green-700 px-6 py-4 text-xl font-bold text-white">
        {translate(langId, 'onboarding_start')}
      </button>
    </main>
  );
};
