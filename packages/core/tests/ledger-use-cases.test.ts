import { describe, expect, it } from 'vitest';
import {
  assessConfirmationNeed, commitTransaction, getDailySummary, getLowStockItems,
  getTotalPendingCredit, resolveVoiceEntities, toPaise, undoLastTransaction, VoiceIntentResultSchema
} from '../src/index';
import { createInMemoryRepos } from './in-memory-repos';

describe('ledger & inventory use-cases', () => {
  it('commits Bhojpuri credit sale, deducts stock, and supports 30s undo', async () => {
    const repos = createInMemoryRepos(
      [{ id: 'cust-1', name: 'Ramesh', aliases: [], whatsappConsent: true, balancePaise: toPaise(5000), updatedAtIso: '2026-11-27T08:00:00Z' }],
      [{ id: 'item-1', name: 'Chawal', aliases: ['Rice'], unit: 'kg', stockQty: 20, lowStockThreshold: 5, defaultPricePaise: toPaise(6000), updatedAtIso: '2026-11-27T08:00:00Z' }]
    );

    const parsed = VoiceIntentResultSchema.parse({
      intent: 'ADD_CREDIT_SALE',
      confidence: 0.94,
      detected_language: 'bhojpuri',
      transcript: 'Ramesh wa 2 kil wa Chawal Lai Gawa',
      entities: { customer_name: 'Ramesh', items: [{ name: 'Chawal', qty: 2, unit: 'kil' }] }
    });

    const resolved = await resolveVoiceEntities(parsed, repos.customers, repos.inventory);
    expect(assessConfirmationNeed(parsed, resolved, 12000).requiresConfirmation).toBe(false);

    const committed = await commitTransaction(parsed, resolved, repos, { nowIso: '2026-11-27T10:00:00.000Z', idFactory: () => 'tx-1' });
    expect(committed.ledgerEntry.amountPaise).toBe(12000);
    expect(committed.updatedCustomer?.balancePaise).toBe(17000);
    expect(committed.updatedItems[0]?.stockQty).toBe(18);

    const undo = await undoLastTransaction(repos, Date.parse('2026-11-27T10:00:15.000Z'), () => 'tx-undo-1');
    expect(undo.success).toBe(true);
    expect((await repos.customers.getById('cust-1'))?.balancePaise).toBe(5000);
    expect((await repos.inventory.getById('item-1'))?.stockQty).toBe(20);
  });

  it('blocks undo after 30s window expires and flags low-confidence/new-customer confirmation', async () => {
    const repos = createInMemoryRepos([], [
      { id: 'item-2', name: 'Cheeni', aliases: ['Sugar'], unit: 'kg', stockQty: 3, lowStockThreshold: 5, defaultPricePaise: toPaise(4500), updatedAtIso: '2026-11-27T08:00:00Z' }
    ]);

    const parsed = VoiceIntentResultSchema.parse({
      intent: 'ADD_CREDIT_SALE',
      confidence: 0.72,
      detected_language: 'hi',
      transcript: 'Mahesh ko 1 kilo cheeni',
      entities: { customer_name: 'Mahesh', items: [{ name: 'Cheeni', qty: 1, unit: 'kilo' }] }
    });

    const resolved = await resolveVoiceEntities(parsed, repos.customers, repos.inventory);
    const assessment = assessConfirmationNeed(parsed, resolved, 4500);
    expect(assessment.requiresConfirmation).toBe(true);
    expect(assessment.reasons).toContain('LOW_CONFIDENCE');
    expect(assessment.reasons).toContain('NEW_CUSTOMER');

    await commitTransaction(parsed, resolved, repos, { nowIso: '2026-11-27T10:00:00.000Z', idFactory: () => 'tx-2' });
    expect((await undoLastTransaction(repos, Date.parse('2026-11-27T10:00:45.000Z'))).reason).toBe('WINDOW_EXPIRED');
    expect((await getLowStockItems(repos)).map((i) => i.name)).toEqual(['Cheeni']);
    expect((await getTotalPendingCredit(repos)).totalPendingPaise).toBe(4500);
    expect((await getDailySummary(repos, '2026-11-27')).creditSalesPaise).toBe(4500);
  });
});
