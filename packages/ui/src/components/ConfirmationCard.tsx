import React from 'react';

export interface ConfirmationCardProps {
  readonly transcript: string;
  readonly promptText: string;
  readonly yesLabel: string;
  readonly noLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  transcript, promptText, yesLabel, noLabel, onConfirm, onCancel
}) => (
  <div role="dialog" aria-modal="true" className="fixed inset-x-4 bottom-6 z-50 rounded-2xl border-2 border-blue-700 bg-white p-5 shadow-2xl">
    <p className="text-sm text-slate-600">“{transcript}”</p>
    <p className="mt-2 text-xl font-bold text-slate-900">{promptText}</p>
    <div className="mt-4 grid grid-cols-2 gap-3">
      <button type="button" onClick={onCancel} className="min-h-[56px] rounded-xl border-2 border-red-700 bg-red-50 px-4 py-3 font-bold text-red-800">
        ❌ {noLabel}
      </button>
      <button type="button" onClick={onConfirm} className="min-h-[56px] rounded-xl bg-green-700 px-4 py-3 font-bold text-white">
        ✅ {yesLabel}
      </button>
    </div>
  </div>
);
