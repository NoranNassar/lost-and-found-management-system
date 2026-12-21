# FindIt — Lost and Found Management System

FindIt is a web application that helps students report lost and found items, search existing reports, and discover potential matches using a C++ matching engine.

## Features

- User registration, login and secure authentication.
- Lost and found item reporting.
- Keyword search, filtering, sorting and pagination.
- Student dashboard and report statistics.
- Suggested matches with similarity scores.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL, SQLAlchemy, Alembic |
| Matching | C++17, CMake, pybind11 |
| Testing | Pytest, Vitest |
| CI | GitHub Actions |

## Installation

### 1. Prerequisites

Install [Git](https://git-scm.com/downloads), [Python 3.12](https://www.python.org/downloads/), [Node.js 22.12+](https://nodejs.org/en/download), [PostgreSQL](https://www.postgresql.org/download/), [CMake](https://cmake.org/download/) and a C++17 compiler (Visual Studio Build Tools with Desktop development with C++ on Windows).

### 2. Clone the repository

```bash
git clone https://github.com/NoranNassar/lost-and-found-management-system.git
cd lost-and-found-management-system
```

### 3. Install backend dependencies

Windows (PowerShell):

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

macOS/Linux:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
```

```bash
python -m pip install -r backend/requirements-dev.txt pybind11
```

### 4. Configure PostgreSQL

Start PostgreSQL, open SQL Shell (psql) or pgAdmin, and execute these statements as a database administrator (once):

```sql
CREATE ROLE lost_found_user WITH LOGIN PASSWORD 'YOUR_PASSWORD';
CREATE DATABASE lost_and_found OWNER lost_found_user;
```

Create a file named `.env` in the repository root using `.env.example` as a template.

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lost_and_found
DB_USER=lost_found_user
DB_PASSWORD=YOUR_PASSWORD
SECRET_KEY=YOUR_GENERATED_SECRET
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

Use your actual database password. Generate a secret key with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Replace `YOUR_GENERATED_SECRET` with the output. Never commit `.env` to GitHub.

Run the database migrations from the repository root:

```bash
python -m alembic upgrade head
```

Optional: populate the local database with sample reports.

```bash
python -m backend.scripts.seed_data
```

### 5. Build the C++ matching engine

From the repository root, with the virtual environment activated:

Windows (PowerShell):

```powershell
$buildDir = Join-Path (Get-Location).Path "matching_engine/build"
cmake -S matching_engine -B matching_engine/build "-Dpybind11_DIR=$(python -m pybind11 --cmakedir)" "-DPython_EXECUTABLE=$(python -c 'import sys; print(sys.executable)')" "-DCMAKE_BUILD_TYPE=Release" "-DCMAKE_LIBRARY_OUTPUT_DIRECTORY_RELEASE=$buildDir" "-DCMAKE_RUNTIME_OUTPUT_DIRECTORY_RELEASE=$buildDir"
cmake --build matching_engine/build --config Release
```

macOS/Linux:

```bash
cmake -S matching_engine -B matching_engine/build -DCMAKE_BUILD_TYPE=Release -Dpybind11_DIR="$(python -m pybind11 --cmakedir)" -DPython_EXECUTABLE="$(python -c 'import sys; print(sys.executable)')"
cmake --build matching_engine/build --config Release
```

## Run the Application

Keep PostgreSQL running and open two terminals.

**Terminal 1 — Backend** (repository root, virtual environment activated):

```bash
python -m uvicorn backend.main:app --reload
```

**Terminal 2 — Frontend** (starting from the repository root):

```bash
cd frontend
npm ci
npm run dev
```

| Service | URL |
|---|---|
| Website | [http://localhost:5173](http://localhost:5173) |
| Backend | [http://127.0.0.1:8000](http://127.0.0.1:8000) |
| API documentation | [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) |

The frontend connects to the local backend by default. For a different backend, set `VITE_API_URL` in `frontend/.env.local` and configure the backend's `CORS_ORIGINS`.

## Testing

Backend and Python/C++ integration (from the root):

```bash
python -m pytest backend/tests -v
python test_matching_service.py
```

C++ tests (after building):

```powershell
# Windows
.\matching_engine\build\matching_tests.exe
```

```bash
# macOS/Linux
./matching_engine/build/matching_tests
```

Frontend (from the root):

```bash
cd frontend
npm test -- --run
npm run build
```

Automated checks run through [GitHub Actions](https://github.com/NoranNassar/lost-and-found-management-system/actions).

## Project Structure

```text
lost-and-found-management-system/
├── backend/           # FastAPI, database, APIs and tests
├── frontend/          # React application
├── matching_engine/   # C++ algorithms and Python bindings
├── docs/              # API documentation
├── .github/workflows/ # CI workflows
├── .env.example
├── alembic.ini
├── Dockerfile
└── README.md
```

## Documentation

- [Authentication API](docs/AUTH.md)
- [Search and Filtering API](SEARCH_API.md)
- [Authentication Integration](INTEGRATION.md)

## Team

| Member | Responsibility |
|---|---|
| Maria | Authentication and Security |
| Dai | Report Management and Database |
| Noran | Search, Filtering and Backend |
| Rahik | C++ Matching Engine |
| Judy | Dashboard, Frontend and Deployment |
