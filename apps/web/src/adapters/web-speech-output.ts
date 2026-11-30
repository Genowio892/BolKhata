import type { SpeechOutputAdapter, WakeWordAdapter } from '@bolkhata/core';

export class WebSpeechOutputAdapter implements SpeechOutputAdapter {
  async speak(text: string, bcp47Locale: string, rate = 0.95): Promise<void> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const matched = voices.find((v) => v.lang.toLowerCase() === bcp47Locale.toLowerCase()) ?? voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
      if (matched) utter.voice = matched;
      utter.lang = matched?.lang ?? 'hi-IN';
      utter.rate = rate;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }
  async stop(): Promise<void> { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); }
}

export class WebWakeWordAdapter implements WakeWordAdapter {
  readonly isAvailableOnPlatform = false;
  async start(): Promise<void> {}
  async stop(): Promise<void> {}
}
