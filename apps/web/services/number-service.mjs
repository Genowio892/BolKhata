import wordData from '../number-words.json' with { type: 'json' };

const MAX_NUMBER = 1_000_000_000;
const DIGIT_BLOCKS = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0de6, 0x0e50, 0x0ed0, 0xff10];

function normalizeDigits(value) {
  return [...String(value ?? '').normalize('NFKC')].map((character) => {
    const point = character.codePointAt(0);
    const block = DIGIT_BLOCKS.find((start) => point >= start && point <= start + 9);
    return block === undefined ? character : String(point - block);
  }).join('');
}

function normalizeWords(value) {
  return normalizeDigits(value).toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}.+-]+/gu, ' ').replace(/\s+/g, ' ').trim();
}

function buildDictionary(data) {
  const values = new Map();
  const scales = new Map();
  const phrases = [];
  for (const language of Object.values(data)) {
    for (const [word, value] of Object.entries(language.values ?? {})) values.set(normalizeWords(word), value);
    for (const [word, value] of Object.entries(language.scales ?? {})) scales.set(normalizeWords(word), value);
    for (const [phrase, value] of Object.entries(language.phrases ?? {})) {
      phrases.push({ tokens: normalizeWords(phrase).split(' '), value });
    }
  }
  phrases.sort((a, b) => b.tokens.length - a.tokens.length);
  return { values, scales, phrases };
}

const dictionary = buildDictionary(wordData);

function numericValue(token) {
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) return null;
  const value = Number(token);
  if (!Number.isFinite(value) || value < 0 || value > MAX_NUMBER) return null;
  return value;
}

function roundNumber(value) {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

function applyPhrases(tokens, phrases) {
  const output = [];
  for (let index = 0; index < tokens.length;) {
    const phrase = phrases.find(({ tokens: parts }) => parts.every((part, offset) => tokens[index + offset] === part));
    if (phrase) {
      output.push(String(phrase.value));
      index += phrase.tokens.length;
    } else {
      output.push(tokens[index]);
      index += 1;
    }
  }
  return output;
}

function parseRun(tokens, values, scales) {
  let total = 0;
  let current = 0;
  let consumed = false;
  for (const token of tokens) {
    const digit = numericValue(token);
    if (digit !== null) {
      current += digit;
      consumed = true;
      continue;
    }
    if (scales.has(token)) {
      const scale = scales.get(token);
      if (scale === 100) current = (current || 1) * scale;
      else {
        total += (current || 1) * scale;
        current = 0;
      }
      consumed = true;
      continue;
    }
    if (values.has(token)) {
      current += values.get(token);
      consumed = true;
      continue;
    }
    return { value: consumed ? total + current : null, consumed: 0 };
  }
  return { value: consumed ? total + current : null, consumed: tokens.length };
}

/** Parse the first spoken-number sequence in text. Returns null when absent or invalid. */
export function parseSpokenNumber(input, { max = MAX_NUMBER, data = wordData } = {}) {
  const normalized = normalizeWords(input);
  if (!normalized) return null;
  const activeDictionary = data === wordData ? dictionary : buildDictionary(data);
  const rawTokens = normalized.split(' ');
  const tokens = applyPhrases(rawTokens, activeDictionary.phrases);
  let run = [];
  for (let index = 0; index <= tokens.length; index += 1) {
    const token = tokens[index];
    const recognized = token !== undefined && (numericValue(token) !== null || activeDictionary.values.has(token) || activeDictionary.scales.has(token));
    if (recognized) {
      run.push(token);
      continue;
    }
    if (run.length) {
      const parsed = parseRun(run, activeDictionary.values, activeDictionary.scales).value;
      if (parsed !== null) {
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > max || parsed > MAX_NUMBER) return null;
        return roundNumber(parsed);
      }
      run = [];
    }
  }
  return null;
}

export const NumberService = Object.freeze({ parse: parseSpokenNumber, max: MAX_NUMBER });

if (typeof window !== 'undefined') window.NumberService = NumberService;
