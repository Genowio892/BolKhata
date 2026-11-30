import type {
  HapticsAdapter,
  SpeechInputAdapter,
  SpeechOutputAdapter,
  VoiceParserClient
} from '../adapters/interfaces';
import type { BolKhataRepositories } from '../repositories/interfaces';
import type { VoiceIntentResult } from '../schemas/voice-intent';
import { assessConfirmationNeed, type ConfirmationAssessment } from '../use-cases/confirmation-policy';
import { commitTransaction, type CommitResult } from '../use-cases/commit-transaction';
import { getDailySummary, getLowStockItems, getTotalPendingCredit } from '../use-cases/query-ledger';
import { resolveVoiceEntities, type ResolvedEntitiesResult } from '../use-cases/resolve-entities';
import { undoLastTransaction } from '../use-cases/undo-transaction';
import { getLanguageOrDefault } from '@bolkhata/i18n';
import type { ReplyComposer } from './reply-composer';

export type PipelineOutcome =
  | {
      readonly status: 'needs_confirmation';
      readonly parsed: VoiceIntentResult;
      readonly resolved: ResolvedEntitiesResult;
      readonly assessment: ConfirmationAssessment;
      readonly computedAmountPaise: number;
      readonly promptText: string;
    }
  | { readonly status: 'needs_clarification'; readonly parsed: VoiceIntentResult; readonly question: string }
  | { readonly status: 'committed'; readonly commitResult: CommitResult; readonly replyText: string }
  | { readonly status: 'query_answered'; readonly parsed: VoiceIntentResult; readonly replyText: string; readonly data: unknown }
  | { readonly status: 'undone'; readonly success: boolean; readonly replyText: string };

export interface PipelineDeps {
  readonly speechIn: SpeechInputAdapter;
  readonly speechOut: SpeechOutputAdapter;
  readonly haptics: HapticsAdapter;
  readonly parser: VoiceParserClient;
  readonly repos: BolKhataRepositories;
  readonly replyComposer: ReplyComposer;
}

export class VoicePipelineOrchestrator {
  constructor(private readonly deps: PipelineDeps) {}

  async processUtterance(langId: string, todayIsoPrefix: string): Promise<PipelineOutcome> {
    const lang = getLanguageOrDefault(langId);
    const capture = await this.deps.speechIn.stopListening();
    await this.deps.haptics.impact('medium');

    const parsed = capture.transcript
      ? await this.deps.parser.parseTranscript(capture.transcript, langId)
      : capture.audioBlob
        ? await this.deps.parser.parseAudio(capture.audioBlob, capture.mimeType ?? 'audio/webm', langId)
        : null;

    if (!parsed || parsed.intent === 'UNKNOWN') {
      const question =
        parsed?.clarifying_question ??
        (lang.id === 'en' ? 'Sorry, I did not catch that. Please say it again.' : 'समझ नहीं आया, कृपया फिर से बोलिए।');
      await this.deps.speechOut.speak(question, lang.bcp47_locale);
      return {
        status: 'needs_clarification',
        parsed: parsed ?? {
          intent: 'UNKNOWN',
          confidence: 0,
          detected_language: langId,
          transcript: '',
          entities: { items: [] },
          clarifying_question: question
        },
        question
      };
    }

    if (parsed.intent === 'UNDO_LAST') {
      const undo = await undoLastTransaction(this.deps.repos);
      const replyText = this.deps.replyComposer.composeUndoReply(undo.success, langId);
      await this.deps.haptics.notify(undo.success ? 'success' : 'warning');
      await this.deps.speechOut.speak(replyText, lang.bcp47_locale);
      return { status: 'undone', success: undo.success, replyText };
    }

    if (parsed.intent === 'QUERY_DAILY_SUMMARY') {
      const summary = await getDailySummary(this.deps.repos, todayIsoPrefix);
      const replyText = await this.deps.replyComposer.composeDailySummaryReply(summary, langId);
      await this.deps.speechOut.speak(replyText, lang.bcp47_locale);
      return { status: 'query_answered', parsed, replyText, data: summary };
    }

    if (parsed.intent === 'QUERY_LOW_STOCK') {
      const items = await getLowStockItems(this.deps.repos);
      const replyText = items.length === 0 ? 'सभी सामान पर्याप्त मात्रा में हैं।' : `${items.map((i) => i.name).join(', ')} का स्टॉक कम है।`;
      await this.deps.speechOut.speak(replyText, lang.bcp47_locale);
      return { status: 'query_answered', parsed, replyText, data: items };
    }

    if (parsed.intent === 'QUERY_PENDING_CREDIT') {
      const credit = await getTotalPendingCredit(this.deps.repos);
      const replyText = `कुल उधार ${Math.round(credit.totalPendingPaise / 100)} रुपये बाकी है।`;
      await this.deps.speechOut.speak(replyText, lang.bcp47_locale);
      return { status: 'query_answered', parsed, replyText, data: credit };
    }

    const resolved = await resolveVoiceEntities(parsed, this.deps.repos.customers, this.deps.repos.inventory);
    const itemsAmount = parsed.entities.items.reduce((acc, item, idx) => {
      const unitPrice = item.price_paise ?? resolved.items[idx]?.matchedItem?.defaultPricePaise ?? 0;
      return acc + Math.round(unitPrice * (item.qty ?? 1));
    }, 0);
    const computedAmountPaise = parsed.entities.amount_paise ?? itemsAmount;
    const assessment = assessConfirmationNeed(parsed, resolved, computedAmountPaise);

    if (assessment.requiresConfirmation) {
      const itemSummary = parsed.entities.items.map((i) => `${i.qty ?? 1} ${i.unit ?? ''} ${i.name}`.trim()).join(', ');
      const promptText = await this.deps.replyComposer.composeConfirmationPrompt(
        parsed.entities.customer_name ?? undefined,
        itemSummary || 'लेन-देन',
        computedAmountPaise,
        langId
      );
      await this.deps.haptics.notify('warning');
      await this.deps.speechOut.speak(promptText, lang.bcp47_locale);
      return { status: 'needs_confirmation', parsed, resolved, assessment, computedAmountPaise, promptText };
    }

    const commitResult = await commitTransaction(parsed, resolved, this.deps.repos);
    const replyText = await this.deps.replyComposer.composeCommitReply(commitResult, langId);
    await this.deps.haptics.notify('success');
    await this.deps.speechOut.speak(replyText, lang.bcp47_locale);
    return { status: 'committed', commitResult, replyText };
  }
}
