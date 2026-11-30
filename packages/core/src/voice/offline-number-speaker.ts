import type { NumberSpeakerAdapter } from '../adapters/interfaces';
import { splitPaise, toPaise } from '../types/money';
import { resolveNumToWordsCode } from '@bolkhata/i18n';

const COMMON_HI_WORDS: Record<number, string> = {
  0: 'शून्य', 1: 'एक', 2: 'दो', 3: 'तीन', 4: 'चार', 5: 'पाँच',
  6: 'छह', 7: 'सात', 8: 'आठ', 9: 'नौ', 10: 'दस',
  20: 'बीस', 30: 'तीस', 40: 'चालीस', 50: 'पचास', 60: 'साठ',
  70: 'सत्तर', 80: 'अस्सी', 90: 'नब्बे', 100: 'एक सौ',
  150: 'डेढ़ सौ', 200: 'दो सौ', 250: 'ढाई सौ', 500: 'पाँच सौ', 1000: 'एक हजार'
};

const COMMON_EN_WORDS: Record<number, string> = {
  0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five',
  6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten',
  20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty',
  70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'one hundred',
  150: 'one hundred fifty', 200: 'two hundred', 250: 'two hundred fifty',
  500: 'five hundred', 1000: 'one thousand'
};

function digitFallback(num: number, lang: string): string {
  const table = lang === 'en' ? COMMON_EN_WORDS : COMMON_HI_WORDS;
  return String(num)
    .split('')
    .map((d) => table[Number(d)] ?? d)
    .join(' ');
}

export class OfflineNumberSpeaker implements NumberSpeakerAdapter {
  async formatAmountWords(amountPaise: number, langId: string): Promise<string> {
    const lang = resolveNumToWordsCode(langId);
    const { rupees, paise } = splitPaise(toPaise(Math.max(0, Math.round(amountPaise))));
    const table = lang === 'en' ? COMMON_EN_WORDS : COMMON_HI_WORDS;
    const rupeeWords = table[rupees] ?? digitFallback(rupees, lang);
    const rupeeUnit = lang === 'en' ? 'rupees' : 'रुपये';

    if (paise === 0) return `${rupeeWords} ${rupeeUnit}`;
    const paiseWords = table[paise] ?? digitFallback(paise, lang);
    const paiseUnit = lang === 'en' ? 'paise' : 'पैसे';
    const conn = lang === 'en' ? 'and' : 'और';
    return `${rupeeWords} ${rupeeUnit} ${conn} ${paiseWords} ${paiseUnit}`;
  }

  async formatDigitsWords(digits: string, langId: string): Promise<string> {
    const lang = resolveNumToWordsCode(langId);
    const clean = digits.replace(/\D/g, '');
    return digitFallback(Number(clean || '0'), lang);
  }
}

export class RemoteNumberSpeaker implements NumberSpeakerAdapter {
  private readonly offline = new OfflineNumberSpeaker();

  constructor(private readonly apiBaseUrl: string, private readonly timeoutMs = 4000) {}

  async formatAmountWords(
    amountPaise: number,
    langId: string,
    style: 'colloquial' | 'formal' = 'colloquial'
  ): Promise<string> {
    try {
      const res = await fetch(`${this.apiBaseUrl}/v1/numwords`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount_paise: Math.max(0, amountPaise), lang: langId, style }),
        signal: AbortSignal.timeout(this.timeoutMs)
      });
      if (!res.ok) throw new Error(`HTTP ${String(res.status)}`);
      const data = (await res.json()) as { words: string };
      return data.words;
    } catch {
      return this.offline.formatAmountWords(amountPaise, langId);
    }
  }

  async formatDigitsWords(digits: string, langId: string): Promise<string> {
    try {
      const res = await fetch(`${this.apiBaseUrl}/v1/numwords`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ digits: digits.replace(/\D/g, ''), lang: langId }),
        signal: AbortSignal.timeout(this.timeoutMs)
      });
      if (!res.ok) throw new Error(`HTTP ${String(res.status)}`);
      const data = (await res.json()) as { words: string };
      return data.words;
    } catch {
      return this.offline.formatDigitsWords(digits, langId);
    }
  }
}
