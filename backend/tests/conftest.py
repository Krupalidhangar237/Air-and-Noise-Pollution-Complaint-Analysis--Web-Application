import os
import sys

# Ensure project root is in sys.path
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

# Force isolated test database so production/dev database is NEVER touched
TEST_DB_PATH = os.path.join(PROJECT_ROOT, "pollution_test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH}"

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend.app.core.config import settings
settings.DATABASE_URL = f"sqlite:///{TEST_DB_PATH}"

from backend.app.core.database import Base, get_db
import backend.app.core.database as db_core
from backend.app.core.init_db import init_database
from backend.app.main import app

# Create dedicated test engine
test_engine = create_engine(
    f"sqlite:///{TEST_DB_PATH}",
    connect_args={"check_same_thread": False},
    echo=False
)
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

# Monkeypatch database module engine and SessionLocal
db_core.engine = test_engine
db_core.SessionLocal = TestSessionLocal

import backend.app.core.init_db as init_db_mod
init_db_mod.engine = test_engine
init_db_mod.SessionLocal = TestSessionLocal

def override_get_db():
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(scope="session", autouse=True)
def setup_isolated_test_db():
    """Initializes schema and seed data in isolated test database, then destroys it after test suite finishes."""
    Base.metadata.create_all(bind=test_engine)
    init_database()
    yield
    from sqlalchemy.orm import close_all_sessions
    close_all_sessions()
    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()
    if os.path.exists(TEST_DB_PATH):
        try:
            os.remove(TEST_DB_PATH)
        except Exception:
            pass

