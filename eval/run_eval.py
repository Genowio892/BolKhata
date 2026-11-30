import asyncio, json, sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "services" / "api"))
from app.config import get_settings
from app.services.gemini_parser import get_voice_parser

async def evaluate() -> int:
    parser = get_voice_parser(get_settings())
    rows = [json.loads(l) for l in (Path(__file__).parent / "dataset.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
    stats = defaultdict(lambda: {"total": 0, "intent_ok": 0})
    for row in rows:
        res = await parser.parse_text(row["transcript"], row["lang"])
        stats[row["lang"]]["total"] += 1
        if res.intent == row["expected_intent"]:
            stats[row["lang"]]["intent_ok"] += 1
    for lang, s in sorted(stats.items()):
        print(f"{lang:<12} {s['intent_ok']}/{s['total']}")
    return 0

if __name__ == "__main__":
    raise SystemExit(asyncio.run(evaluate()))
