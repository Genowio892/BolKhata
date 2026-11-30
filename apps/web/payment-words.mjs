import words from './payment-words.json' with { type: 'json' };

export function normalizePaymentPhrase(value) {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim();
}

export function classifyPayment(value) {
  const text = ` ${normalizePaymentPhrase(value)} `;
  const found = { debt: [], repay: [], paid: [] };
  for (const [language, groups] of Object.entries(words)) {
    for (const category of Object.keys(found)) {
      for (const phrase of groups[category]) {
        const normalized = normalizePaymentPhrase(phrase);
        if (normalized && text.includes(` ${normalized} `)) found[category].push({ language, phrase });
      }
    }
  }
  found.mode = found.debt.length && (found.paid.length || found.repay.length) ? 'partial' : found.repay.length ? 'repay' : found.debt.length ? 'debt' : found.paid.length ? 'paid' : 'unknown';
  return found;
}

if (typeof window !== 'undefined') {
  window.classifyPayment = classifyPayment;
  window.paymentWordsReady = Promise.resolve(words);
}
