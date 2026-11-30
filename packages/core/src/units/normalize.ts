import type { CanonicalUnit } from "../types/entities.js";
import { toPaise, type Paise } from "../types/money.js";

export interface NormalizedQuantity {
  readonly qty: number;
  readonly unit: CanonicalUnit;
}

interface UnitAliasMapping {
  readonly targetUnit: CanonicalUnit;
  readonly factor: number;
}

const UNIT_ALIASES: Readonly<Record<string, UnitAliasMapping>> = {
  kg: { targetUnit: "kg", factor: 1 }, kilo: { targetUnit: "kg", factor: 1 },
  kilogram: { targetUnit: "kg", factor: 1 }, kil: { targetUnit: "kg", factor: 1 },
  g: { targetUnit: "g", factor: 1 }, gm: { targetUnit: "g", factor: 1 },
  gram: { targetUnit: "g", factor: 1 }, grams: { targetUnit: "g", factor: 1 },
  paav: { targetUnit: "kg", factor: 0.25 }, pao: { targetUnit: "kg", factor: 0.25 }, pav: { targetUnit: "kg", factor: 0.25 },
  adha: { targetUnit: "kg", factor: 0.5 }, adhakilo: { targetUnit: "kg", factor: 0.5 },
  sher: { targetUnit: "kg", factor: 0.933 }, ser: { targetUnit: "kg", factor: 0.933 },
  dhai: { targetUnit: "kg", factor: 2.5 },
  litre: { targetUnit: "litre", factor: 1 }, liter: { targetUnit: "litre", factor: 1 },
  ltr: { targetUnit: "litre", factor: 1 }, l: { targetUnit: "litre", factor: 1 },
  ml: { targetUnit: "ml", factor: 1 },
  piece: { targetUnit: "piece", factor: 1 }, pcs: { targetUnit: "piece", factor: 1 },
  pc: { targetUnit: "piece", factor: 1 }, nag: { targetUnit: "piece", factor: 1 },
  dozen: { targetUnit: "dozen", factor: 1 }, darjan: { targetUnit: "dozen", factor: 1 },
  packet: { targetUnit: "packet", factor: 1 }, pkt: { targetUnit: "packet", factor: 1 }, pack: { targetUnit: "packet", factor: 1 },
};

export function normalizeUnit(rawQty: number, rawUnit?: string | null): NormalizedQuantity {
  if (!Number.isFinite(rawQty) || rawQty <= 0) {
    throw new RangeError(`Quantity must be a positive finite number, received: ${rawQty}`);
  }
  const cleaned = (rawUnit ?? "piece").trim().toLowerCase().replace(/[\s._-]+/g, "");
  const mapping = UNIT_ALIASES[cleaned];
  if (!mapping) return { qty: rawQty, unit: "piece" };
  return { qty: Number((rawQty * mapping.factor).toFixed(4)), unit: mapping.targetUnit };
}

export function convertToBaseUnit(qty: number, fromUnit: CanonicalUnit, toUnit: CanonicalUnit): number | null {
  if (fromUnit === toUnit) return qty;
  if (fromUnit === "g" && toUnit === "kg") return qty / 1000;
  if (fromUnit === "kg" && toUnit === "g") return qty * 1000;
  if (fromUnit === "ml" && toUnit === "litre") return qty / 1000;
  if (fromUnit === "litre" && toUnit === "ml") return qty * 1000;
  if (fromUnit === "dozen" && toUnit === "piece") return qty * 12;
  if (fromUnit === "piece" && toUnit === "dozen") return qty / 12;
  return null;
}

export function computeLineTotalPaise(qtyInBaseUnit: number, pricePerUnitPaise: Paise): Paise {
  return toPaise(Math.round(qtyInBaseUnit * pricePerUnitPaise));
}
