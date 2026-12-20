"""Auth tests. Run from the REPO ROOT:  python -m pytest backend/tests/test_auth.py -q
Uses in-memory SQLite and only creates the auth tables, so no Postgres is needed."""
import os

os.environ.setdefault("SECRET_KEY", "test-secret-key-that-is-at-least-32-chars-long")

from datetime import timedelta

import jwt as pyjwt
import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.core.config import JWT_ALGORITHM, SECRET_KEY
from backend.core.deps import require_role
from backend.core.security import hash_password, verify_password
from backend.database import get_db
from backend.models.user import LoginAttempt, RevokedToken, User
from backend.routers import auth as auth_module
from backend.routers.auth import router as auth_router

USER = {"email": "sara@uni.edu", "full_name": "Sara Ali", "password": "Secret123"}


@pytest.fixture()
def client():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    User.__table__.create(engine)
    RevokedToken.__table__.create(engine)
    LoginAttempt.__table__.create(engine)
    Session = sessionmaker(bind=engine, autoflush=False)

    def override_get_db():
        db = Session()
        try:
            yield db
        finally:
            db.close()

    api = FastAPI()
    api.include_router(auth_router)

    @api.get("/admin-only")
    def admin_only(_=Depends(require_role("admin"))):
        return {"ok": True}

    api.dependency_overrides[get_db] = override_get_db
    yield TestClient(api)
    engine.dispose()


def register(client, **overrides):
    return client.post("/api/auth/register", json={**USER, **overrides})


def login(client, email=USER["email"], password=USER["password"]):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def auth_header(client):
    return {"Authorization": f"Bearer {login(client).json()['access_token']}"}


def test_register_success_hides_password(client):
    r = register(client)
    assert r.status_code == 201
    body = r.json()
    assert body["email"] == USER["email"] and body["role"] == "student"
    assert "password" not in body and "hashed_password" not in body


def test_password_hashing():
    h = hash_password("Secret123")
    assert h != "Secret123" and h.startswith("$2")
    assert verify_password("Secret123", h)
    assert not verify_password("Wrong123", h)
    assert not verify_password("Secret123", None)


def test_duplicate_email_rejected_case_insensitive(client):
    register(client)
    assert register(client, email="SARA@Uni.EDU").status_code == 409


@pytest.mark.parametrize("password", ["short1A", "alllowercase1", "ALLUPPERCASE1", "NoDigitsHere", "A1a" + "x" * 80])
def test_weak_passwords_rejected(client, password):
    assert register(client, password=password).status_code == 422


def test_invalid_email_rejected(client):
    assert register(client, email="not-an-email").status_code == 422


def test_login_success_and_me(client):
    register(client)
    r = login(client)
    assert r.status_code == 200 and r.json()["token_type"] == "bearer"
    me = client.get("/api/auth/me", headers=auth_header(client))
    assert me.status_code == 200 and me.json()["email"] == USER["email"]


def test_wrong_password_and_unknown_email_give_same_error(client):
    register(client)
    a = login(client, password="WrongPass1")
    b = login(client, email="nobody@uni.edu")
    assert a.status_code == b.status_code == 401
    assert a.json() == b.json()


