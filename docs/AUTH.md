# Authentication API

Owner: Member 1 (Maria Adel). Code: `backend/routers/auth.py`, `backend/core/`, `backend/models/user.py`, `backend/schemas/user.py`.

Local base URL: `http://127.0.0.1:8000`. All auth endpoints start with `/api/auth`. Errors are returned as `{"detail": "..."}`; validation errors (422) return `detail` as a list of `{loc, msg, type}` objects.

## Endpoints

| Method | Path | Auth | Success |
|---|---|---|---|
| POST | `/api/auth/register` | none | 201 |
| POST | `/api/auth/login` | none | 200 |
| POST | `/api/auth/logout` | Bearer token | 204 |
| GET | `/api/auth/me` | Bearer token | 200 |

### POST /api/auth/register

Request:

    {"email": "sara@uni.edu", "full_name": "Sara Ali", "password": "Secret123"}

Rules: email must be valid (stored in lowercase); name 2-100 characters (extra spaces are cleaned); password at least 8 characters, at most 72 bytes, with an uppercase letter, a lowercase letter and a number.

Response 201:

    {"id": 1, "email": "sara@uni.edu", "full_name": "Sara Ali", "role": "student", "created_at": "2026-12-20T10:00:00Z"}

| Status | Meaning |
|---|---|
| 409 | "An account with this email already exists" (case-insensitive) |
| 422 | Invalid or missing field, or weak password |

The password is never returned. New accounts always get the role `student`.

### POST /api/auth/login

Request:

    {"email": "sara@uni.edu", "password": "Secret123"}

Response 200:

    {"access_token": "<jwt>", "token_type": "bearer"}

| Status | Meaning |
|---|---|
| 401 | "Incorrect email or password" (same message for a wrong password, an unknown email and an inactive account) |
| 429 | "Too many failed login attempts. Try again in N minute(s)." Includes a `Retry-After` header in seconds |
| 422 | Invalid or missing field |

### POST /api/auth/logout

Header: `Authorization: Bearer <token>`. Response 204 (no body). The token is revoked immediately and cannot be used again, even though it has not expired yet. 401 if the token is missing, invalid, expired or already revoked.

### GET /api/auth/me

Header: `Authorization: Bearer <token>`. Response 200: the user object (same shape as the register response). 401 if the token is missing, invalid, expired, revoked, or the user no longer exists or is inactive.

## Tokens

- JWT signed with HS256, sent as `Authorization: Bearer <token>`.
- Claims: `sub` (user id), `jti` (unique id), `iat`, `exp`.
- Lifetime: 3 hours maximum. `ACCESS_TOKEN_EXPIRE_MINUTES` can shorten it, but values above 180 are ignored.
- Logout stores the `jti` in the `revoked_tokens` table. Every protected request checks that table.

## Login lockout

- 5 failed logins for the same email lock that email for 5 minutes. The 5th failed attempt already returns 429.
- While locked, even the correct password is refused.
- A successful login resets the counter. The lock also applies to emails that do not exist, so the response does not reveal which accounts exist.
- Two simultaneous failed logins for the same email are handled safely (the counter row is locked and a lost insert is retried).

## Roles and protecting endpoints

Roles: `student` (default) and `admin`. In any router:

    from backend.core.deps import get_current_user, require_role
    from backend.models.user import User

    @router.get("/mine")
    def mine(user: User = Depends(get_current_user)):      # any logged-in user
        ...

    @router.post("/approve")
    def approve(admin: User = Depends(require_role("admin"))):   # admins only
        ...

`get_current_user` returns 401 when not authenticated. `require_role` returns 403 when the role is wrong. Use `user.id` for ownership checks.

Create an admin (or promote an existing user) from the repo root; it asks for the password and never changes an existing password:

    python -m backend.scripts.create_admin admin@uni.edu "Admin Name"

## Database tables

| Table | Purpose |
|---|---|
| `users` | id, email (unique, lowercase), full_name, hashed_password, role, is_active, created_at |
| `revoked_tokens` | jti (primary key), expires_at. Tokens invalidated by logout |
| `login_attempts` | email (primary key), failed_count, locked_until. Lockout counter |

## Configuration (`.env`)

| Variable | Required | Notes |
|---|---|---|
| `SECRET_KEY` | yes | At least 32 characters. The app refuses to start without it. Generate with `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | no | Default and maximum 180 |

## Frontend

- `AuthProvider` and `useAuth()` (`src/context/AuthContext.jsx`) give `user`, `loading`, `login`, `register` and `logout`.
- `ProtectedRoute` guards private pages (optional `roles`); `GuestRoute` sends signed-in users away from `/login` and `/register`.
- `LogoutButton` calls the logout endpoint and returns to `/login`.
- `apiFetch` (`src/api/client.js`) is the one shared API client. It adds the token to every request, and a 401 on a normal request signs the user out.
- The token is stored in `localStorage` under `lf_token`, and the app signs the user out automatically when it expires.
## Security measures

- Passwords hashed with bcrypt (salted); never stored or returned in plain text.
- Same error for wrong password and unknown email, and a dummy hash check so timing does not reveal which emails exist.
- Duplicate emails blocked by a unique index plus handling of simultaneous registrations.
- Forged, tampered, expired and unsigned-claim tokens are rejected (covered by tests).
- Inactive or deleted users lose access immediately.

## Known limitations

- The token is in `localStorage`, which scripts injected into the page could read. An httpOnly cookie would be safer.
- Expired rows in `revoked_tokens` and `login_attempts` are not purged.
- Registering an existing email returns 409, which reveals that the email has an account.
- Lockout is per email, not per IP address. There is no password reset or email verification.
- Use HTTPS in the deployed site, and set CORS to the real frontend address.

## Tests

35 tests in `backend/tests/test_auth.py` (in-memory SQLite, no PostgreSQL needed). Run from the repo root:

    python -m pytest backend/tests/test_auth.py -q

They also run on GitHub in the "Auth tests (Member 1)" workflow.