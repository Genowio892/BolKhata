import { classifyPayment } from './payment-words.mjs';

import { parseSentence } from './services/sentence-parser.mjs?v=voice-integration-v1';
import { resolveProduct } from './services/product-resolver.mjs?v=voice-integration-v1';

const norm = (value) => String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim();
const numberWords = { one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,do:2,teen:3,chaar:4,paanch:5,panch:5,chhe:6,saat:7,aath:8,nau:9,das:10,dhai:2.5,aadha:0.5,half:0.5,ek:1 };
function numeric(value) { const match = String(value).match(/\d+(?:\.\d+)?/); if (match) return Number(match[0]); const tokens = norm(value).split(' '); return tokens.map((token) => numberWords[token]).find((n) => n != null) ?? null; }
function convertUnit(text) {
  const dozen = norm(text).match(/(\d+(?:\.\d+)?|\w+)\s*dozen\b/);
  if (dozen) { const amount = numeric(dozen[1]); if (amount != null) return { quantity: Math.round(amount * 12 * 1000) / 1000, unit: 'piece' }; }
  const match = norm(text).match(/(\d+(?:\.\d+)?|\w+)\s*(kilo(?:gram)?s?|kg|gram(?:s)?|g|lit(?:re|er)s?|ml)\b/);
  if (!match) return null;
  const amount = numeric(match[1]); if (amount == null) return null;
  const unit = match[2]; const factor = /^(g|gram)/.test(unit) ? 0.001 : /^(ml)$/.test(unit) ? 0.001 : 1;
  return { quantity: Math.round(amount * factor * 1000) / 1000, unit: /^(lit|ml)/.test(unit) ? 'litre' : 'kg' };
}
function matchItem(text, inventory = [], lexicon = {}) {
  const source = norm(text);
  const keyFor = { biscuits: 'biscuit', wheat: 'wheat', rice: 'rice', atta: 'atta', 'toor dal': 'dal', 'moong dal': 'dal', 'mustard oil': 'oil', 'sunflower oil': 'oil' };
  const candidates = inventory.flatMap((item) => [item.name, ...(item.synonyms || []), ...(lexicon[keyFor[norm(item.name)] || norm(item.name)] || [])].filter(Boolean).map((alias) => ({ item, alias: norm(alias) })));
  candidates.sort((a,b) => b.alias.length - a.alias.length);
  return candidates.find(({alias}) => (` ${source} `).includes(` ${alias} `))?.item || null;
}
function parseVoiceSaleBase(transcript, customers = [], inventory = [], lexicon = {}) {
  const text = String(transcript ?? '').trim(); const lower = norm(text); const item = matchItem(text, inventory, lexicon);
  const payment = classifyPayment(text);
  const tookVerb = /\b(?:liya|liye|li|liyaa|took|bought)\b|\u0932\u093f\u092f\u093e|\u0932\u093f\u092f\u0947/iu.test(text);
  const gaveVerb = /\b(?:diya|diye|de diya|de diye|diyaa|gave|paid back)\b|\u0926\u093f\u092f\u093e|\u0926\u093f\u092f\u0947/iu.test(text);
  const known = customers.slice().sort((a,b) => b.name.length - a.name.length).find((customer) => lower.includes(norm(customer.name)));
  let name = known?.name;
  if (!name) {
    let prefix = text.split(/\d/)[0];
    if (item) [item.name, ...(item.synonyms || [])].forEach((alias) => { prefix = prefix.replace(new RegExp(String(alias).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'igu'), ' '); });
    prefix = prefix.replace(/\b(?:ne|ka|ki|ke|ko|se|aur|liya|liye|li|diya|diye|gave|paid|cash|udhaar|udhar|baaki|rupees?|rs|do|ek|teen|chaar|paanch|panch|chhe|saat|aath|nau|das|kilo|kg|gram|g)\b/giu, ' ');
    name = prefix.trim().split(/\s+/).slice(0,3).join(' ');
  }
  const amountMatch = text.match(/(?:\u20b9|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(?:ka\b|rupees?\b)/i) || text.match(/(?:\u20b9|rs\.?\s*)(\d+(?:\.\d+)?)/i);
  let amount = amountMatch ? Number(amountMatch[1]) : null;
  if (amount == null && !item && /\b(?:diye|diya|liya|liye|gave|paid)\b/i.test(text)) { const repaymentAmount = text.match(/\b(\d+(?:\.\d+)?)\b/); if (repaymentAmount) amount = Number(repaymentAmount[1]); }
  const weight = convertUnit(text);
  const rateRows = typeof window === 'undefined' ? {} : (window.stockRates?.items || {});
  const defaultName = Object.keys(rateRows).find((key) => norm(key) === norm(item?.name));
  const rate = Number(item?.pricePerUnit ?? rateRows[defaultName]?.price ?? 0);
  const isRepayment = !item && (payment.mode === 'repay' || gaveVerb);
  let saleQuantity = weight?.quantity ?? null;
  let saleAmount = amount;
  if (item && saleQuantity != null && item.unit === 'packet' && weight?.unit === 'piece') saleQuantity = weight.quantity;
  if (item && saleQuantity == null && /packet|piece/.test(item.unit || '') && amount == null) {
    const words = lower.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|do|ek|teen|chaar|paanch|panch|chhe|saat|aath|nau|das)\b/);
    const count = words ? numberWords[words[1]] : null;
    if (count != null) saleQuantity = count;
  }
  if (item && saleQuantity == null && amount == null) {
    const count = lower.match(/\b(\d+(?:\.\d+)?)\b/);
    if (count) saleQuantity = Number(count[1]);
  }
  if (item && saleQuantity == null && amount != null && rate > 0 && ['kg','litre','piece','packet'].includes(item.unit || 'kg')) saleQuantity = Math.round((amount / rate) * 1000) / 1000;
  if (item && saleAmount == null && saleQuantity != null && rate > 0) saleAmount = Math.round(saleQuantity * rate * 100) / 100;
  const partialPaidMatch = text.match(/\b(\d+(?:\.\d+)?)\s*(?:rupees?|rs\.?\s*)?(?:diye|diya|paid|cash)\b/i);
  const partialPaid = partialPaidMatch ? Number(partialPaidMatch[1]) : 0;
  const partial = payment.mode === 'partial' || (Boolean(item) && partialPaid > 0 && /\b(?:baaki|udhaar|udhar|credit)\b/i.test(text));
  const entryType = isRepayment || payment.mode === 'repay' ? 'credit' : partial || payment.mode === 'debt' ? 'debit' : payment.mode === 'paid' ? 'paid' : tookVerb ? 'debit' : gaveVerb ? 'credit' : 'choice';
  const confidence = Math.min(0.99, 0.35 + (known ? 0.3 : name ? 0.12 : 0) + (item ? 0.2 : 0) + (saleQuantity != null ? 0.08 : 0) + (saleAmount != null ? 0.06 : 0) + (payment.mode !== 'unknown' ? 0.08 : 0));
  return { confidence, debtAmount: Math.max(0, Number(saleAmount ?? amount ?? 0) - partialPaid), name: name || known?.name || '', service: item?.name || '', itemName: item?.name || '', itemId: item?.id || '', unit: item?.unit || (item ? 'kg' : ''), quantity: saleQuantity, amount: saleAmount ?? amount ?? 0, paymentMode: entryType, type: entryType === 'credit' ? 'credit' : entryType === 'paid' ? 'paid' : 'debit', partialPaid, repayment: isRepayment, available: Number(item?.quantity ?? 0), pricePerUnit: rate, transcript: text, intent: item ? 'sale' : isRepayment ? 'repayment' : 'ledger' };
}

