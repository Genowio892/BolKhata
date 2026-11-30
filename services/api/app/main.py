import logging, uuid
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.routers.v1 import router as v1_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("bolkhata.api")
settings = get_settings()
app = FastAPI(title="BolKhata API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=False, allow_methods=["GET", "POST", "OPTIONS"], allow_headers=["Authorization", "Content-Type", "X-Request-Id"])

@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    req_id = request.headers.get("X-Request-Id") or str(uuid.uuid4())
    response = await call_next(request)
    response.headers["X-Request-Id"] = req_id
    content_type = response.headers.get("content-type", "")
    if content_type.startswith(("application/json", "text/")) and "charset=" not in content_type:
        response.headers["content-type"] = f"{content_type}; charset=utf-8"
    logger.info("request_id=%s method=%s path=%s status=%s", req_id, request.method, request.url.path, response.status_code)
    return response

@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "healthy", "env": settings.app_env}

app.include_router(v1_router, prefix="/api")
