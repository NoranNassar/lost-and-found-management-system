# Sequence Diagrams

These diagrams show how the main features of FindIt work, from the user's action to the database and the C++ matching engine. They follow the code on `main`.

Participants: **Student/User** (browser), **React Frontend**, **FastAPI Backend**, **PostgreSQL**, and for matching the **Matching Service** (Python) and the **C++ Matching Engine** (pybind11). Solid arrows are requests; dashed arrows are responses; yellow notes are steps inside one component.

## Contents
- [1. Register, log in and log out](#1-register-log-in-and-log-out)
- [2. Report a lost or found item](#2-report-a-lost-or-found-item)
- [3. Browse and search items](#3-browse-and-search-items)
- [4. Find potential matches (C++ engine)](#4-find-potential-matches-c-engine)

## 1. Register, log in and log out

A student creates an account, logs in, and logs out. Passwords are stored only as bcrypt hashes. After 5 failed logins the email is locked for 5 minutes (HTTP 429). A successful login returns a JWT that lasts at most 3 hours; logging out stores the token's id in `revoked_tokens`, so the token cannot be used again.

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant F as React Frontend
    participant B as FastAPI Backend
    participant DB as PostgreSQL

    Note over S,DB: Register
    S->>F: Fill in name, email, password
    F->>B: POST /api/auth/register
    Note right of B: Validate input (email format, password rules)
    B->>DB: SELECT users WHERE email
    alt Email already registered
        B-->>F: 409 Conflict
        F-->>S: Show "account already exists"
    else New email
        Note right of B: Hash password (bcrypt)
        B->>DB: INSERT INTO users
        B-->>F: 201 Created (user)
        Note right of F: Log in automatically
    end

    Note over S,DB: Log in
    S->>F: Enter email and password
    F->>B: POST /api/auth/login
    B->>DB: SELECT login_attempts WHERE email
    alt Account locked (5 failed attempts)
        B-->>F: 429 Too Many Requests
        F-->>S: Show "try again later"
    else Not locked
        B->>DB: SELECT users WHERE email
        Note right of B: Verify password (bcrypt)
        alt Wrong email/password or inactive account
            B->>DB: Increase failed_count (lock after 5)
            B-->>F: 401 Unauthorized
            F-->>S: Show "incorrect email or password"
        else Correct
            B->>DB: DELETE login_attempts for this email
            Note right of B: Create JWT (expires within 3 hours)
            B-->>F: 200 OK (access_token)
            Note right of F: Save token in localStorage
            F->>B: GET /api/auth/me (Bearer token)
            B-->>F: 200 OK (user profile)
            F-->>S: Show name and Log out in navbar
        end
    end

    Note over S,DB: Log out
    S->>F: Click Log out
    F->>B: POST /api/auth/logout (Bearer token)
    B->>DB: INSERT INTO revoked_tokens (token id)
    B-->>F: 204 No Content
    Note right of F: Remove token from localStorage
    F-->>S: Back to Home as guest
```

PNG version: [`diagrams/1-auth.png`](diagrams/1-auth.png)

## 2. Report a lost or found item

A logged-in student submits a report. The backend verifies the token, validates the report (required fields, no future date, no extra fields such as `user_id` or `status`), and saves it with the `user_id` taken from the token, so nobody can create a report as someone else.

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant F as React Frontend
    participant B as FastAPI Backend
    participant DB as PostgreSQL

    S->>F: Open "Report an Item"
    alt Not logged in
        F-->>S: Redirect to Login page
    else Logged in
        F-->>S: Show report form
        S->>F: Fill in lost/found, name, category, color, location, date, description
        Note right of F: Enable Submit only when every field is filled
        S->>F: Click Submit
        F->>B: POST /api/items/ (form data + Bearer token)
        Note right of B: Decode and verify JWT
        B->>DB: Is the token revoked? Load the user
        alt Token invalid, expired or revoked
            B-->>F: 401 Unauthorized
            Note right of F: Log out automatically
            F-->>S: Redirect to Login page
        else Valid user
            Note right of B: Validate report (required fields, no future date, no extra fields)
            alt Invalid report
                B-->>F: 422 Unprocessable Entity (error message)
                F-->>S: Show the error above the form
            else Valid report
                B->>DB: INSERT INTO items (user_id from token, status = active)
                DB-->>B: New item row
                B-->>F: 201 Created (item)
                F-->>S: Go to Dashboard
            end
        end
    end
```

PNG version: [`diagrams/2-report.png`](diagrams/2-report.png)

## 3. Browse and search items

Anyone can browse active reports with a keyword, filters, sorting and paging. `%` and `_` in the search text are escaped, so they are searched for literally.

```mermaid
sequenceDiagram
    autonumber
    actor U as User (guest or student)
    participant F as React Frontend
    participant B as FastAPI Backend
    participant DB as PostgreSQL

    U->>F: Open "Browse Items"
    U->>F: Type a keyword, pick filters, sort, page
    F->>B: GET /api/items/?keyword=&report_type=&category=&color=&location=&date_from=&date_to=&sort=&page=&limit=
    Note right of B: Validate query parameters
    alt Invalid (e.g. date_from after date_to, bad report_type)
        B-->>F: 400 / 422 error
        F-->>U: Show error message
    else Valid
        Note right of B: Escape % and _ in search text
        B->>DB: SELECT active items WHERE title/description ILIKE keyword AND filters ORDER BY date LIMIT/OFFSET
        DB-->>B: Matching items
        B-->>F: 200 OK (list of items)
        F-->>U: Show item cards and paging buttons
    end
```

PNG version: [`diagrams/3-browse.png`](diagrams/3-browse.png)

## 4. Find potential matches (C++ engine)

For an active report, the backend loads the active reports of the opposite type and passes them to the C++ matching engine through pybind11. The engine scores each pair (category 25%, color 15%, description 30%, location 15%, date 15%), keeps scores of 50 or more, and returns the top 5 with a score per field.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant F as React Frontend
    participant B as FastAPI Backend
    participant DB as PostgreSQL
    participant MS as Matching Service (Python)
    participant E as C++ Matching Engine (pybind11)

    U->>F: Click "Find Potential Matches" on a report
    F->>B: GET /api/items/{id}/matches
    B->>DB: SELECT item WHERE id AND status = active
    alt Item not found or not active
        B-->>F: 404 Not Found
        F-->>U: Show "item not found"
    else Item found
        B->>DB: SELECT active items of the opposite type (lost vs found)
        DB-->>B: Candidate items
        B->>MS: find_matches(item, candidates)
        Note right of MS: Load matching_module (built C++ engine)
        MS->>E: Convert reports to C++ Item objects
        MS->>E: MatchingEngine.find_matches(item, candidates)
        loop For each candidate
            Note over E: Score category 25%, color 15%, description 30%, location 15%, date 15%
        end
        Note over E: Keep scores >= 50, sort high to low, take top 5
        E-->>MS: MatchResult list (score, label, score per field)
        MS-->>B: Matches as dictionaries
        B-->>F: 200 OK (matches with score breakdown)
        F-->>U: Show matches, e.g. "Leather Wallet 80% - High Potential Match"
    end
```

PNG version: [`diagrams/4-matching.png`](diagrams/4-matching.png)