def test_protected_endpoint_requires_valid_token(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer garbage"}).status_code == 401


def test_logout_revokes_token(client):
    register(client)
    headers = auth_header(client)
    assert client.post("/api/auth/logout", headers=headers).status_code == 204
    assert client.get("/api/auth/me", headers=headers).status_code == 401


def test_role_guard_blocks_students(client):
    register(client)
    assert client.get("/admin-only", headers=auth_header(client)).status_code == 403


def test_token_lifetime_is_at_most_3_hours(client):
    register(client)
    token = login(client).json()["access_token"]
    p = pyjwt.decode(token, SECRET_KEY, algorithms=[JWT_ALGORITHM])
    assert 0 < p["exp"] - p["iat"] <= 3 * 60 * 60


def test_account_locks_after_5_failed_attempts(client):
    register(client)
    for _ in range(4):
        assert login(client, password="WrongPass1").status_code == 401
    r = login(client, password="WrongPass1")
    assert r.status_code == 429 and "Retry-After" in r.headers
    assert login(client).status_code == 429  # even the correct password is refused while locked


def test_lock_expires_after_5_minutes(client, monkeypatch):
    register(client)
    for _ in range(5):
        login(client, password="WrongPass1")
    assert login(client).status_code == 429
    real = auth_module._utcnow
    monkeypatch.setattr(auth_module, "_utcnow", lambda: real() + timedelta(minutes=5, seconds=5))
    assert login(client).status_code == 200


def test_successful_login_resets_failed_counter(client):
    register(client)
    for _ in range(4):
        assert login(client, password="WrongPass1").status_code == 401
    assert login(client).status_code == 200
    for _ in range(4):
        assert login(client, password="WrongPass1").status_code == 401  # counter restarted
    assert login(client).status_code == 200


def test_lockout_also_applies_to_unknown_emails(client):
    for _ in range(4):
        assert login(client, email="ghost@uni.edu", password="x").status_code == 401
    assert login(client, email="ghost@uni.edu", password="x").status_code == 429
def test_lost_insert_race_does_not_return_500(client, monkeypatch):
    """Two failed logins for the same email at the same moment used to crash with a 500."""
    from sqlalchemy.exc import IntegrityError
    from sqlalchemy.orm import Session as SASession
    register(client)
    real_flush = SASession.flush
    calls = {"n": 0}
    def flaky_flush(self, *args, **kwargs):
        if any(isinstance(o, LoginAttempt) for o in self.new):
            calls["n"] += 1
            if calls["n"] == 1:  # the first INSERT of the counter row loses the race
                raise IntegrityError("INSERT", {}, Exception("duplicate key"))
        return real_flush(self, *args, **kwargs)
    monkeypatch.setattr(SASession, "flush", flaky_flush)
    assert login(client, password="WrongPass1").status_code == 401
    assert calls["n"] == 2  # it retried instead of failing

def _memory_db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    User.__table__.create(engine)
    return sessionmaker(bind=engine)()


def test_create_admin_creates_new_admin():
    from backend.scripts.create_admin import create_or_promote_admin

    db = _memory_db()
    assert create_or_promote_admin(db, "Boss@Uni.edu", "Boss Admin", "Secret123") == "created"
    user = db.query(User).one()
    assert user.email == "boss@uni.edu" and user.role == "admin"
    assert verify_password("Secret123", user.hashed_password)


def test_create_admin_promotes_existing_user_and_keeps_password():
    from backend.scripts.create_admin import create_or_promote_admin

    db = _memory_db()
    db.add(User(email="sara@uni.edu", full_name="Sara Ali", hashed_password=hash_password("Secret123")))
    db.commit()
    assert create_or_promote_admin(db, "sara@uni.edu", "Sara Ali", "Another123") == "promoted"
    user = db.query(User).one()
    assert user.role == "admin" and verify_password("Secret123", user.hashed_password)


def test_create_admin_rejects_weak_password():
    from pydantic import ValidationError
    from backend.scripts.create_admin import create_or_promote_admin

    with pytest.raises(ValidationError):
        create_or_promote_admin(_memory_db(), "x@uni.edu", "X Admin", "weak")

# ---------- Phase 2: edge-case tests ----------
import base64
import json
from datetime import datetime, timezone


def _db(client):
    """A database session on the same in-memory database the test app uses."""
    return next(client.app.dependency_overrides[get_db]())


def _bearer(token):
    return {"Authorization": f"Bearer {token}"}


def _token(claims, key=SECRET_KEY):
    return pyjwt.encode(claims, key, algorithm=JWT_ALGORITHM)


def test_expired_token_rejected(client):
    register(client)
    now = datetime.now(timezone.utc)
    token = _token({"sub": "1", "jti": "expiredtoken", "iat": now - timedelta(hours=4), "exp": now - timedelta(hours=1)})
    assert client.get("/api/auth/me", headers=_bearer(token)).status_code == 401


def test_token_signed_with_wrong_key_rejected(client):
    register(client)
    now = datetime.now(timezone.utc)
    claims = {"sub": "1", "jti": "wrongkeytoken", "iat": now, "exp": now + timedelta(hours=1)}
    token = _token(claims, key="a-different-secret-key-that-is-32-chars-long!!")
    assert client.get("/api/auth/me", headers=_bearer(token)).status_code == 401


def test_forged_payload_rejected(client):
    register(client)
    token = login(client).json()["access_token"]
    header, payload, signature = token.split(".")
    claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
    claims["sub"] = "999"  # pretend to be another user, keep the old signature
    forged = base64.urlsafe_b64encode(json.dumps(claims).encode()).rstrip(b"=").decode()
    assert client.get("/api/auth/me", headers=_bearer(f"{header}.{forged}.{signature}")).status_code == 401


def test_token_without_jti_rejected(client):
    register(client)
    now = datetime.now(timezone.utc)
    token = _token({"sub": "1", "iat": now, "exp": now + timedelta(hours=1)})
    assert client.get("/api/auth/me", headers=_bearer(token)).status_code == 401


def test_inactive_user_loses_access(client):
    register(client)
    headers = auth_header(client)
    db = _db(client)
    user = db.query(User).one()
    user.is_active = False
    db.commit()
    assert client.get("/api/auth/me", headers=headers).status_code == 401
    assert login(client).status_code == 401


def test_admin_route_requires_admin_role(client):
    register(client)
    assert client.get("/admin-only").status_code == 401
    db = _db(client)
    user = db.query(User).one()
    user.role = "admin"
    db.commit()
    assert client.get("/admin-only", headers=auth_header(client)).status_code == 200


def test_token_of_deleted_user_rejected(client):
    register(client)
    headers = auth_header(client)
    db = _db(client)
    db.delete(db.query(User).one())
    db.commit()
    assert client.get("/api/auth/me", headers=headers).status_code == 401


def test_login_email_is_case_insensitive(client):
    register(client)
    assert login(client, email="SARA@UNI.EDU").status_code == 200


def test_multibyte_password_over_72_bytes_rejected(client):
    assert register(client, password="Aa1" + "é" * 40).status_code == 422


def test_full_name_whitespace_is_cleaned(client):
    r = register(client, full_name="  Sara    Ali  ")
    assert r.status_code == 201 and r.json()["full_name"] == "Sara Ali"


def test_register_missing_fields_rejected(client):
    assert client.post("/api/auth/register", json={"email": USER["email"]}).status_code == 422


def test_lockout_does_not_affect_other_emails(client):
    register(client)
    for _ in range(5):
        login(client, email="ghost@uni.edu", password="x")
    assert login(client, email="ghost@uni.edu", password="x").status_code == 429
    assert login(client).status_code == 200