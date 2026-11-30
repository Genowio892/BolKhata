from functools import lru_cache
from indic_numtowords import num2words
from .language_registry import resolve_numtowords_lang

CURRENCY_TEMPLATES: dict[str, tuple[str, str, str]] = {
    "hi": ("रुपये", "पैसे", "और"), "mr": ("रुपये", "पैसे", "आणि"), "bn": ("টাকা", "পয়সা", "এবং"),
    "gu": ("રૂપિયા", "પૈસા", "અને"), "pa": ("ਰੁਪਏ", "ਪੈਸੇ", "ਅਤੇ"), "ta": ("ரூபாய்", "பைசா", "மற்றும்"),
    "te": ("రూపాయలు", "పైసలు", "మరియు"), "kn": ("ರೂಪಾಯಿ", "ಪೈಸೆ", "ಮತ್ತು"), "ml": ("രൂപ", "പൈസ", "ഒപ്പം"),
    "ur": ("روپے", "پیسے", "اور"), "or": ("ଟଙ୍କା", "ପଇସା", "ଏବଂ"), "as": ("টকা", "পইচা", "আৰু"),
    "ne": ("रुपैयाँ", "पैसा", "र"), "en": ("rupees", "paise", "and"),
}

@lru_cache(maxsize=4096)
def _cached_num2words(number: int, lang: str, style: str) -> str:
    safe_num = max(0, int(number))
    try:
        variants = num2words(safe_num, lang=lang, variations=True, split=False)
        if isinstance(variants, list) and variants:
            return str(variants[0] if style == "colloquial" else variants[-1])
        return str(variants)
    except Exception:
        try:
            return str(num2words(safe_num, lang="en", variations=False, split=False))
        except Exception:
            return str(safe_num)

def speak_money_paise(amount_paise: int, lang_id: str, style: str = "colloquial") -> tuple[str, str]:
    resolved_lang = resolve_numtowords_lang(lang_id)
    safe_paise = max(0, int(amount_paise))
    rupees, paise = safe_paise // 100, safe_paise % 100
    rupee_unit, paise_unit, conn = CURRENCY_TEMPLATES.get(resolved_lang, CURRENCY_TEMPLATES["hi"])
    rupee_words = _cached_num2words(rupees, resolved_lang, style)
    if paise == 0:
        return f"{rupee_words} {rupee_unit}", resolved_lang
    paise_words = _cached_num2words(paise, resolved_lang, style)
    return f"{rupee_words} {rupee_unit} {conn} {paise_words} {paise_unit}", resolved_lang

def speak_digits(digits: str, lang_id: str) -> tuple[str, str]:
    resolved_lang = resolve_numtowords_lang(lang_id)
    clean = "".join(ch for ch in digits if ch.isdigit())
    if not clean:
        return "", resolved_lang
    try:
        words = num2words(int(clean), lang=resolved_lang, variations=False, split=True)
        return (" ".join(str(w) for w in words) if isinstance(words, list) else str(words)), resolved_lang
    except Exception:
        return " ".join(clean), resolved_lang
