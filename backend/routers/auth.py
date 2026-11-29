import math
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import delete, select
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


def _record_failed_login(db: Session, email: str, now: datetime) -> int:
    """Count one failed login. Returns the lock time in seconds (0 = not locked).

    Safe when two requests fail for the same email at the same moment: the counter row is locked
    (SELECT ... FOR UPDATE on PostgreSQL), and a lost race on the first INSERT is retried
    instead of crashing with a 500."""
    for _ in range(3):
        row = db.scalar(
            select(LoginAttempt)
            .where(LoginAttempt.email == email)
            .with_for_update()
            .execution_options(populate_existing=True)
        )
        if row is None:
            row = LoginAttempt(email=email, failed_count=0)
            db.add(row)
            try:
                db.flush()
            except IntegrityError:  # another request created the row first: retry and lock it
                db.rollback()
                continue
        if row.locked_until and _as_utc(row.locked_until) > now:  # another request just locked it
            remaining = math.ceil((_as_utc(row.locked_until) - now).total_seconds())
            db.rollback()
            return remaining
        if row.locked_until:  # an old lock has expired
            row.locked_until = None
            row.failed_count = 0
        row.failed_count += 1
        locked = row.failed_count >= MAX_FAILED_LOGINS
        if locked:
            row.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
            row.failed_count = 0
        db.commit()
        return LOCKOUT_MINUTES * 60 if locked else 0
    raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Please try again")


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
        locked_seconds = _record_failed_login(db, data.email, now)
        if locked_seconds:
            raise _locked_error(locked_seconds)
        # Same message for unknown email and wrong password.
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")

    if attempt:  # successful login resets the counter
        db.execute(delete(LoginAttempt).where(LoginAttempt.email == data.email))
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