import { fuzzyMatchByName } from '../matching/phonetic-matcher';
import type { CustomerRepository, InventoryRepository } from '../repositories/interfaces';
import type { Customer, InventoryItem } from '../types/domain';
import type { VoiceIntentResult } from '../schemas/voice-intent';

export type CustomerResolution =
  | { readonly status: 'none' }
  | { readonly status: 'matched'; readonly customer: Customer }
  | { readonly status: 'ambiguous'; readonly candidates: readonly Customer[] }
  | { readonly status: 'new'; readonly spokenName: string };

export interface ItemResolution {
  readonly spokenName: string;
  readonly matchedItem: InventoryItem | null;
  readonly ambiguousCandidates: readonly InventoryItem[];
}

export interface ResolvedEntitiesResult {
  readonly customer: CustomerResolution;
  readonly items: readonly ItemResolution[];
}

export async function resolveVoiceEntities(
  parsed: VoiceIntentResult,
  customersRepo: CustomerRepository,
  inventoryRepo: InventoryRepository
): Promise<ResolvedEntitiesResult> {
  let customerRes: CustomerResolution = { status: 'none' };
  const spokenCustomer = parsed.entities.customer_name?.trim();

  if (spokenCustomer) {
    const allCustomers = await customersRepo.listAll();
    const matches = fuzzyMatchByName(spokenCustomer, allCustomers);

    if (matches.length === 0) {
      customerRes = { status: 'new', spokenName: spokenCustomer };
    } else if (
      matches.length > 1 &&
      matches[0]!.score < 1 &&
      matches[0]!.score - matches[1]!.score < 0.1
    ) {
      customerRes = {
        status: 'ambiguous',
        candidates: matches.slice(0, 4).map((m) => m.item)
      };
    } else {
      customerRes = { status: 'matched', customer: matches[0]!.item };
    }
  }

  const allItems = await inventoryRepo.listAll();
  const itemResolutions: ItemResolution[] = parsed.entities.items.map((item) => {
    const matches = fuzzyMatchByName(item.name, allItems);
    if (matches.length === 0) {
      return { spokenName: item.name, matchedItem: null, ambiguousCandidates: [] };
    }
    if (
      matches.length > 1 &&
      matches[0]!.score < 1 &&
      matches[0]!.score - matches[1]!.score < 0.1
    ) {
      return {
        spokenName: item.name,
        matchedItem: null,
        ambiguousCandidates: matches.slice(0, 4).map((m) => m.item)
      };
    }
    return {
      spokenName: item.name,
      matchedItem: matches[0]!.item,
      ambiguousCandidates: []
    };
  });

  return { customer: customerRes, items: itemResolutions };
}
