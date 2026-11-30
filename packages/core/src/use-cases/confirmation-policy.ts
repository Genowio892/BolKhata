import {
  CONFIDENCE_AUTO_COMMIT_THRESHOLD,
  HIGH_AMOUNT_CONFIRMATION_PAISE
} from '../config/constants';
import type { VoiceIntentResult } from '../schemas/voice-intent';
import type { ResolvedEntitiesResult } from './resolve-entities';

export type ConfirmationReason =
  | 'LOW_CONFIDENCE'
  | 'NEW_CUSTOMER'
  | 'AMBIGUOUS_CUSTOMER'
  | 'UNKNOWN_ITEM'
  | 'HIGH_AMOUNT'
  | 'MISSING_AMOUNT';

export interface ConfirmationAssessment {
  readonly requiresConfirmation: boolean;
  readonly reasons: readonly ConfirmationReason[];
}

const MUTATING_INTENTS = new Set([
  'ADD_CREDIT_SALE',
  'ADD_CASH_SALE',
  'RECORD_PAYMENT_RECEIVED',
  'ADD_RESTOCK',
  'SET_ITEM_PRICE'
]);

export function assessConfirmationNeed(
  parsed: VoiceIntentResult,
  resolved: ResolvedEntitiesResult,
  computedAmountPaise: number
): ConfirmationAssessment {
  if (!MUTATING_INTENTS.has(parsed.intent)) {
    return { requiresConfirmation: false, reasons: [] };
  }

  const reasons: ConfirmationReason[] = [];
  if (parsed.confidence < CONFIDENCE_AUTO_COMMIT_THRESHOLD) reasons.push('LOW_CONFIDENCE');
  if (resolved.customer.status === 'new') reasons.push('NEW_CUSTOMER');
  if (resolved.customer.status === 'ambiguous') reasons.push('AMBIGUOUS_CUSTOMER');
  if (resolved.items.some((i) => i.matchedItem === null)) reasons.push('UNKNOWN_ITEM');
  if (computedAmountPaise >= HIGH_AMOUNT_CONFIRMATION_PAISE) reasons.push('HIGH_AMOUNT');
  if (
    (parsed.intent === 'ADD_CREDIT_SALE' ||
      parsed.intent === 'ADD_CASH_SALE' ||
      parsed.intent === 'RECORD_PAYMENT_RECEIVED') &&
    computedAmountPaise <= 0
  ) {
    reasons.push('MISSING_AMOUNT');
  }

  return { requiresConfirmation: reasons.length > 0, reasons };
}
