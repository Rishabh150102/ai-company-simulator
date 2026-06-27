# Project Progress

## Step 1: Project Foundation (Completed)

### Backend (FastAPI)
- [x] Initialized FastAPI project structure.
- [x] Configured Python dependencies (`requirements.txt`).
- [x] Set up environment configuration mapping (`.env.example` and `config.py`).
- [x] Set up PostgreSQL database connection engine (`database.py`).
- [x] Set up Dependency Injection for database sessions (`dependencies.py`).
- [x] Stubbed out `models.py` and `schemas.py`.
- [x] Created router structure (`companies.py`, `leaderboard.py`, `health.py`).
- [x] Fixed startup crash by removing synchronous `create_all` execution on dummy credentials.

### Frontend (Next.js)
- [x] Initialized Next.js App Router project (`frontend/`).
- [x] Configured TypeScript and Tailwind CSS natively.
- [x] Created Supabase client setup (`src/lib/supabase.ts`).
- [x] Created backend API communication client (`src/lib/api.ts`).
- [x] Set up base root layout and navigation component (`src/app/layout.tsx`, `src/components/nav.tsx`).
- [x] Created Landing page (`src/app/page.tsx`).
- [x] Created placeholder pages for Login, Dashboard, and Leaderboard.
- [x] Prepared Dashboard UI components (`src/components/dashboard-ui.tsx`, `src/components/action-buttons.tsx`).

## Step 2: Database Models & Schemas (Completed)

### Backend Models (`backend/models.py`)
- [x] Created `Company` SQLAlchemy model with UUID primary keys and proper indexes.
- [x] Created `Transaction` SQLAlchemy model.
- [x] Mapped One-to-Many relationships with Cascade Deletion (`cascade="all, delete-orphan"`).
- [x] Ensured timestamps use `DateTime(timezone=True)` for secure UTC cross-service synchronization.

### Pydantic Schemas (`backend/schemas.py`)
- [x] Defined `CompanyCreate` and `CompanyResponse`.
- [x] Defined `TransactionRequest` and `TransactionResponse`.
- [x] Defined `LeaderboardEntry`.
- [x] Replaced legacy `orm_mode` with Pydantic v2 `ConfigDict(from_attributes=True)`.

## Step 3: Revenue Engine & Core API (Completed)

### Business Logic Layer (`backend/services.py`)
- [x] Implemented `update_offline_revenue()` applying the core game loop formula for lazy evaluation.
- [x] Implemented `process_transaction()` dynamically verifying costs for hiring and upgrades based on the model state.
- [x] Automatically re-calculate `company_value` natively on backend changes.
- [x] Integrated automated `Transaction` row insertion per action.

### Endpoints & Routing (`backend/routers/companies.py`)
- [x] Implemented `POST /companies`.
- [x] Implemented `GET /companies/me` acting as the lazy-evaluation trigger on load.
- [x] Implemented `POST /companies/me/transaction` for securely processing purchases.
- [x] Added `get_current_user_id` dependency mock bridging `X-User-Id` header to secure UUID validations.

## Security, Hardening & Cleanup Pass (Completed)

- [x] **Uniqueness Constraint Relaxed:** Allowed multiple users to use the same company name (Removed `unique=True` and manual existence checks).
- [x] **Transaction Security Hardened:** Client-submitted `amount` removed from `TransactionRequest`; the server natively enforces all cost deduction calculations.
- [x] **Database Optimization:** Revenue engine optimized to discard sub-cent fractional lazy-evaluations on rapid GET requests, saving tremendous database I/O costs.
- [x] **Fractional Cash Leak Patched:** Engineered a `force=True` bypass to ensure timestamp advancement bugs caused by SQLAlchemy `onupdate` behavior don't secretly drain fractions of pennies during heavy transaction loops.

## Step 4: Frontend UI & Gameplay Loop (Completed)

- [x] Implemented Company Creation flow on the landing page, handling redirection and API POST seamlessly.
- [x] Built the Dashboard UI to fetch, display, and auto-refresh the current company state and employee counts.
- [x] Connected dynamic Action Buttons (`hire_intern`, `hire_junior`, `hire_senior`, `buy_upgrade`) with server-side validation correctly returning "Insufficient funds".
- [x] Engineered a local Live Cash Ticker `setInterval` visually ticking up cash and company value seamlessly in sync with the backend's lazy-evaluation mathematical rates.

## Step 5: Leaderboard V1 (Completed)

- [x] Added `GET /leaderboard` backend endpoint returning top 50 companies sorted natively by `company_value`.
- [x] Built `/leaderboard` Next.js page mapping out a responsive table with bidirectional routing to the Dashboard.

## Step 6: Production Authentication & Cloud Database Migration (Completed)

- [x] Removed temporary local dummy `X-User-Id` authentication mechanism.
- [x] Built `/login` frontend page securely executing Supabase `signUp` and `signInWithPassword` flows.
- [x] Hardened backend `dependencies.py` to intercept and validate `Authorization: Bearer` tokens via `HTTPBearer`.
- [x] Successfully implemented advanced asymmetric `ES256` signature verification by securely downloading Supabase public keys via JWKS (`/.well-known/jwks.json`).
- [x] Replaced local SQLite `game.db` with live Supabase PostgreSQL connection strings.
- [x] Verified full SQLAlchemy generic `Uuid` model compatibility and auto-generated `companies` and `transactions` tables seamlessly in the cloud.

## Step 7: Pre-Deployment Audit & Hardening (Completed)

- [x] **Race Condition / Double-Spend Patched:** Implemented strict PostgreSQL row-level locking (`with_for_update().populate_existing()`) in the transaction engine to prevent concurrent requests from duplicating purchases.
- [x] **Production CORS Configuration:** Replaced hardcoded localhost origins with a dynamic `FRONTEND_URL` environment variable, strictly defining permitted HTTP methods and headers for Vercel/Render integration.
- [x] **Repository Cleanup:** Hardened the root `.gitignore` to prevent sensitive credentials, local `.sqlite` databases, logs, and heavy `.venv`/`node_modules` folders from leaking into version control.

## Next Steps (Ready for Deployment)
- Deploy frontend to Vercel and attach production Supabase environment variables.
- Deploy FastAPI backend to Render and attach Supabase Cloud Connection strings (`DATABASE_URL`, `SUPABASE_JWT_SECRET`, `FRONTEND_URL`).
- Perform final production end-to-end smoke test.
