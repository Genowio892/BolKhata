import type { NumberSpeakerAdapter } from '../adapters/interfaces';
import type { CommitResult } from '../use-cases/commit-transaction';
import type { DailySummary } from '../use-cases/query-ledger';
import { getLanguageOrDefault } from '@bolkhata/i18n';

export class ReplyComposer {
  constructor(private readonly numberSpeaker: NumberSpeakerAdapter) {}

  async composeConfirmationPrompt(
    customerName: string | undefined,
    itemSummary: string,
    amountPaise: number,
    langId: string
  ): Promise<string> {
    const baseLang = getLanguageOrDefault(langId).parent_language ?? langId;
    const amountWords = await this.numberSpeaker.formatAmountWords(amountPaise, langId);
    if (baseLang === 'en') {
      return `${customerName ? `${customerName}, ` : ''}${itemSummary}, ${amountWords}. Is this right?`;
    }
    if (baseLang === 'mr') {
      return `${customerName ? `${customerName} यांचे ` : ''}${itemSummary}, ${amountWords}. बरोबर आहे का?`;
    }
    return `${customerName ? `${customerName} को ` : ''}${itemSummary}, ${amountWords}। सही है?`;
  }

  async composeCommitReply(result: CommitResult, langId: string): Promise<string> {
    const baseLang = getLanguageOrDefault(langId).parent_language ?? langId;
    const amountWords = await this.numberSpeaker.formatAmountWords(result.ledgerEntry.amountPaise, langId);
    const who = result.ledgerEntry.customerName ?? '';
    if (baseLang === 'en') return `Saved ${who ? `for ${who}: ` : ''}${amountWords}.`;
    if (result.ledgerEntry.type === 'PAYMENT_RECEIVED') return `${who} से ${amountWords} जमा हो गए।`;
    if (result.ledgerEntry.type === 'CREDIT_SALE') return `${who} के खाते में ${amountWords} उधार लिख दिए।`;
    if (result.ledgerEntry.type === 'RESTOCK') return `स्टॉक में सामान जोड़ दिया गया है।`;
    return `${amountWords} की नकद बिक्री दर्ज हो गई।`;
  }

  async composeDailySummaryReply(summary: DailySummary, langId: string): Promise<string> {
    const cash = await this.numberSpeaker.formatAmountWords(summary.cashSalesPaise, langId);
    const credit = await this.numberSpeaker.formatAmountWords(summary.creditSalesPaise, langId);
    const baseLang = getLanguageOrDefault(langId).parent_language ?? langId;
    if (baseLang === 'en') return `Today's cash sales are ${cash}, and credit sales are ${credit}.`;
    return `आज की नकद बिक्री ${cash} और उधार बिक्री ${credit} हुई है।`;
  }

  composeUndoReply(success: boolean, langId: string): string {
    const baseLang = getLanguageOrDefault(langId).parent_language ?? langId;
    if (baseLang === 'en') return success ? 'Last entry has been undone.' : 'Nothing recent to undo.';
    return success ? 'आखिरी एंट्री वापस कर दी गई है।' : 'वापस करने के लिए कोई नई एंट्री नहीं है।';
  }
}
