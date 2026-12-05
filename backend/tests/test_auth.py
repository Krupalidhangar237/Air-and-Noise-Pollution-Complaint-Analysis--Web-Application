import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.database import SessionLocal
from backend.app.models import User, OTPCode, AdminInvitation, NotificationPreference
from backend.app.security.security import hash_otp

client = TestClient(app)

@pytest.fixture(autouse=True)
def cleanup():
    db = SessionLocal()
    db.query(OTPCode).filter(OTPCode.email == "testcitizen@test.com").delete()
    db.query(NotificationPreference).filter(NotificationPreference.user_id.in_(
        db.query(User.id).filter(User.email.in_(["testcitizen@test.com", "testadmin@test.gov"]))
    )).delete(synchronize_session=False)
    db.query(AdminInvitation).filter(AdminInvitation.email == "testadmin@test.gov").delete()
    db.query(User).filter(User.email.in_(["testcitizen@test.com", "testadmin@test.gov"])).delete()
    db.commit()
    db.close()

def test_citizen_registration_and_login_flow():
    # 1. Register Citizen (Direct activation without OTP)
    resp = client.post("/api/auth/register", json={
        "full_name": "Rohan Deshmukh",
        "email": "testcitizen@test.com",
        "password": "Password@123"
    })
    assert resp.status_code == 200
    assert resp.json()["success"] is True

    # 2. Check saved user state in DB
    db = SessionLocal()
    user = db.query(User).filter(User.email == "testcitizen@test.com").first()
    assert user is not None
    assert user.is_verified is True
    assert user.role == "citizen"
    db.close()

    # 3. Test invalid password login
    bad_login = client.post("/api/auth/login", json={
        "email": "testcitizen@test.com",
        "password": "WrongPassword@999"
    })
    assert bad_login.status_code == 401

    # 4. Test normal login using email and password
    good_login = client.post("/api/auth/login", json={
        "email": "testcitizen@test.com",
        "password": "Password@123"
    })
    assert good_login.status_code == 200
    data = good_login.json()
    assert "access_token" in data
    assert data["user"]["email"] == "testcitizen@test.com"
    assert data["user"]["is_verified"] is True

def test_invitation_only_admin_registration():
    # 1. Attempt admin registration with invalid token -> MUST FAIL
    bad_resp = client.post("/api/auth/admin/register", json={
        "invitation_token": "FAKE-INVALID-TOKEN",
        "full_name": "Unauthorized Admin",
        "password": "Password@123"
    })
    assert bad_resp.status_code == 400
    assert "Invalid, expired, or previously redeemed" in bad_resp.json()["detail"]

    # 2. Login as superadmin to generate invitation
    admin_login = client.post("/api/auth/login", json={
        "email": "admin@mahapollution.gov.in",
        "password": "AdminMaha@2026"
    })
    assert admin_login.status_code == 200
    admin_token = admin_login.json()["access_token"]

    # 3. Generate invitation
    invite_resp = client.post("/api/auth/admin/invite", json={
        "email": "testadmin@test.gov"
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert invite_resp.status_code == 200
    invite_token = invite_resp.json()["invitation_token"]

    # 4. Register using invitation token
    reg_resp = client.post("/api/auth/admin/register", json={
        "invitation_token": invite_token,
        "full_name": "Officer Priya Sharma",
        "password": "OfficerPriya@2026"
    })
    assert reg_resp.status_code == 200
    assert reg_resp.json()["user"]["role"] == "admin"

    # 5. Verify token cannot be reused
    reuse_resp = client.post("/api/auth/admin/register", json={
        "invitation_token": invite_token,
        "full_name": "Attacker Trying Reuse",
        "password": "Password@123"
    })
    assert reuse_resp.status_code == 400
