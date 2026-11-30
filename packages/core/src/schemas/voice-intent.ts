import { z } from "zod";

export const IntentEnum = z.enum([
  "ADD_CREDIT_SALE", "ADD_CASH_SALE", "RECORD_PAYMENT_RECEIVED", "ADD_RESTOCK",
  "SET_ITEM_PRICE", "QUERY_PENDING_CREDIT", "QUERY_LOW_STOCK",
  "QUERY_CUSTOMER_BALANCE", "QUERY_DAILY_SUMMARY", "SEND_RECEIPT", "UNDO_LAST", "UNKNOWN",
]);

export type VoiceIntentType = z.infer<typeof IntentEnum>;

export const ParsedItemSchema = z.object({
  name: z.string().min(1),
  qty: z.number().positive().nullable().default(null),
  unit: z.string().nullable().default(null),
  price_paise: z.number().int().nonnegative().nullable().default(null),
});

export const ParsedEntitiesSchema = z.object({
  customer: z.string().min(1).nullable().default(null),
  items: z.array(ParsedItemSchema).default([]),
  amount_paise: z.number().int().nonnegative().nullable().default(null),
  timeframe: z.enum(["today", "week", "month", "all"]).nullable().default(null),
});

export const VoiceParseResultSchema = z.object({
  intent: IntentEnum,
  confidence: z.number().min(0).max(1),
  detected_language: z.string().min(2),
  transcript: z.string(),
  entities: ParsedEntitiesSchema,
  clarifying_question: z.string().nullable().default(null),
});

export type ParsedItem = z.infer<typeof ParsedItemSchema>;
export type ParsedEntities = z.infer<typeof ParsedEntitiesSchema>;
export type VoiceParseResult = z.infer<typeof VoiceParseResultSchema>;
