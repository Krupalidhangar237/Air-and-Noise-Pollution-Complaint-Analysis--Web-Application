import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.database import SessionLocal
from backend.app.models import User, Complaint, MLPrediction, StatusHistory, Notification, CitizenFeedback
from backend.app.security.security import hash_password, create_access_token

client = TestClient(app)

@pytest.fixture(autouse=True)
def cleanup_test_complaints():
    yield
    db = SessionLocal()
    try:
        test_user_ids = [u.id for u in db.query(User.id).filter(User.email.in_(["verifiedcitizen@test.com", "othercitizen@test.com"])).all()]
        if test_user_ids:
            complaint_ids = [c.id for c in db.query(Complaint.id).filter(Complaint.citizen_id.in_(test_user_ids)).all()]
            if complaint_ids:
                db.query(MLPrediction).filter(MLPrediction.complaint_id.in_(complaint_ids)).delete(synchronize_session=False)
                db.query(StatusHistory).filter(StatusHistory.complaint_id.in_(complaint_ids)).delete(synchronize_session=False)
                db.query(Notification).filter(Notification.complaint_id.in_(complaint_ids)).delete(synchronize_session=False)
                db.query(CitizenFeedback).filter(CitizenFeedback.complaint_id.in_(complaint_ids)).delete(synchronize_session=False)
                db.query(Complaint).filter(Complaint.id.in_(complaint_ids)).delete(synchronize_session=False)
            db.query(User).filter(User.id.in_(test_user_ids)).delete(synchronize_session=False)
            db.commit()
    except Exception:
        db.rollback()
    finally:
        db.close()



@pytest.fixture
def citizen_token():
    db = SessionLocal()
    user = db.query(User).filter(User.email == "verifiedcitizen@test.com").first()
    if not user:
        user = User(
            full_name="Ananya Joshi",
            email="verifiedcitizen@test.com",
            hashed_password=hash_password("Pass@123"),
            role="citizen",
            is_verified=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    token = create_access_token({"sub": user.email, "role": user.role, "id": user.id})
    db.close()
    return token

@pytest.fixture
def other_citizen_token():
    db = SessionLocal()
    user = db.query(User).filter(User.email == "othercitizen@test.com").first()
    if not user:
        user = User(
            full_name="Other Citizen",
            email="othercitizen@test.com",
            hashed_password=hash_password("Pass@123"),
            role="citizen",
            is_verified=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    token = create_access_token({"sub": user.email, "role": user.role, "id": user.id})
    db.close()
    return token

@pytest.fixture
def admin_token():
    admin_login = client.post("/api/auth/login", json={
        "email": "admin@mahapollution.gov.in",
        "password": "AdminMaha@2026"
    })
    return admin_login.json()["access_token"]

def test_geographic_validation_rejects_out_of_bounds(citizen_token):
    # Location in New Delhi (Lat: 28.6139, Lon: 77.2090) -> MUST BE REJECTED
    resp = client.post("/api/complaints", json={
        "description": "Severe smoke and particulate emission observed near factory gate.",
        "latitude": 28.6139,
        "longitude": 77.2090,
        "address": "Connaught Place, New Delhi",
        "city": "Delhi"
    }, headers={"Authorization": f"Bearer {citizen_token}"})
    assert resp.status_code == 400
    assert "fall outside the supported Maharashtra state jurisdiction" in resp.json()["detail"]

def test_valid_complaint_submission_and_ml_classification(citizen_token):
    # Valid location in Pune, Maharashtra (Lat: 18.5204, Lon: 73.8567)
    resp = client.post("/api/complaints", json={
        "description": "Loud music and high decibel loudspeaker operating past midnight without permission from municipal authorities.",
        "latitude": 18.5204,
        "longitude": 73.8567,
        "address": "FC Road, Shivajinagar, Pune",
        "city": "Pune"
    }, headers={"Authorization": f"Bearer {citizen_token}"})

    assert resp.status_code == 201
    data = resp.json()
    assert data["district"] == "Pune"
    assert data["status"] == "Submitted"
    assert data["ml_prediction"]["predicted_type"] == "Noise"
    assert data["ml_prediction"]["predicted_category"] in ["Loudspeaker / DJ Noise", "Late Night Party / Event Noise"]
    assert len(data["status_history"]) >= 1

def test_citizen_privacy_isolation(citizen_token, other_citizen_token):
    # Submit complaint as Citizen 1
    submit_resp = client.post("/api/complaints", json={
        "description": "Dark toxic smoke from boiler chimney entering residential buildings continuously.",
        "latitude": 19.0760,
        "longitude": 72.8777,
        "address": "Kurla West, Mumbai",
        "city": "Mumbai"
    }, headers={"Authorization": f"Bearer {citizen_token}"})
    assert submit_resp.status_code == 201
    complaint_id = submit_resp.json()["id"]

    # Citizen 2 attempts to view Citizen 1's complaint -> MUST BE FORBIDDEN (403)
    snoop_resp = client.get(f"/api/complaints/{complaint_id}", headers={"Authorization": f"Bearer {other_citizen_token}"})
    assert snoop_resp.status_code == 403
    assert "Access denied" in snoop_resp.json()["detail"]

    # Citizen 1 accesses own complaint -> ALLOWED (200)
    owner_resp = client.get(f"/api/complaints/{complaint_id}", headers={"Authorization": f"Bearer {citizen_token}"})
    assert owner_resp.status_code == 200
    assert owner_resp.json()["id"] == complaint_id

def test_admin_workflow_and_rejection_validation(citizen_token, admin_token):
    # Submit complaint
    submit_resp = client.post("/api/complaints", json={
        "description": "Excessive continuous horn honking and traffic gridlock creating massive noise disturbance.",
        "latitude": 19.9975,
        "longitude": 73.7898,
        "address": "Main Circle, Nashik",
        "city": "Nashik"
    }, headers={"Authorization": f"Bearer {citizen_token}"})
    complaint_id = submit_resp.json()["id"]

    # 1. Admin rejects WITHOUT reason -> MUST FAIL (400)
    bad_reject = client.patch(f"/api/admin/complaints/{complaint_id}/status", json={
        "new_status": "Rejected"
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert bad_reject.status_code == 400
    assert "Rejection reason is mandatory" in bad_reject.json()["detail"]

    # 2. Admin moves to In Progress
    in_prog = client.patch(f"/api/admin/complaints/{complaint_id}/status", json={
        "new_status": "In Progress",
        "comments": "Field inspection team dispatched."
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert in_prog.status_code == 200
    assert in_prog.json()["status"] == "In Progress"

    # 3. Admin marks Resolved
    resolve_resp = client.patch(f"/api/admin/complaints/{complaint_id}/status", json={
        "new_status": "Resolved",
        "comments": "Enforcement warning issued and sound limiter installed."
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert resolve_resp.status_code == 200

    # 4. Citizen confirms resolution
    confirm_resp = client.post(f"/api/complaints/{complaint_id}/confirm-resolution", json={
        "is_confirmed": True,
        "feedback": "Noise issue stopped. Thank you!"
    }, headers={"Authorization": f"Bearer {citizen_token}"})
    assert confirm_resp.status_code == 200
    assert confirm_resp.json()["new_status"] == "Resolved"
