import { describe, expect, it } from 'vitest';
import { convertCompatibleUnits, normalizeQuantity } from '../src/units/unit-normalizer';
import { fuzzyMatchByName } from '../src/matching/phonetic-matcher';
import { toPaise } from '../src/types/money';
import type { Customer } from '../src/types/domain';

describe('unit-normalizer', () => {
  it('normalizes local Indian weights like paav, sher, and dhai to kg', () => {
    expect(normalizeQuantity(1, 'paav')).toEqual({ qty: 0.25, unit: 'kg' });
    expect(normalizeQuantity(2, 'kil')).toEqual({ qty: 2, unit: 'kg' });
    expect(normalizeQuantity(1, 'dhai')).toEqual({ qty: 2.5, unit: 'kg' });
    expect(normalizeQuantity(1, 'sher')).toEqual({ qty: 0.933, unit: 'kg' });
  });

  it('converts compatible units accurately', () => {
    expect(convertCompatibleUnits(500, 'g', 'kg')).toBe(0.5);
    expect(convertCompatibleUnits(2, 'dozen', 'piece')).toBe(24);
    expect(convertCompatibleUnits(1, 'kg', 'litre')).toBeNull();
  });
});

describe('phonetic-matcher', () => {
  const customers: Customer[] = [
    { id: 'c1', name: 'Ramesh', aliases: ['Rameshbhai'], whatsappConsent: true, balancePaise: toPaise(0), updatedAtIso: '2026-11-27T10:00:00Z' },
    { id: 'c2', name: 'Suresh', aliases: [], whatsappConsent: false, balancePaise: toPaise(0), updatedAtIso: '2026-11-27T10:00:00Z' }
  ];

  it('matches Devanagari and Tamil script names to Latin customer records', () => {
    expect(fuzzyMatchByName('रमेश', customers)[0]?.item.id).toBe('c1');
    expect(fuzzyMatchByName('ரமேஷ்', customers)[0]?.item.id).toBe('c1');
  });

  it('matches honorific variants like Rameshji', () => {
    expect(fuzzyMatchByName('Rameshji', customers)[0]?.item.id).toBe('c1');
  });
});
