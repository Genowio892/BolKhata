import en from "../locales/en.json";
import hi from "../locales/hi.json";
import mr from "../locales/mr.json";
import ta from "../locales/ta.json";
import te from "../locales/te.json";
import bn from "../locales/bn.json";
import gu from "../locales/gu.json";
import pa from "../locales/pa.json";
import ur from "../locales/ur.json";
import kn from "../locales/kn.json";
import ml from "../locales/ml.json";
import { resolveFallbackChain } from "./registry.js";

export type I18nKey = keyof typeof en;

const BUNDLES: Readonly<Record<string, Record<string, string>>> = {
  en, hi, mr, ta, te, bn, gu, pa, ur, kn, ml,
};

export function translate(key: I18nKey, langId: string): string {
  const chain = resolveFallbackChain(langId, "ui");
  for (const code of chain) {
    const val = BUNDLES[code]?.[key];
    if (val) return val;
  }
  return en[key];
}
