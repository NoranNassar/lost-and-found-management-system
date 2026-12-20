"""Create an admin account, or promote an existing user to admin.

Run from the repo root:
    python -m backend.scripts.create_admin admin@uni.edu "Admin Name"
It asks for the password, so the password never appears in your shell history.
If the email already exists, that user is promoted and their password is left unchanged.
"""
import getpass
import sys

from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..core.security import hash_password
from ..database import SessionLocal
from ..models.user import User
from ..schemas.user import UserCreate


def create_or_promote_admin(db: Session, email: str, full_name: str, password: str) -> str:
    """Returns "created" or "promoted". Raises ValidationError for a bad email, name or password."""
    data = UserCreate(email=email, full_name=full_name, password=password)
    user = db.scalar(select(User).where(User.email == data.email))
    if user:
        user.role = "admin"
        action = "promoted"
    else:
        db.add(User(email=data.email, full_name=data.full_name,
                    hashed_password=hash_password(data.password), role="admin"))
        action = "created"
    db.commit()
    return action


def main() -> None:
    if len(sys.argv) != 3:
        print('Usage: python -m backend.scripts.create_admin <email> "<full name>"')
        sys.exit(1)
    email, full_name = sys.argv[1], sys.argv[2]
    password = getpass.getpass("Password: ")
    try:
        with SessionLocal() as db:
            action = create_or_promote_admin(db, email, full_name, password)
    except ValidationError as err:
        for e in err.errors():
            print("Invalid", e["loc"][-1], "-", e["msg"].replace("Value error, ", ""))
        sys.exit(1)
    print(f"Admin {action}: {email}")


if __name__ == "__main__":
    main()