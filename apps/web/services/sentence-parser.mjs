import { parseSpokenNumber } from './number-service.mjs';
import numberWords from '../number-words.json' with { type: 'json' };
import { classifyPayment } from '../payment-words.mjs';

const tokenPattern = /₹|[\p{L}\p{M}\p{N}]+(?:[.,][\p{N}]+)?/gu;
const particles = new Set(['ne', 'ko', 'se', 'ने', 'को', 'से', 'ला', 'ने', 'એ', 'ને', 'কে', 'থেকে', 'ਨੇ', 'ਨੂੰ', 'نے', 'کو', 'سے', 'க்கு', 'க்கு', 'இடம்', 'కి', 'ను', 'ಗೆ', 'ರಿಂದ', 'ക്ക്', 'ൽ']);
const honorifics = new Set(['bhai', 'ji', 'sahab', 'saheb', 'didi', 'seth', 'lala', 'भाई', 'जी', 'साहब', 'दीदी', 'सेठ', 'लाला', 'भाऊ', 'दादा', 'ભાઈ', 'જી', 'સાહેબ', 'দাদা', 'ভাই', 'জি', 'ভাই', 'জী', 'சார்', 'அண்ணா', 'அக்கா', 'గారు', 'అన్నా', 'ಅಣ್ಣ', 'ಅವರೆ', 'ചേട്ടാ', 'സാർ']);
const connectors = new Set(['ka', 'ki', 'ke', 'का', 'की', 'के', 'चा', 'ची', 'चे', 'નો', 'ની', 'નું', 'ના', 'এর', 'র', 'ਦਾ', 'ਦੀ', 'ਦੇ', 'کا', 'کی', 'کے', 'இன்', 'యొక్క', 'ನ', 'ನದು', 'ന്റെ']);
const currencyTerms = new Set(['rs', 'rupee', 'rupees', 'rupaye', 'rupaya', 'रुपये', 'रुपया', 'रुपए', 'रुपिया', 'ರೂಪಾಯಿ', 'ரூபாய்', 'రూపాయలు', 'ટકા', 'টাকা', 'روپے', '₹']);
const quantityUnits = new Set(['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms', 'gram', 'grams', 'g', 'ग्राम', 'किलो', 'किलोग्राम', 'લીટર', 'લિટર', 'লিটার', 'கிலோ', 'கிராம்', 'கிலோ', 'కిలో', 'గ్రాము', 'ಕೆಜಿ', 'ಗ್ರಾಂ', 'കിലോ', 'ഗ്രാം', 'litre', 'liter', 'litres', 'liters', 'ml', 'piece', 'pieces', 'packet', 'packets', 'dozen']);
const actionVerbs = new Set(['liya', 'liye', 'li', 'liyaa', 'diya', 'diye', 'di', 'de', 'bought', 'took', 'gave', 'paid', 'निया', 'लिया', 'लिए', 'दिया', 'दिए', 'ले', 'खरीद', 'খরিদ', 'নিল', 'দিল', 'வாங்கினார்', 'கொடுத்தார்', 'తీసుకున్నాడు', 'ఇచ్చాడు']);
const modeStopWords = new Set(['udhaar', 'udhar', 'baaki', 'jama', 'credit', 'debit', 'cash', 'paid', 'repay', 'खाते', 'लिखो', 'उधार', 'बाकी', 'जमा', 'कर', 'दिया', 'दिए', 'भुगतान', 'নগদ', 'ধারে', 'দিলাম', 'টাকা', 'கடன்', 'காசு']);

function normalize(value) {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}.₹]+/gu, ' ').replace(/\s+/g, ' ').trim();
}

function tokenize(value) {
  return [...String(value ?? '').matchAll(tokenPattern)].map((match) => ({ raw: match[0], value: normalize(match[0]), start: match.index, end: match.index + match[0].length }));
}