export function parseVoiceSale(transcript, customers = [], inventory = [], lexicon = {}) {
  const base = parseVoiceSaleBase(transcript, customers, inventory, lexicon);
  const sentence = parseSentence(transcript, { customers, inventory });
  const countItem = inventory.find((candidate) => candidate.id === sentence.item.id);
  const countUnit = /^(?:packet|packets|piece|pieces)$/i.test(countItem?.unit || '');
  const countAsQuantity = countUnit && sentence.quantity === null && sentence.amount !== null && base.quantity !== null && !/(?:\bka\b|\bki\b|\bke\b|\brupees?\b|\brs\.?\b|₹)/iu.test(transcript);
  const quantityInput = sentence.quantity ?? (countAsQuantity ? { value: base.quantity, unit: countItem.unit } : null);
  const product = resolveProduct({ item: sentence.item.text, amount: countAsQuantity ? null : sentence.amount, quantity: quantityInput }, { inventory, lexicon });
  const packetDozen = product.unitMismatch && countUnit && sentence.quantity?.unit === 'dozen';
  const amount = packetDozen ? base.amount : product.amount ?? (product.unitMismatch ? null : sentence.amount ?? base.amount);
  const type = sentence.type ?? (base.paymentMode === 'choice' ? null : base.type);
  const item = product.item;
  const quantity = packetDozen ? base.quantity : product.unitMismatch ? null : product.quantity ?? base.quantity;
  return {
    ...base,
    debtAmount: Math.max(0, Number(amount ?? 0) - (Number(base.partialPaid) || 0)),
    name: sentence.customer.name ?? (sentence.customer.text || base.name),
    customerExact: sentence.customer.exact,
    customerNameSuggestion: sentence.customer.text,
    customerId: sentence.customer.id,
    customerMatches: sentence.customer.matches,
    service: item?.name ?? '',
    itemName: item?.name ?? '',
    itemNameSuggestion: sentence.item.text,
    itemId: item?.id ?? '',
    itemMatches: product.itemMatches,
    needsItemReview: product.needsReview,
    addAsNewItem: product.addAsNewItem,
    quantity,
    unit: product.unit || base.unit,
    amount: amount ?? 0,
    pricePerUnit: product.pricePerUnit ?? base.pricePerUnit,
    paymentMode: type === 'paid' ? 'paid' : type ?? 'choice',
    type: type ?? 'debit',
    repayment: type === 'credit' && !item,
    intent: item ? 'sale' : type === 'credit' ? 'repayment' : 'ledger',
    confidence: sentence.confidence,
    requiresExtraConfirmation: product.requiresExtraConfirmation || (amount !== null && amount > 50_000),
    transcript: String(transcript ?? '').trim(),
  };
}

if (typeof window !== 'undefined') window.parseStructuredVoice = (text) => parseVoiceSale(text, window.getBolkhataState?.()?.data?.customers || [], window.getBolkhataState?.()?.data?.inventory || [], window.loanwordLexicon || {});
export { convertUnit };
