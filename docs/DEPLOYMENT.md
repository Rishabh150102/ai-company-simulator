# Deployment Guide

## Table of Contents
1. [Project Requirements](#project-requirements)
2. [Environment Variables](#environment-variables)
3. [Running Locally](#running-locally)
4. [Deployment Strategies](#deployment-strategies)
5. [Troubleshooting](#troubleshooting)

## Project Requirements

- **Python**: 3.11+
- **Node.js**: 18+ (20+ recommended)
- **Database**: PostgreSQL (via Supabase)

## Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL="postgresql://user:password@host:port/postgres"
SUPABASE_JWT_SECRET="your_project_jwt_secret"
FRONTEND_URL="http://localhost:3000"
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your_anon_key"
NEXT_PUBLIC_API_URL="http://localhost:8000"
```

## Running Locally

1. **Database Setup**
   - Create a Supabase project.
   - Obtain the DB connection string, JWT secret, and anon key.
   
2. **Backend Setup**
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate  # or .venv\Scripts\activate on Windows
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Deployment Strategies

### 1. Supabase (Database & Auth)
- Database schema generation is handled dynamically by SQLAlchemy on first backend boot.
- *Note:* Supabase provides both a direct connection (port `5432`) and a Pooler connection (port `6543`). Use the **Direct Connection** (`5432`) or append `?pgbouncer=true` if using the Pooler.

### 2. Vercel (Frontend)
- Connect your GitHub repository to Vercel.
- Set the Root Directory to `frontend/`.
- Add all `NEXT_PUBLIC_*` variables in the Vercel dashboard.
- Deploy. Vercel handles the Next.js App Router seamlessly.

### 3. Render (Backend)
- Connect your GitHub repository to Render.
- Create a new "Web Service".
- Set Root Directory to `backend/`.
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Add `DATABASE_URL`, `SUPABASE_JWT_SECRET`, and `FRONTEND_URL` (set to your Vercel URL).

## Troubleshooting

### CORS Errors
- **Symptom**: Frontend console says "blocked by CORS policy".
- **Fix**: Ensure your backend's `FRONTEND_URL` environment variable exactly matches your deployed Vercel URL (with no trailing slash, e.g., `https://my-game.vercel.app`).

### JWT Verification Fails (`401 Unauthorized`)
- **Symptom**: Can't create companies or fetch dashboard.
- **Fix**: Ensure `SUPABASE_JWT_SECRET` in the backend exactly matches the JWT secret in your Supabase Dashboard (Settings > API).

### Database Connection Issues
- **Symptom**: Backend crashes on startup with `psycopg2.OperationalError`.
- **Fix**: Check if your Supabase network is restricting connections. If using the connection pooler, ensure SQLAlchemy is configured for pgbouncer (`?pgbouncer=true` in the connection string) or switch to the direct port `5432`.
