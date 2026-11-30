export {
  getAllLanguages,
  getLanguageById,
  resolveFallbackChain,
  type DialectFallbackRule,
  type LanguageEntry,
  type SpeechTier,
  type TranslationStatus,
} from "./registry.js";
export { translate, type I18nKey } from "./translator.js";
