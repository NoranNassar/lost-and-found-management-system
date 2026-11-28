import math
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..core.config import LOCKOUT_MINUTES, MAX_FAILED_LOGINS
from ..core.deps import get_current_user, get_token_payload
from ..core.security import create_access_token, hash_password, verify_password
from ..database import get_db
from ..models.user import LoginAttempt, RevokedToken, User
from ..schemas.user import LoginRequest, TokenResponse, UserCreate, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _as_utc(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)  # SQLite returns naive datetimes


def _locked_error(seconds: int) -> HTTPException:
    minutes = max(1, math.ceil(seconds / 60))
    return HTTPException(
        status.HTTP_429_TOO_MANY_REQUESTS,
        f"Too many failed login attempts. Try again in {minutes} minute(s).",
        headers={"Retry-After": str(seconds)},
    )


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(data: UserCreate, db: Session = Depends(get_db)):
    if db.scalar(select(User).where(User.email == data.email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")
    user = User(email=data.email, full_name=data.full_name, hashed_password=hash_password(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:  # two simultaneous registrations with the same email
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")
    db.refresh(user)
    return user


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    now = _utcnow()
    attempt = db.get(LoginAttempt, data.email)

    # Locked out: refuse even the correct password until the lock expires.
    if attempt and attempt.locked_until and _as_utc(attempt.locked_until) > now:
        raise _locked_error(math.ceil((_as_utc(attempt.locked_until) - now).total_seconds()))

    user = db.scalar(select(User).where(User.email == data.email))
    valid = verify_password(data.password, user.hashed_password if user else None)

    if not (user and valid and user.is_active):
        if attempt is None:
            attempt = LoginAttempt(email=data.email, failed_count=0)
            db.add(attempt)
        if attempt.locked_until and _as_utc(attempt.locked_until) <= now:  # an old lock has expired
            attempt.locked_until = None
            attempt.failed_count = 0
        attempt.failed_count += 1
        locked = attempt.failed_count >= MAX_FAILED_LOGINS
        if locked:
            attempt.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
            attempt.failed_count = 0
        db.commit()
        if locked:
            raise _locked_error(LOCKOUT_MINUTES * 60)
        # Same message for unknown email and wrong password.
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")

    if attempt:  # successful login resets the counter
        db.delete(attempt)
        db.commit()
    return TokenResponse(access_token=create_access_token(user.id))


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(payload: dict = Depends(get_token_payload), db: Session = Depends(get_db)):
    db.merge(RevokedToken(jti=payload["jti"], expires_at=datetime.fromtimestamp(payload["exp"], tz=timezone.utc)))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
