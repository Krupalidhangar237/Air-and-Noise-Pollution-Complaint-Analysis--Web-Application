import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.database import SessionLocal
from backend.app.models import User, Complaint, MLPrediction, Department

client = TestClient(app)

@pytest.fixture
def admin_token():
    resp = client.post("/api/auth/login", json={
        "email": "admin@mahapollution.gov.in",
        "password": "AdminMaha@2026"
    })
    assert resp.status_code == 200
    return resp.json()["access_token"]

@pytest.fixture(autouse=True)
def cleanup_test_department():
    db = SessionLocal()
    db.query(Department).filter(Department.code == "TEST_KOLHAPUR_MC").delete()
    db.commit()
    db.close()
    yield
    db = SessionLocal()
    db.query(Department).filter(Department.code == "TEST_KOLHAPUR_MC").delete()
    db.commit()
    db.close()

def test_admin_invitations_and_departments(admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. List invitations
    inv_list_resp = client.get("/api/admin/invitations", headers=headers)
    assert inv_list_resp.status_code == 200
    assert isinstance(inv_list_resp.json(), list)

    # 2. Create new department
    dept_code = "TEST_KOLHAPUR_MC"
    dept_resp = client.post("/api/admin/departments", json={
        "name": "Kolhapur Municipal Environmental Cell",
        "code": dept_code,
        "district": "Kolhapur",
        "jurisdiction_level": "municipal",
        "contact_email": "env@kolhapurcorporation.gov.in",
        "handles_air": True,
        "handles_noise": True,
        "is_active": True
    }, headers=headers)
    assert dept_resp.status_code == 200
    dept_id = dept_resp.json()["id"]

    # 3. Update department
    patch_resp = client.patch(f"/api/admin/departments/{dept_id}", json={
        "contact_phone": "0231-2540011",
        "is_active": False
    }, headers=headers)
    assert patch_resp.status_code == 200

    # 4. Check department in listing
    list_resp = client.get("/api/admin/departments", headers=headers)
    assert list_resp.status_code == 200
    depts = [d for d in list_resp.json() if d["code"] == dept_code]
    assert len(depts) == 1
    assert depts[0]["is_active"] is False

def test_ml_correction_and_priority_override(admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    db = SessionLocal()
    complaint = db.query(Complaint).first()
    db.close()

    if not complaint:
        pytest.skip("No complaint record to test correction")

    # 1. Override Priority
    prio_resp = client.patch(f"/api/admin/complaints/{complaint.id}/override-priority", json={
        "priority": "Critical",
        "reason": "Immediate proximity to school and hospital"
    }, headers=headers)
    assert prio_resp.status_code == 200

    # 2. ML Prediction Correction
    corr_resp = client.post(f"/api/admin/complaints/{complaint.id}/correct-prediction", json={
        "field_corrected": "severity",
        "corrected_value": "High",
        "reason": "Decibel levels exceed legal limit continuously for 3 hours",
        "approve_for_retraining": True
    }, headers=headers)
    assert corr_resp.status_code == 200

    # 3. Verify Power BI analytical dataset export
    pbi_resp = client.get("/api/admin/analytics/powerbi/dataset", headers=headers)
    assert pbi_resp.status_code == 200
    data = pbi_resp.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert "Complaint_ID" in data[0]
    assert "Source_Category" in data[0]
