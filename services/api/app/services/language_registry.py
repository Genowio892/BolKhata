import json
from functools import lru_cache
from pathlib import Path
from typing import Any

REGISTRY_PATH = Path(__file__).resolve().parents[4] / "packages" / "i18n" / "languages.json"
SUPPORTED_NUM2WORDS_CODES = {
    "as", "bn", "brx", "doi", "en", "gu", "hi", "kn", "ks", "kok",
    "mai", "ml", "mr", "mni", "ne", "or", "pa", "sa", "sat", "sd", "ta", "te", "ur",
}

@lru_cache(maxsize=1)
def _load_registry() -> dict[str, dict[str, Any]]:
    if not REGISTRY_PATH.exists():
        return {}
    return {e["id"]: e for e in json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))}

def resolve_numtowords_lang(lang_id: str) -> str:
    if lang_id in SUPPORTED_NUM2WORDS_CODES:
        return lang_id
    entry = _load_registry().get(lang_id)
    if entry:
        for key in ("numtowords_code", "numtowords_fallback", "parent_language"):
            val = entry.get(key)
            if val in SUPPORTED_NUM2WORDS_CODES:
                return str(val)
    return "hi" if "hi" in SUPPORTED_NUM2WORDS_CODES else "en"
