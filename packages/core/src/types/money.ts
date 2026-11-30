export type Paise = number & { readonly __brand: "Paise" };

export function toPaise(value: number): Paise {
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    throw new RangeError(`Paise must be a finite integer, received: ${value}`);
  }
  return value as Paise;
}

export function rupeesToPaise(rupees: number, paise = 0): Paise {
  return toPaise(Math.trunc(rupees) * 100 + Math.trunc(paise));
}

export function splitPaise(amount: Paise): { readonly rupees: number; readonly paise: number } {
  const sign = amount < 0 ? -1 : 1;
  const abs = Math.abs(amount);
  return { rupees: sign * Math.floor(abs / 100), paise: abs % 100 };
}
