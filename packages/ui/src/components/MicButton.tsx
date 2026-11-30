import React from 'react';

export interface MicButtonProps {
  readonly isListening: boolean;
  readonly reducedMotion: boolean;
  readonly label: string;
  readonly onPress: () => void;
}

export const MicButton: React.FC<MicButtonProps> = ({ isListening, reducedMotion, label, onPress }) => {
  const pulseClass = isListening && !reducedMotion ? 'animate-pulse ring-8 ring-blue-300' : '';
  const bgClass = isListening ? 'bg-red-700' : 'bg-blue-700 hover:bg-blue-800';
  return (
    <div className="flex flex-col items-center justify-center py-4">
      <button
        type="button"
        onClick={onPress}
        aria-pressed={isListening}
        aria-label={label}
        className={`flex h-[40vh] min-h-[220px] w-[40vh] min-w-[220px] max-w-[320px] max-h-[320px] flex-col items-center justify-center rounded-full text-white shadow-2xl transition-colors focus:outline-none focus:ring-4 focus:ring-blue-400 ${bgClass} ${pulseClass}`}
      >
        <span className="text-6xl" aria-hidden="true">{isListening ? '⏹️' : '🎙️'}</span>
        <span className="mt-3 px-4 text-center text-xl font-bold leading-snug">{label}</span>
      </button>
    </div>
  );
};
