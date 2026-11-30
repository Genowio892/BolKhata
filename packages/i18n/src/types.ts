export type SupportTier = 1 | 2 | 3;
export type TranslationStatus = 'complete' | 'planned' | 'fallback_parent';

export interface LanguageEntry {
  readonly id: string;
  readonly display_name_native: string;
  readonly script: string;
  readonly rtl: boolean;
  readonly bcp47_locale: string;
  readonly speech_recognition_tier: SupportTier;
  readonly tts_voice_tier: SupportTier;
  readonly numtowords_code: string | null;
  readonly numtowords_fallback: string;
  readonly parent_language: string | null;
  readonly ui_translation_status: TranslationStatus;
}
