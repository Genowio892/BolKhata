import time
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from ..config import Settings, get_settings

security = HTTPBearer(auto_error=False)

def create_access_token(phone: str, settings: Settings) -> str:
    now = int(time.time())
    return jwt.encode({"sub": phone, "iat": now, "exp": now + settings.jwt_expiry_seconds}, settings.jwt_secret, algorithm="HS256")

def get_current_user(creds: HTTPAuthorizationCredentials | None = Depends(security), settings: Settings = Depends(get_settings)) -> str:
    if creds is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")
    try:
        return str(jwt.decode(creds.credentials, settings.jwt_secret, algorithms=["HS256"])["sub"])
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token") from exc
