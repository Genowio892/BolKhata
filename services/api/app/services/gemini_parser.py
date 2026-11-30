import json
import re
from pathlib import Path
from typing import Protocol
from google import genai
from google.genai import types
from ..config import Settings
from ..schemas import ParsedItem, VoiceEntities, VoiceIntentResult

PROMPT_PATH = Path(__file__).resolve().parents[2] / "prompts" / "parse_utterance.md"
HINTS_PATH = Path(__file__).resolve().parents[2] / "prompts" / "dialect_hints" / "core_hints.yaml"

def build_system_prompt() -> str:
    return PROMPT_PATH.read_text(encoding="utf-8").replace("{{DIALECT_HINTS}}", HINTS_PATH.read_text(encoding="utf-8"))

class VoiceParser(Protocol):
    async def parse_text(self, transcript: str, lang_id: str) -> VoiceIntentResult: ...
    async def parse_audio(self, audio_bytes: bytes, mime_type: str, lang_id: str) -> VoiceIntentResult: ...

class MockVoiceParser:
    async def parse_text(self, transcript: str, lang_id: str) -> VoiceIntentResult:
        lower = transcript.lower()
        if any(w in lower for w in ("undo", "wapas", "वापस")):
            return VoiceIntentResult(intent="UNDO_LAST", confidence=0.95, detected_language=lang_id, transcript=transcript, entities=VoiceEntities())
        if any(w in lower for w in ("bikri", "hisaab", "today", "आज की")):
            return VoiceIntentResult(intent="QUERY_DAILY_SUMMARY", confidence=0.95, detected_language=lang_id, transcript=transcript, entities=VoiceEntities(date_range="today"))
        if any(w in lower for w in ("low", "kam", "कम")):
            return VoiceIntentResult(intent="QUERY_LOW_STOCK", confidence=0.93, detected_language=lang_id, transcript=transcript, entities=VoiceEntities())
        qty_match = re.search(r"(\d+(?:\.\d+)?)\s*(kg|kil|kilo|litre|paav|packet)?", lower)
        first_word = transcript.strip().split()[0] if transcript.strip() else "Customer"
        if qty_match:
            return VoiceIntentResult(
                intent="ADD_CREDIT_SALE", confidence=0.92, detected_language=lang_id, transcript=transcript,
                entities=VoiceEntities(customer_name=first_word, items=[ParsedItem(name="Chawal", qty=float(qty_match.group(1)), unit=qty_match.group(2) or "kg")]),
            )
        return VoiceIntentResult(intent="UNKNOWN", confidence=0.4, detected_language=lang_id, transcript=transcript, entities=VoiceEntities(), clarifying_question="Samajh nahi aaya, kripya phir se boliye.")

    async def parse_audio(self, audio_bytes: bytes, mime_type: str, lang_id: str) -> VoiceIntentResult:
        return await self.parse_text("Ramesh wa 2 kil wa Chawal Lai Gawa", lang_id)

class LiveGeminiVoiceParser:
    def __init__(self, settings: Settings) -> None:
        self._client = genai.Client(api_key=settings.gemini_api_key)
        self._model = settings.gemini_model
        self._system_prompt = build_system_prompt()

    async def parse_text(self, transcript: str, lang_id: str) -> VoiceIntentResult:
        resp = self._client.models.generate_content(
            model=self._model,
            contents=f"[preferred_lang={lang_id}] Utterance: {transcript}",
            config=types.GenerateContentConfig(system_instruction=self._system_prompt, response_mime_type="application/json", response_schema=VoiceIntentResult, temperature=0.1),
        )
        return VoiceIntentResult.model_validate(json.loads(resp.text or "{}"))

    async def parse_audio(self, audio_bytes: bytes, mime_type: str, lang_id: str) -> VoiceIntentResult:
        resp = self._client.models.generate_content(
            model=self._model,
            contents=[types.Part.from_bytes(data=audio_bytes, mime_type=mime_type), f"[preferred_lang={lang_id}] Transcribe and parse this kirana shopkeeper utterance."],
            config=types.GenerateContentConfig(system_instruction=self._system_prompt, response_mime_type="application/json", response_schema=VoiceIntentResult, temperature=0.1),
        )
        return VoiceIntentResult.model_validate(json.loads(resp.text or "{}"))

def get_voice_parser(settings: Settings) -> VoiceParser:
    if settings.use_mock_services or not settings.gemini_api_key:
        return MockVoiceParser()
    return LiveGeminiVoiceParser(settings)
