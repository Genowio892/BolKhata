export type CanonicalUnit = 'kg' | 'g' | 'litre' | 'ml' | 'piece' | 'dozen' | 'packet';
export type LocalUnitAlias = 'paav' | 'pao' | 'adha_kilo' | 'dhai_sau_gram' | 'sher' | 'dhai';

export interface UnitConversion {
  readonly canonicalUnit: CanonicalUnit;
  readonly factor: number;
}
