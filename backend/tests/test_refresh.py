from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_refresh_service():
    # Initial check
    resp = client.get("/services/ec2")
    assert resp.status_code == 200
    data = resp.json()
    assert data["last_updated"] is None
    assert "detailed_description" in data
    assert isinstance(data["detailed_description"], list)
    assert len(data["detailed_description"]) > 0

    # Refresh
    resp = client.post("/services/ec2/refresh")
    assert resp.status_code == 200
    data = resp.json()
    assert data["last_updated"] is not None

    # Check again
    resp = client.get("/services/ec2")
    assert resp.status_code == 200
    data = resp.json()
    assert data["last_updated"] is not None

def test_refresh_service_not_found():
    resp = client.post("/services/does-not-exist/refresh")
    assert resp.status_code == 404
