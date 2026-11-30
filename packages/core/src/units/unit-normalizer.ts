import type { CanonicalUnit, UnitConversion } from '../types/units';

const UNIT_ALIAS_MAP: Record<string, UnitConversion> = {
  kg: { canonicalUnit: 'kg', factor: 1 },
  kilo: { canonicalUnit: 'kg', factor: 1 },
  kil: { canonicalUnit: 'kg', factor: 1 },
  kilogram: { canonicalUnit: 'kg', factor: 1 },
  किलो: { canonicalUnit: 'kg', factor: 1 },
  g: { canonicalUnit: 'g', factor: 1 },
  gm: { canonicalUnit: 'g', factor: 1 },
  gram: { canonicalUnit: 'g', factor: 1 },
  grams: { canonicalUnit: 'g', factor: 1 },
  ग्राम: { canonicalUnit: 'g', factor: 1 },
  paav: { canonicalUnit: 'kg', factor: 0.25 },
  pao: { canonicalUnit: 'kg', factor: 0.25 },
  पाव: { canonicalUnit: 'kg', factor: 0.25 },
  adha_kilo: { canonicalUnit: 'kg', factor: 0.5 },
  dhai_sau_gram: { canonicalUnit: 'kg', factor: 0.25 },
  sher: { canonicalUnit: 'kg', factor: 0.933 },
  सेर: { canonicalUnit: 'kg', factor: 0.933 },
  dhai: { canonicalUnit: 'kg', factor: 2.5 },
  ढाई: { canonicalUnit: 'kg', factor: 2.5 },
  l: { canonicalUnit: 'litre', factor: 1 },
  litre: { canonicalUnit: 'litre', factor: 1 },
  liter: { canonicalUnit: 'litre', factor: 1 },
  लीटर: { canonicalUnit: 'litre', factor: 1 },
  ml: { canonicalUnit: 'ml', factor: 1 },
  millilitre: { canonicalUnit: 'ml', factor: 1 },
  piece: { canonicalUnit: 'piece', factor: 1 },
  pieces: { canonicalUnit: 'piece', factor: 1 },
  pc: { canonicalUnit: 'piece', factor: 1 },
  pcs: { canonicalUnit: 'piece', factor: 1 },
  nag: { canonicalUnit: 'piece', factor: 1 },
  dozen: { canonicalUnit: 'dozen', factor: 1 },
  darjan: { canonicalUnit: 'dozen', factor: 1 },
  packet: { canonicalUnit: 'packet', factor: 1 },
  packets: { canonicalUnit: 'packet', factor: 1 },
  pkt: { canonicalUnit: 'packet', factor: 1 }
};

export interface NormalizedQuantity {
  readonly qty: number;
  readonly unit: CanonicalUnit;
}

export function normalizeQuantity(qty: number, rawUnit?: string | null): NormalizedQuantity {
  if (!Number.isFinite(qty) || qty <= 0) {
    throw new Error(`Quantity must be a positive finite number, received: ${String(qty)}`);
  }
  const key = (rawUnit ?? 'piece').trim().toLowerCase();
  const mapping = UNIT_ALIAS_MAP[key];
  if (!mapping) {
    return { qty, unit: 'piece' };
  }
  return {
    qty: Number((qty * mapping.factor).toFixed(3)),
    unit: mapping.canonicalUnit
  };
}

export function convertCompatibleUnits(
  qty: number,
  from: CanonicalUnit,
  to: CanonicalUnit
): number | null {
  if (from === to) return qty;
  if (from === 'g' && to === 'kg') return Number((qty / 1000).toFixed(4));
  if (from === 'kg' && to === 'g') return Number((qty * 1000).toFixed(2));
  if (from === 'ml' && to === 'litre') return Number((qty / 1000).toFixed(4));
  if (from === 'litre' && to === 'ml') return Number((qty * 1000).toFixed(2));
  if (from === 'dozen' && to === 'piece') return qty * 12;
  if (from === 'piece' && to === 'dozen') return Number((qty / 12).toFixed(4));
  return null;
}
