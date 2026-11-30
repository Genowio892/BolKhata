import type { HapticsAdapter, SpeechOutputAdapter } from '@bolkhata/core';

export class CapacitorHapticsAdapter implements HapticsAdapter {
  async impact(style: 'light' | 'medium' | 'heavy'): Promise<void> {
    try {
      const { Haptics, ImpactStyle } = await import('@capacitor/haptics');
      await Haptics.impact({ style: { light: ImpactStyle.Light, medium: ImpactStyle.Medium, heavy: ImpactStyle.Heavy }[style] });
    } catch { if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(style === 'heavy' ? 40 : 20); }
  }
  async notify(type: 'success' | 'warning' | 'error'): Promise<void> {
    try {
      const { Haptics, NotificationType } = await import('@capacitor/haptics');
      await Haptics.notification({ type: { success: NotificationType.Success, warning: NotificationType.Warning, error: NotificationType.Error }[type] });
    } catch { if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(type === 'error' ? [50, 50, 50] : 30); }
  }
}

export class CapacitorSpeechOutputAdapter implements SpeechOutputAdapter {
  async speak(text: string, bcp47Locale: string, rate = 0.95): Promise<void> {
    try {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech');
      await TextToSpeech.speak({ text, lang: bcp47Locale || 'hi-IN', rate });
    } catch {}
  }
  async stop(): Promise<void> {
    try { const { TextToSpeech } = await import('@capacitor-community/text-to-speech'); await TextToSpeech.stop(); } catch {}
  }
}
