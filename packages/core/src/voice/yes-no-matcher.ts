const YES_TOKENS = new Set([
  'yes', 'yeah', 'yep', 'ok', 'okay', 'confirm', 'sahi', 'haan', 'ha', 'han', 'ji',
  'हाँ', 'हां', 'सही', 'ठीक', 'जी', 'होय', 'बरोबर', 'ஆம்', 'சரி',
  'అవును', 'సరి', 'হ্যাঁ', 'ঠিক', 'હા', 'બરાબર', 'ਹਾਂ', 'ਠੀਕ',
  'ہاں', 'جی', 'ಹೌದು', 'ಸರಿ', 'അതെ', 'ശരി'
]);

const NO_TOKENS = new Set([
  'no', 'nope', 'cancel', 'nahi', 'nahin', 'na', 'galat', 'wapas',
  'नहीं', 'ना', 'गलत', 'रद्द', 'नाही', 'चूक', 'இல்லை', 'வேண்டாம்',
  'కాదు', 'వద్దు', 'না', 'ভুল', 'ના', 'ખોટું', 'ਨਹੀਂ', 'ਗਲਤ',
  'نہیں', 'غلط', 'ಇಲ್ಲ', 'ಬೇಡ', 'ഇല്ല', 'വേണ്ട'
]);

export function parseSpokenConfirmation(transcript: string): 'yes' | 'no' | 'unknown' {
  const tokens = transcript.trim().toLowerCase().split(/[\s,।.!?]+/).filter(Boolean);
  for (const token of tokens) {
    if (YES_TOKENS.has(token)) return 'yes';
    if (NO_TOKENS.has(token)) return 'no';
  }
  return 'unknown';
}
