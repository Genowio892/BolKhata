import time
import httpx
from fastapi import HTTPException, status
from ..config import Settings

_IN_MEMORY_COUNTERS: dict[str, tuple[int, float]] = {}

async def check_rate_limit(key: str, settings: Settings) -> None:
    limit = settings.rate_limit_per_minute
    if settings.upstash_redis_rest_url and settings.upstash_redis_rest_token:
        redis_key = f"rl:{key}:{int(time.time() // 60)}"
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.post(
                f"{settings.upstash_redis_rest_url}/incr/{redis_key}",
                headers={"Authorization": f"Bearer {settings.upstash_redis_rest_token}"},
            )
            count = int(resp.json().get("result", 1))
            if count == 1:
                await client.post(
                    f"{settings.upstash_redis_rest_url}/expire/{redis_key}/60",
                    headers={"Authorization": f"Bearer {settings.upstash_redis_rest_token}"},
                )
            if count > limit:
                raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Rate limit exceeded.")
        return

    now = time.time()
    count, window_start = _IN_MEMORY_COUNTERS.get(key, (0, now))
    if now - window_start >= 60:
        count, window_start = 0, now
    count += 1
    _IN_MEMORY_COUNTERS[key] = (count, window_start)
    if count > limit:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Rate limit exceeded.")
