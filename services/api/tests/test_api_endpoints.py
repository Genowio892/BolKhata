from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint() -> None:
    resp = client.get("/api/health")
    assert resp.status_code == 200

def test_auth_and_voice_parse_flow() -> None:
    token = client.post("/api/v1/auth/verify-otp", json={"phone": "+919876543210", "otp": "123456"}).json()["access_token"]
    resp = client.post("/api/v1/voice/parse-text", headers={"Authorization": f"Bearer {token}"}, json={"transcript": "Ramesh wa 2 kil wa Chawal Lai Gawa", "lang_id": "bhojpuri"})
    assert resp.status_code == 200
    assert resp.json()["intent"] == "ADD_CREDIT_SALE"
