import lexiconData from '../lexicon.json' with { type: 'json' };
import rateData from '../stock-rates.json' with { type: 'json' };

const MAX_VALUE = 1_000_000_000;
const UNIT_FACTORS = Object.freeze({
  kg: { base: 'kg', factor: 1 }, kilo: { base: 'kg', factor: 1 },
  g: { base: 'kg', factor: 0.001 }, gram: { base: 'kg', factor: 0.001 }, grams: { base: 'kg', factor: 0.001 },
  litre: { base: 'litre', factor: 1 }, liter: { base: 'litre', factor: 1 }, l: { base: 'litre', factor: 1 },
  ml: { base: 'litre', factor: 0.001 }, piece: { base: 'piece', factor: 1 }, pieces: { base: 'piece', factor: 1 },
  packet: { base: 'packet', factor: 1 }, packets: { base: 'packet', factor: 1 }, dozen: { base: 'piece', factor: 12 },
});

function normalize(value) {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/gu, ' ').trim();
}

function round(value, places) {
  const scale = 10 ** places;
  return Math.round((value + Number.EPSILON) * scale) / scale;
}

function validValue(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= MAX_VALUE ? parsed : null;
}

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

function itemAliases(item, lexicon) {
  const key = normalize(item.name);
  const legacyKeys = { biscuits: 'biscuit', wheat: 'wheat', rice: 'rice', atta: 'atta', 'toor dal': 'dal', 'moong dal': 'dal', 'mustard oil': 'oil', 'sunflower oil': 'oil' };
  const lexiconKey = legacyKeys[key] ?? key;
  return [...new Set([item.name, ...(item.synonyms ?? []), ...(lexicon[key] ?? []), ...(lexicon[lexiconKey] ?? [])].map(normalize).filter(Boolean))];
}

function findItem(query, inventory, lexicon) {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return { item: null, matches: [] };
  const candidates = inventory.filter((entry) => entry?.name).flatMap((item) => itemAliases(item, lexicon).map((alias) => ({ item, alias })));
  const exact = candidates.filter(({ alias }) => ` ${normalizedQuery} `.includes(` ${alias} `)).sort((a, b) => b.alias.length - a.alias.length)[0];
  if (exact) return { item: exact.item, matches: [{ id: exact.item.id ?? null, name: exact.item.name, score: 1, exact: true }] };

  const matches = candidates.map(({ item, alias }) => {
    const score = 1 - editDistance(normalizedQuery, alias) / Math.max([...normalizedQuery].length, [...alias].length, 1);
    return { id: item.id ?? null, name: item.name, score: round(Math.max(0, score), 3), exact: false };
  }).filter((match) => match.score >= 0.4).sort((a, b) => b.score - a.score).filter((match, index, all) => all.findIndex((candidate) => candidate.id === match.id) === index).slice(0, 3);
  return { item: null, matches };
}

function getRate(item, rates) {
  const configured = item.pricePerUnit;
  if (configured !== null && configured !== undefined) return validValue(configured);
  const rate = Object.entries(rates.items ?? {}).find(([name]) => normalize(name) === normalize(item.name))?.[1];
  return validValue(rate?.price);
}

function convertQuantity(quantity, itemUnit) {
  if (!quantity || typeof quantity !== 'object') return { quantity: null, unitMismatch: false };
  const raw = validValue(quantity.value);
  const from = UNIT_FACTORS[normalize(quantity.unit)];
  const target = UNIT_FACTORS[normalize(itemUnit)];
  if (raw === null || !from || !target || from.base !== target.base) return { quantity: null, unitMismatch: true };
  return { quantity: round(raw * from.factor / target.factor, 3), unitMismatch: false };
}

/** Resolve an item only on an exact alias; fuzzy results remain suggestions for owner review. */
export function resolveProduct(entry = {}, { inventory = [], lexicon = lexiconData, rates = rateData } = {}) {
  const itemPhrase = typeof entry.item === 'string' ? entry.item : entry.item?.text ?? entry.item?.name ?? '';
  const resolved = findItem(itemPhrase, inventory, lexicon);
  const item = resolved.item;
  const explicitAmount = validValue(entry.amount);
  let amount = explicitAmount;
  let quantity = null;
  let pricePerUnit = null;
  let unit = item?.unit ?? '';
  let calculation = explicitAmount === null ? 'none' : 'spoken_amount';
  let unitMismatch = false;

  if (item) {
    pricePerUnit = getRate(item, rates);
    const converted = convertQuantity(entry.quantity, unit);
    quantity = converted.quantity;
    unitMismatch = converted.unitMismatch;
    if (quantity !== null) {
      unit = item.unit || normalize(entry.quantity.unit);
      if (explicitAmount === null && pricePerUnit !== null) {
        amount = round(quantity * pricePerUnit, 2);
        calculation = 'quantity_times_rate';
      }
    } else if (explicitAmount !== null && pricePerUnit > 0) {
      quantity = round(explicitAmount / pricePerUnit, 3);
      unit = item.unit || '';
      calculation = 'amount_divided_by_rate';
    }
  }

  if (explicitAmount === null && entry.amount !== null && entry.amount !== undefined) amount = null;
  if (explicitAmount === null && (!item || !entry.quantity) && calculation !== 'quantity_times_rate') amount = null;
  const itemText = normalize(itemPhrase);
  const exactMatch = Boolean(item);
  return {
    item,
    itemText,
    itemMatches: resolved.matches,
    addAsNewItem: Boolean(itemText && !exactMatch),
    needsReview: Boolean(itemText && !exactMatch),
    amount,
    quantity,
    unit,
    pricePerUnit,
    calculation,
    unitMismatch,
    requiresExtraConfirmation: amount !== null && amount > 50_000,
  };
}

export const ProductResolver = Object.freeze({ resolve: resolveProduct });
if (typeof window !== 'undefined') window.ProductResolver = ProductResolver;