const numberTerms = new Set();
for (const language of Object.values(numberWords)) {
  for (const key of [...Object.keys(language.values ?? {}), ...Object.keys(language.scales ?? {})]) numberTerms.add(normalize(key));
  for (const phrase of Object.keys(language.phrases ?? {})) for (const part of normalize(phrase).split(' ')) numberTerms.add(part);
}
const isNumberToken = (token) => /^\d+(?:[.,]\d+)?$/u.test(token) || numberTerms.has(token);

function editDistance(left, right) {
  const a = [...left]; const b = [...right];
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const previous = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = previous;
    }
  }
  return row[b.length];
}

function customerDetails(text, tokens, customers) {
  const particleIndex = tokens.findIndex(({ value }) => particles.has(value));
  const boundary = particleIndex >= 0 ? particleIndex : tokens.findIndex(({ value }) => isNumberToken(value));
  const prefix = tokens.slice(0, boundary >= 0 ? boundary : undefined).map(({ raw }) => raw);
  let candidate = prefix.filter((part) => !honorifics.has(normalize(part))).join(' ').replace(/\s+/gu, ' ').trim();
  const exact = customers.find((entry) => entry?.name && normalize(entry.name) === normalize(candidate)) ?? null;
  if (exact) candidate = exact.name;
  const needle = normalize(candidate);
  const matches = needle ? customers.map((entry) => {
    const name = normalize(entry?.name);
    const score = name ? 1 - editDistance(needle, name) / Math.max([...needle].length, [...name].length, 1) : 0;
    return { id: entry.id ?? null, name: entry.name ?? '', score: Math.max(0, Number(score.toFixed(3))) };
  }).filter((match) => match.name && match.score >= 0.25).sort((a, b) => b.score - a.score).slice(0, 3) : [];
  return {
    text: candidate,
    name: exact?.name ?? null,
    id: exact?.id ?? null,
    exact: Boolean(exact),
    matches,
  };
}

function findAmounts(tokens) {
  const candidates = [];
  let quantity = null;
  for (let start = 0; start < tokens.length; start += 1) {
    if (!isNumberToken(tokens[start].value)) continue;
    let phrase = [];
    for (let end = start; end < Math.min(tokens.length, start + 7) && isNumberToken(tokens[end].value); end += 1) {
      phrase.push(tokens[end].raw);
      const value = parseSpokenNumber(phrase.join(' '));
      if (value === null) continue;
      const next = tokens[end + 1]?.value ?? '';
      const previous = tokens[start - 1]?.value ?? '';
      if (quantityUnits.has(next)) {
        if (!quantity || tokens[start].start < quantity.start) quantity = { value, unit: next, text: phrase.join(' '), start: tokens[start].start };
        continue;
      }
      let score = end - start;
      if (currencyTerms.has(next)) score += 8;
      if (currencyTerms.has(previous)) score += 8;
      if (connectors.has(next)) score += 6;
      if (actionVerbs.has(next) || modeStopWords.has(next)) score += 3;
      if (particles.has(previous)) score += 2;
      candidates.push({ value, start, end, text: phrase.join(' '), score });
    }
  }
  candidates.sort((a, b) => b.score - a.score || b.text.length - a.text.length || a.start - b.start);
  const best = candidates[0] ?? null;
  return { amount: best?.value ?? null, amountText: best?.text ?? '', amountSpan: best ? { start: tokens[best.start].start, end: tokens[best.end].end } : null, quantity };
}

function cleanItemCandidate(parts) {
  return parts.filter((part) => {
    const value = normalize(part);
    return value && !isNumberToken(value) && !quantityUnits.has(value) && !currencyTerms.has(value) && !modeStopWords.has(value) && !honorifics.has(value) && !particles.has(value) && !actionVerbs.has(value);
  }).join(' ').replace(/\s+/gu, ' ').trim();
}

