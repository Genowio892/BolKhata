from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    use_mock_services: bool = True
    database_url: str = ""
    jwt_secret: str = "dev-insecure-secret-change-in-prod"
    jwt_expiry_seconds: int = 2_592_000
    cron_secret: str = "dev-cron-secret"
    upstash_redis_rest_url: str = ""
    upstash_redis_rest_token: str = ""
    enable_whatsapp_cloud_api: bool = False
    whatsapp_access_token: str = ""
    whatsapp_phone_number_id: str = ""
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost,capacitor://localhost"
    max_audio_bytes: int = 4_000_000
    rate_limit_per_minute: int = 30

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
