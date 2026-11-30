const AFFIRMATIVE_TOKENS = new Set([
  "yes", "yeah", "yep", "ok", "okay", "correct", "right",
  "haan", "ha", "hanji", "sahi", "theek", "thik", "bilkul",
  "हां", "हाँ", "जी", "सही", "ठीक", "होय", "हो",
  "ஆம்", "சரி", "అవును", "సరే", "হ্যাঁ", "ঠিক",
  "હા", "બરાબર", "ਹਾਂ", "جی ہاں", "ہاں", "ಹೌದು", "അതെ",
]);

const NEGATIVE_TOKENS = new Set([
  "no", "nope", "cancel", "wrong", "stop",
  "nahi", "na", "naa", "galat", "mat", "ruko",
  "नहीं", "ना", "गलत", "नाही", "नको",
  "இல்லை", "வேண்டாம்", "కాదు", "వద్దు", "না", "ভুল",
  "ના", "ખોટું", "ਨਹੀਂ", "نہیں", "ಇಲ್ಲ", "അല്ല",
]);

export type SpokenConfirmation = "YES" | "NO" | "AMBIGUOUS";

export function parseSpokenConfirmation(transcript: string): SpokenConfirmation {
  const words = transcript.trim().toLowerCase().replace(/[।.,!?]/g, "").split(/\s+/).filter(Boolean);
  let yes = false, no = false;
  for (const w of words) {
    if (AFFIRMATIVE_TOKENS.has(w)) yes = true;
    if (NEGATIVE_TOKENS.has(w)) no = true;
  }
  if (yes && !no) return "YES";
  if (no && !yes) return "NO";
  return "AMBIGUOUS";
}