function findItem(text, tokens, customer, amountSpan, inventory) {
  const whole = ` ${normalize(text)} `;
  const exactItem = inventory.flatMap((item) => [item.name, ...(item.synonyms ?? [])].filter(Boolean).map((alias) => ({ item, alias: normalize(alias) })))
    .filter(({ alias }) => alias && whole.includes(` ${alias} `)).sort((a, b) => b.alias.length - a.alias.length)[0];
  if (exactItem) return { text: exactItem.alias, name: exactItem.item.name, id: exactItem.item.id ?? null, exact: true };

  const connectorIndex = tokens.findIndex(({ value }, index) => connectors.has(value) && (amountSpan ? tokens[index].start >= amountSpan.end - 1 : true));
  const firstVerb = tokens.findIndex(({ value }) => actionVerbs.has(value));
  let start = connectorIndex >= 0 ? connectorIndex + 1 : -1;
  if (start < 0 && firstVerb >= 0) {
    const particleIndex = tokens.findIndex(({ value }) => particles.has(value));
    start = particleIndex >= 0 ? particleIndex + 1 : 0;
  }
  if (start < 0) return { text: '', name: null, id: null, exact: false };
  const end = firstVerb >= start ? firstVerb : tokens.length;
  const words = tokens.slice(start, end).filter(({ start: tokenStart, end: tokenEnd }) => !amountSpan || tokenEnd <= amountSpan.start || tokenStart >= amountSpan.end).map(({ raw }) => raw);
  const candidate = cleanItemCandidate(words);
  return { text: candidate, name: null, id: null, exact: false };
}

function transactionMode(text) {
  const result = classifyPayment(text);
  if (result.mode === 'partial') return { mode: 'partial', type: 'debit', source: 'payment_words' };
  if (result.mode === 'repay') return { mode: 'credit', type: 'credit', source: 'payment_words' };
  if (result.mode === 'debt') return { mode: 'debit', type: 'debit', source: 'payment_words' };
  if (result.mode === 'paid') return { mode: 'cash_sale', type: 'paid', source: 'payment_words' };
  const values = tokenize(text).map(({ value }) => value);
  if (values.some((value) => ['liya', 'liye', 'li', 'लिया', 'लिए', 'ले', 'নিল', 'வாங்கினார்'].includes(value))) return { mode: 'debit', type: 'debit', source: 'action_verb' };
  if (values.some((value) => ['diya', 'diye', 'দিল', 'கொடுத்தார்', 'দিয়া'].includes(value))) return { mode: 'credit', type: 'credit', source: 'action_verb' };
  return { mode: 'unknown', type: null, source: 'none' };
}

/** Parse a transcript without creating or selecting an unverified customer or item. */
export function parseSentence(transcript, { customers = [], inventory = [] } = {}) {
  const text = String(transcript ?? '').trim();
  const tokens = tokenize(text);
  const customer = customerDetails(text, tokens, customers);
  const parsedAmount = findAmounts(tokens);
  const item = findItem(text, tokens, customer, parsedAmount.amountSpan, inventory);
  const transaction = transactionMode(text);
  const confidence = Math.min(0.99,
    (customer.exact ? 0.3 : customer.matches.length ? 0.1 : 0) +
    (parsedAmount.amount !== null ? 0.3 : 0) +
    (item.text ? 0.2 : 0) +
    (transaction.type ? 0.2 : 0));
  return {
    customer,
    amount: parsedAmount.amount,
    amountText: parsedAmount.amountText,
    quantity: parsedAmount.quantity ? { value: parsedAmount.quantity.value, unit: parsedAmount.quantity.unit, text: parsedAmount.quantity.text } : null,
    item,
    mode: transaction.mode,
    type: transaction.type,
    modeSource: transaction.source,
    confidence,
    transcript: text,
  };
}

export const SentenceParser = Object.freeze({ parse: parseSentence });
if (typeof window !== 'undefined') window.SentenceParser = SentenceParser;
