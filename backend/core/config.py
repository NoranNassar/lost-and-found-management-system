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
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
