from typing import Literal
from pydantic import BaseModel, Field

IntentType = Literal[
    "ADD_CREDIT_SALE", "ADD_CASH_SALE", "RECORD_PAYMENT_RECEIVED", "ADD_RESTOCK",
    "SET_ITEM_PRICE", "QUERY_PENDING_CREDIT", "QUERY_LOW_STOCK", "QUERY_CUSTOMER_BALANCE",
    "QUERY_DAILY_SUMMARY", "SEND_RECEIPT", "UNDO_LAST", "UNKNOWN",
]

class ParsedItem(BaseModel):
    name: str = Field(min_length=1)
    qty: float | None = Field(default=None, gt=0)
    unit: str | None = None
    price_paise: int | None = Field(default=None, ge=0)

class VoiceEntities(BaseModel):
    customer_name: str | None = None
    items: list[ParsedItem] = Field(default_factory=list)
    amount_paise: int | None = Field(default=None, ge=0)
    date_range: Literal["today", "this_week", "this_month", "all"] | None = None

class VoiceIntentResult(BaseModel):
    intent: IntentType
    confidence: float = Field(ge=0.0, le=1.0)
    detected_language: str = Field(min_length=2)
    transcript: str
    entities: VoiceEntities
    clarifying_question: str | None = None

class ParseTextRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=1000)
    lang_id: str = "hi"

class NumWordsRequest(BaseModel):
    amount_paise: int | None = Field(default=None, ge=0)
    digits: str | None = Field(default=None, pattern=r"^[0-9]+$")
    lang: str = "hi"
    style: Literal["colloquial", "formal"] = "colloquial"

class NumWordsResponse(BaseModel):
    words: str
    resolved_lang: str

class OtpRequest(BaseModel):
    phone: str = Field(pattern=r"^\+?[0-9]{10,13}$")

class OtpVerifyRequest(BaseModel):
    phone: str = Field(pattern=r"^\+?[0-9]{10,13}$")
    otp: str = Field(min_length=4, max_length=8)

class SyncOp(BaseModel):
    op_id: str
    entity_type: Literal["customer", "item", "ledger"]
    entity_id: str
    action: Literal["UPSERT", "APPEND"]
    payload_json: str
    timestamp_iso: str

class SyncRequest(BaseModel):
    ops: list[SyncOp]
    last_sync_iso: str | None = None
