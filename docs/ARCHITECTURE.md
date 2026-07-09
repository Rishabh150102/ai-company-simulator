# System Architecture

## Table of Contents
1. [High-Level Overview](#high-level-overview)
2. [Folder Structure](#folder-structure)
3. [Request Flow](#request-flow)
4. [Revenue Engine](#revenue-engine)
5. [Authentication Flow](#authentication-flow)
6. [Design Decisions](#design-decisions)

## High-Level Overview

The AI Company Simulator is built on a modern, decoupled architecture consisting of the following key components:

- **Next.js Frontend**: A React-based web application providing a responsive dashboard and landing page, utilizing Tailwind CSS and a custom cyberpunk aesthetic.
- **FastAPI Backend**: A high-performance Python backend handling business logic, transaction validation, and leaderboard serving.
- **Supabase Auth**: A managed authentication service handling secure sign-ups, logins, and JWT token issuance.
- **PostgreSQL Database**: A robust relational database (hosted via Supabase) storing company states and immutable transaction logs.
- **Leaderboard**: A globally synced ranking system pulling from dynamically calculated company valuations.
- **Revenue Engine**: A backend mathematical system using lazy evaluation to calculate offline and online revenue without requiring heavy background cron jobs.

## Folder Structure

### Backend

The backend is built with FastAPI and follows a modular structure:
- `routers/`: Contains API endpoints grouped by resource (e.g., `companies.py`, `leaderboard.py`).
- `services.py`: The core business logic layer. Handles math for revenue evaluation and transaction processing.
- `models.py`: SQLAlchemy ORM definitions for mapping Python classes to PostgreSQL tables.
- `schemas.py`: Pydantic models for data validation, serialization, and typing of API requests/responses.
- `dependencies.py`: FastAPI dependency injection functions, primarily used for JWT validation and database session management.
- `database.py`: Configuration for the SQLAlchemy engine and PostgreSQL connection pool.
- `config.py`: Environment variable loading and configuration management.

### Frontend

The frontend is a Next.js App Router project:
- `src/app/`: Contains the file-system based routing pages (`page.tsx`, `login/page.tsx`, `dashboard/page.tsx`, `leaderboard/page.tsx`).
- `src/components/`: Reusable React components (e.g., `dashboard-ui.tsx`, `action-buttons.tsx`, `nav.tsx`).
- `src/lib/`: Core utilities, including the `api.ts` fetch wrapper and `supabase.ts` client initialization.

## Request Flow

A typical data interaction (e.g., loading the dashboard) follows this path:

```text
Browser
↓
Next.js (React Client-Side Fetch)
↓
API (fetchAPI wrapper attaching JWT)
↓
FastAPI (dependencies.py validates JWT)
↓
Services (services.py calculates lazy revenue)
↓
Database (PostgreSQL / SQLAlchemy reads/writes)
↓
Response (Pydantic schema returned to Browser)
```

## Revenue Engine

The core economic engine of the game is driven by mathematical lazy evaluation rather than constant server polling.

- **Lazy Evaluation**: Revenue is calculated strictly on-demand. When a user requests their company state, the server calculates how much time has passed since `last_updated` and grants the cash in one chunk.
- **Offline Revenue**: Because of lazy evaluation, the game naturally supports offline progression. If a user logs out for a week, the next time they load the dashboard, the backend calculates 7 days worth of revenue instantly.
- **Transactions**: Every purchase (e.g., hiring an intern, buying a cluster upgrade) triggers an evaluation *before* the transaction is processed, ensuring the user has the accurate funds before deduction.
- **Company Value Calculation**: The total value of the company is natively calculated on backend changes. `company_value = cash + total_employee_value + total_upgrade_value`.

## Authentication Flow

Authentication is strictly decoupled and utilizes asymmetric JWT validation.
1. The user logs in via Supabase Auth on the frontend.
2. Supabase issues a JWT (JSON Web Token).
3. The frontend stores this token and attaches it as a `Bearer` token in the `Authorization` header of API requests.
4. FastAPI intercepts the request via `dependencies.py` (`HTTPBearer`).
5. FastAPI downloads Supabase's public keys via JWKS (`/.well-known/jwks.json`).
6. The JWT is validated using the `ES256` signature algorithm. If valid, the user's UUID is extracted and passed to the router.

## Design Decisions

- **Lazy Evaluation over Cron Jobs**: Chosen to drastically reduce database I/O and server costs. Running a cron job for thousands of users every minute is expensive; lazy evaluation scales infinitely.
- **FastAPI over Node.js**: Chosen for strict Pydantic typing, ease of mathematical modeling, and robust integration with SQLAlchemy.
- **Next.js over Vanilla React**: Chosen for seamless routing and future-proofing for potential Server-Side Rendering (SSR) optimizations.
- **Supabase**: Chosen to provide an out-of-the-box, secure authentication layer and scalable PostgreSQL instance without requiring manual DevSecOps overhead.
