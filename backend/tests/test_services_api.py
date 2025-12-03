from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_list_services_basic():
    resp = client.get("/services")
    assert resp.status_code == 200
    body = resp.json()
    assert "services" in body
    assert body["total"] == len(body["services"])
    assert any(s["id"] == "ec2" for s in body["services"])


def test_filter_by_category():
    resp = client.get("/services", params={"category": "Compute"})
    assert resp.status_code == 200
    body = resp.json()
    assert all(s["category"] == "Compute" for s in body["services"])


def test_search_in_name_and_summary():
    resp = client.get("/services", params={"search": "object storage"})
    assert resp.status_code == 200
    body = resp.json()
    ids = {s["id"] for s in body["services"]}
    assert "s3" in ids


def test_filter_by_feature():
    resp = client.get("/services", params={"feature": "serverless"})
    assert resp.status_code == 200
    body = resp.json()
    ids = {s["id"] for s in body["services"]}
    assert "lambda" in ids


def test_get_service_by_id():
    resp = client.get("/services/lambda")
    assert resp.status_code == 200
    body = resp.json()
    assert body["id"] == "lambda"
    assert body["name"] == "AWS Lambda"


def test_get_service_not_found():
    resp = client.get("/services/does-not-exist")
    assert resp.status_code == 404
