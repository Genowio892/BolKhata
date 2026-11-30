import React from 'react';
import { translate } from '@bolkhata/i18n';
import { CustomerAvatar, ItemIconBadge } from '@bolkhata/ui';
import { useAppStore } from '../state/useAppStore';

const ScreenHeader: React.FC<{ readonly title: string }> = ({ title }) => {
  const { settings, setScreen } = useAppStore();
  return (
    <header className="flex h-[118px] items-center gap-8 border-b border-slate-200 px-10">
      <button type="button" onClick={() => setScreen('home')} className="flex min-h-[56px] items-center gap-3 text-[28px] font-bold">
        ← {translate(settings.languageId, 'back_home')}
      </button>
      <h1 className="text-[44px] font-black text-slate-950">{title}</h1>
    </header>
  );
};

export const UdhaarScreen: React.FC<{ readonly onShareWhatsApp: (customerId: string) => void }> = ({ onShareWhatsApp }) => {
  const { customers, settings } = useAppStore();
  const langId = settings.languageId;
  return (
    <div className="mx-auto min-h-screen max-w-[768px] bg-white">
      <ScreenHeader title={translate(langId, 'tile_udhaar')} />
      <ul className="divide-y divide-slate-200 px-4 py-0">
        {customers.map((c) => {
          const owed = c.balancePaise > 0;
          return (
            <li key={c.id} className="flex min-h-[150px] items-start justify-between px-10 py-8">
              <div className="flex items-start gap-6">
                <div className={`flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-full text-[40px] font-bold text-slate-900 ${owed ? 'bg-[#ffc1ae]' : 'bg-[#42b6f5]'}`}>
                  {c.name.charAt(0)}
                </div>
                <div>
                  <p className="text-[38px] font-bold text-slate-900">{c.name}</p>
                  <span className={`mt-5 inline-block rounded-full px-5 py-2 text-[28px] font-bold ${owed ? 'bg-[#d9fff1] text-slate-700' : 'bg-[#d9fff1] text-slate-700'}`}>
                    {owed ? 'व्हाट्सएप्प रसीद' : 'चुकता'}
                  </span>
                </div>
              </div>
              <span className={`mt-2 rounded-full px-7 py-3 text-[28px] font-bold ${owed ? 'bg-[#ffd1d6] text-slate-950' : 'bg-[#d9ffd7] text-slate-950'}`}>
                <span className={`mr-3 inline-block h-4 w-4 rounded-full ${owed ? 'bg-red-600' : 'bg-green-600'}`} />
                ₹{Math.round(c.balancePaise / 100)} {owed ? 'बाकी' : 'चुकता'}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export const StockScreen: React.FC = () => {
  const { inventory, settings } = useAppStore();
  const langId = settings.languageId;
  return (
    <div className="mx-auto min-h-screen max-w-lg bg-white">
      <ScreenHeader title={translate(langId, 'tile_stock')} />
      <ul className="divide-y divide-slate-200 p-4">
        {inventory.map((item) => {
          const low = item.stockQty <= item.lowStockThreshold;
          return (
            <li key={item.id} className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <ItemIconBadge itemName={item.name} />
                <div>
                  <p className="font-bold text-slate-900">{item.name}</p>
                  <p className="text-slate-600">{item.stockQty} {item.unit} • ₹{Math.round(item.defaultPricePaise / 100)}</p>
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${low ? 'bg-amber-50 text-amber-800' : 'bg-green-50 text-green-800'}`}>
                {low ? '⚠️ ' : '✅ '}{translate(langId, low ? 'stock_low_badge' : 'stock_ok_badge')}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export const HisaabScreen: React.FC = () => {
  const { settings } = useAppStore();
  return (
    <div className="mx-auto min-h-screen max-w-lg bg-white">
      <ScreenHeader title="आज का हिसाब" />
      <div className="grid grid-cols-2 gap-4 p-4">
        <div className="rounded-2xl bg-green-50 p-5"><p className="text-slate-600">नकद बिक्री</p><p className="mt-2 text-3xl font-black text-green-800">₹0</p></div>
        <div className="rounded-2xl bg-red-50 p-5"><p className="text-slate-600">उधार बिक्री</p><p className="mt-2 text-3xl font-black text-red-800">₹120</p></div>
        <div className="col-span-2 rounded-2xl bg-blue-50 p-5"><p className="text-slate-600">कुल जमा रकम</p><p className="mt-2 text-3xl font-black text-blue-800">₹120</p></div>
      </div>
    </div>
  );
};

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, setScreen } = useAppStore();
  const langId = settings.languageId;
  return (
    <div className="mx-auto min-h-screen max-w-lg bg-white">
      <ScreenHeader title={translate(langId, 'tile_settings')} />
      <div className="space-y-6 p-4">
        <button type="button" onClick={() => setScreen('onboarding')} className="min-h-[56px] w-full rounded-xl border-2 border-slate-300 p-4 text-left font-bold">
          🌐 {translate(langId, 'settings_language')}: {langId}
        </button>
        <label className="block font-bold">
          {translate(langId, 'settings_font_size')} ({settings.fontSizeSp}sp)
          <input type="range" min={18} max={28} value={settings.fontSizeSp} onChange={(e) => updateSettings({ fontSizeSp: Number(e.target.value) })} className="mt-2 w-full" />
        </label>
        <label className="flex min-h-[56px] items-center justify-between rounded-xl border p-4 font-bold">
          <span>{translate(langId, 'settings_reduced_motion')}</span>
          <input type="checkbox" checked={settings.reducedMotion} onChange={(e) => updateSettings({ reducedMotion: e.target.checked })} className="h-6 w-6" />
        </label>
      </div>
    </div>
  );
};
