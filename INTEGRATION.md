# Member 1 auth module - how to merge into the team repo

Everything here is NEW files only. Nothing from teammates is overwritten.
Copy `backend/` and `frontend/` from this folder into the root of the cloned repo (merge folders).

## 1. Git
    git clone https://github.com/NoranNassar/lost-and-found-management-system.git
    cd lost-and-found-management-system
    git fetch --all
    git checkout -b feature/auth origin/feature/search   # has database.py + main.py
    # copy the files in, then:
    git add backend frontend
    git commit -m "Add authentication: register, login, logout, JWT, protected routes, React pages"
    git push -u origin feature/auth
Open the Pull Request after feature/search is merged into main (or set its base to feature/search).

## 2. Two small edits in files owned by teammates (ask them, or do it in the PR)
backend/main.py (Member 3):
    from .routers import auth          # use `from backend.routers import auth` if main.py uses absolute imports
    app.include_router(auth.router)
    # CORS must allow your React origin and the Authorization header.
Alembic (Member 2): import `backend.models.user` (User, RevokedToken) in alembic/env.py,
then: alembic revision --autogenerate -m "add users and revoked_tokens" && alembic upgrade head
Item should have: owner_id = ForeignKey("users.id").

## 3. Environment
Append backend/env.example.auth.txt to .env.example, copy to .env, set a real SECRET_KEY (32+ chars).
Add bcrypt, PyJWT, pydantic[email] to the project requirements (see requirements-auth.txt).

## 4. Test (from the repo root)
    pip install -r backend/requirements-auth.txt pytest httpx
    pytest backend/tests/test_auth.py -q

## 5. For teammates
Protect an endpoint:  `user: User = Depends(get_current_user)`   (from backend.core.deps)
Use `user.id` for ownership checks on reports.
React: wrap the app in <AuthProvider>; use <ProtectedRoute/> and <GuestRoute/>; navbar uses `const { user, logout } = useAuth()`.
Routes expected: /login, /register, /dashboard.
