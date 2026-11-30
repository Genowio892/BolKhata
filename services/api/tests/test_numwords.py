import pytest
from app.services.language_registry import SUPPORTED_NUM2WORDS_CODES, resolve_numtowords_lang
from app.services.number_speaker import speak_digits, speak_money_paise

@pytest.mark.parametrize("lang", sorted(SUPPORTED_NUM2WORDS_CODES))
@pytest.mark.parametrize("rupees", [0, 1, 99, 100, 999, 100_000, 10_000_000])
def test_numwords_boundaries_all_23_languages(lang: str, rupees: int) -> None:
    words, resolved = speak_money_paise(rupees * 100, lang)
    assert resolved == lang
    assert len(words.strip()) > 0

def test_dialect_fallback_chain_never_crashes() -> None:
    assert resolve_numtowords_lang("bhojpuri") == "hi"
    assert resolve_numtowords_lang("bihari") == "mai"
    assert resolve_numtowords_lang("unknown_xyz") == "hi"

def test_split_digits_for_phone_or_receipt() -> None:
    words, resolved = speak_digits("98765", "en")
    assert resolved == "en" and "nine" in words.lower()
