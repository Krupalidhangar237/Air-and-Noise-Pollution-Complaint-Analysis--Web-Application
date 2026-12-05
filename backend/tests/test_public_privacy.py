import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_public_map_strictly_preserves_privacy():
    resp = client.get("/api/public/map/aggregates")
    assert resp.status_code == 200
    data = resp.json()

    assert "districts" in data
    assert "summary" in data
    assert "privacy_notice" in data

    # Verify that each entry in districts contains only aggregate stats
    # and NO individual complaint coordinates or PII
    for dist in data["districts"]:
        assert "district" in dist
        assert "center_lat" in dist
        assert "center_lon" in dist
        assert "total_complaints" in dist
        assert "air_count" in dist
        assert "noise_count" in dist
        # Ensure no individual complaint fields exist
        assert "complaint_number" not in dist
        assert "citizen_name" not in dist
        assert "description" not in dist
        assert "address" not in dist

def test_public_recommendations_endpoint():
    resp = client.get("/api/public/recommendations")
    assert resp.status_code == 200
    recs = resp.json()
    assert len(recs) >= 1
    sample = recs[0]
    assert "title" in sample
    assert "action_items" in sample
    assert "responsible_authority" in sample

def test_public_overview_statistics():
    resp = client.get("/api/public/statistics")
    assert resp.status_code == 200
    stats = resp.json()
    assert "total_complaints" in stats
    assert "air_complaints" in stats
    assert "noise_complaints" in stats
