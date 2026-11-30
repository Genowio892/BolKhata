import languagesData from "../languages.json";
import dialectMapData from "../dialect-map.json";

export type SpeechTier = 1 | 2 | 3;
export type TranslationStatus = "complete" | "partial" | "fallback";

export interface LanguageEntry {
  readonly id: string;
  readonly display_name_native: string;
  readonly script: string;
  readonly rtl: boolean;
  readonly bcp47_locale: string;
  readonly speech_recognition_tier: SpeechTier;
  readonly tts_voice_tier: SpeechTier;
  readonly numtowords_code: string | null;
  readonly numtowords_fallback: string;
  readonly ui_translation_status: TranslationStatus;
}

export interface DialectFallbackRule {
  readonly ui: string;
  readonly tts: string;
  readonly numtowords: string;
  readonly alternates: readonly string[];
}

const LANGUAGES = languagesData as readonly LanguageEntry[];
const DIALECT_MAP = dialectMapData as Readonly<Record<string, DialectFallbackRule>>;

export function getAllLanguages(): readonly LanguageEntry[] {
  return LANGUAGES;
}

export function getLanguageById(id: string): LanguageEntry {
  const found = LANGUAGES.find((lang) => lang.id === id);
  if (found) return found;
  return LANGUAGES.find((lang) => lang.id === "hi") as LanguageEntry;
}

export function resolveFallbackChain(
  id: string,
  channel: "ui" | "tts" | "numtowords",
): readonly string[] {
  const chain: string[] = [id];
  const dialectRule = DIALECT_MAP[id];
  if (dialectRule) {
    chain.push(dialectRule[channel], ...dialectRule.alternates);
  }
  const entry = LANGUAGES.find((lang) => lang.id === id);
  if (entry?.numtowords_fallback) {
    chain.push(entry.numtowords_fallback);
  }
  chain.push("hi", "en");
  return Array.from(new Set(chain));
}
