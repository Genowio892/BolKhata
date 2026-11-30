import { describe, expect, it, vi } from 'vitest';
import {
  OfflineNumberSpeaker, parseSpokenConfirmation, ReplyComposer, toPaise, VoicePipelineOrchestrator,
  type HapticsAdapter, type SpeechInputAdapter, type SpeechOutputAdapter, type VoiceParserClient
} from '../src/index';
import { createInMemoryRepos } from './in-memory-repos';

describe('voice pipeline, OfflineNumberSpeaker & spoken confirmation', () => {
  it('formats money offline without crashing', async () => {
    const speaker = new OfflineNumberSpeaker();
    expect(await speaker.formatAmountWords(15000, 'bhojpuri')).toBe('डेढ़ सौ रुपये');
    expect(await speaker.formatAmountWords(25050, 'en')).toContain('two hundred fifty rupees');
  });

  it('recognizes spoken yes/no across Indian languages', () => {
    expect(parseSpokenConfirmation('हाँ सही है')).toBe('yes');
    expect(parseSpokenConfirmation('ஆம் சரி')).toBe('yes');
    expect(parseSpokenConfirmation('नाही')).toBe('no');
  });

  it('auto-commits high-confidence known customer & item and speaks reply', async () => {
    const repos = createInMemoryRepos(
      [{ id: 'c1', name: 'Ramesh', aliases: [], whatsappConsent: true, balancePaise: toPaise(0), updatedAtIso: '2026-11-27T08:00:00Z' }],
      [{ id: 'i1', name: 'Chawal', aliases: [], unit: 'kg', stockQty: 10, lowStockThreshold: 2, defaultPricePaise: toPaise(6000), updatedAtIso: '2026-11-27T08:00:00Z' }]
    );

    const speakSpy = vi.fn(async () => {});
    const speechIn: SpeechInputAdapter = {
      mode: 'audio_clip',
      isSupported: async () => true,
      requestPermission: async () => true,
      startListening: async () => {},
      stopListening: async () => ({ transcript: 'Ramesh wa 2 kil wa Chawal Lai Gawa', durationMs: 1200 }),
      cancel: async () => {}
    };
    const speechOut: SpeechOutputAdapter = { speak: speakSpy, stop: async () => {} };
    const haptics: HapticsAdapter = { impact: async () => {}, notify: async () => {} };
    const parser: VoiceParserClient = {
      parseTranscript: async (transcript) => ({
        intent: 'ADD_CREDIT_SALE',
        confidence: 0.95,
        detected_language: 'bhojpuri',
        transcript,
        entities: { customer_name: 'Ramesh', items: [{ name: 'Chawal', qty: 2, unit: 'kil' }] }
      }),
      parseAudio: async () => { throw new Error('unused'); }
    };

    const pipeline = new VoicePipelineOrchestrator({
      speechIn, speechOut, haptics, parser, repos,
      replyComposer: new ReplyComposer(new OfflineNumberSpeaker())
    });

    const outcome = await pipeline.processUtterance('bhojpuri', '2026-11-27');
    expect(outcome.status).toBe('committed');
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect((await repos.customers.getById('c1'))?.balancePaise).toBe(12000);
  });
});
