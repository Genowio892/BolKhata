import type { NumberSpeakerAdapter } from "../adapters/interfaces.js";
import { BOLKHATA_CONFIG } from "../constants/config.js";
import { splitPaise, type Paise } from "../types/money.js";

const COMMON_HI_AMOUNTS: Readonly<Record<number, string>> = {
  0: "शून्य", 1: "एक", 2: "दो", 5: "पाँच", 10: "दस", 20: "बीस", 25: "पच्चीस",
  50: "पचास", 100: "सौ", 150: "डेढ़ सौ", 200: "दो सौ", 250: "ढाई सौ",
  500: "पाँच सौ", 1000: "एक हज़ार", 2000: "दो हज़ार", 5000: "पाँच हज़ार",
};

const DIGIT_WORDS: Readonly<Record<string, readonly string[]>> = {
  hi: ["शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"],
};

export class OfflineNumberSpeaker implements NumberSpeakerAdapter {
  async toWords(amountPaise: Paise, lang: string): Promise<string> {
    const { rupees, paise } = splitPaise(amountPaise);
    const absRupees = Math.abs(rupees);
    const isEn = lang === "en";
    const rText = !isEn && COMMON_HI_AMOUNTS[absRupees]
      ? COMMON_HI_AMOUNTS[absRupees]!
      : isEn ? `${absRupees}` : await this.digitsToWords(String(absRupees), lang);
    const rupeeLabel = isEn ? "rupees" : "रुपये";
    if (paise === 0) return `${rText} ${rupeeLabel}`;
    return `${rText} ${rupeeLabel} ${paise} ${isEn ? "paise" : "पैसे"}`;
  }

  async digitsToWords(digits: string, lang: string): Promise<string> {
    const table = lang === "en" ? DIGIT_WORDS.en! : DIGIT_WORDS.hi!;
    return digits.replace(/\D/g, "").split("").map((d) => table[Number(d)] ?? d).join(" ");
  }
}

export class RemoteNumberSpeaker implements NumberSpeakerAdapter {
  private readonly offline = new OfflineNumberSpeaker();
  constructor(private readonly apiBaseUrl: string) {}

  async toWords(amountPaise: Paise, lang: string, style: "standard" | "colloquial" = "standard"): Promise<string> {
    try {
      const resp = await fetch(`${this.apiBaseUrl}/api/v1/numwords`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_paise: Math.max(0, amountPaise), lang, style }),
        signal: AbortSignal.timeout(BOLKHATA_CONFIG.VOICE_API_TIMEOUT_MS),
      });
      if (!resp.ok) return this.offline.toWords(amountPaise, lang);
      const data = (await resp.json()) as { spoken_text?: string };
      return data.spoken_text ?? this.offline.toWords(amountPaise, lang);
    } catch {
      return this.offline.toWords(amountPaise, lang);
    }
  }

  async digitsToWords(digits: string, lang: string): Promise<string> {
    try {
      const resp = await fetch(`${this.apiBaseUrl}/api/v1/numwords/digits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ digits, lang }),
        signal: AbortSignal.timeout(BOLKHATA_CONFIG.VOICE_API_TIMEOUT_MS),
      });
      if (!resp.ok) return this.offline.digitsToWords(digits, lang);
      const data = (await resp.json()) as { spoken_text?: string };
      return data.spoken_text ?? this.offline.digitsToWords(digits, lang);
    } catch {
      return this.offline.digitsToWords(digits, lang);
    }
  }
}
