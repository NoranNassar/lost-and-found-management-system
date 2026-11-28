import os
from pathlib import Path

from dotenv import load_dotenv

# Same .env as backend/database.py (repo root)
load_dotenv(Path(__file__).resolve().parent.parent.parent / ".env")

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY or len(SECRET_KEY) < 32:
    raise RuntimeError("Set SECRET_KEY (at least 32 characters) in .env. "
                       "Generate one with: python -c \"import secrets; print(secrets.token_urlsafe(48))\"")

JWT_ALGORITHM = "HS256"

# A login never lasts longer than 3 hours. This is a hard cap: a larger value in .env is ignored.
MAX_TOKEN_MINUTES = 180
ACCESS_TOKEN_EXPIRE_MINUTES = min(int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", MAX_TOKEN_MINUTES)), MAX_TOKEN_MINUTES)

# Brute-force protection: after 5 failed logins the email is locked for 5 minutes.
MAX_FAILED_LOGINS = 5
LOCKOUT_MINUTES = 5
