# AI Company Simulator - Project Plan

## 1. Project Vision
Players create and grow a company. Version 1 is a simple company-building idle game. Future versions will evolve into an AI Company Simulator where players manage AI employees, AI advisors, and compete against AI competitors. Version 1 establishes the core economic engine and deployment pipeline.

## 2. MVP Scope
A playable, single-player (with global leaderboard) company-building game built by a solo developer working ~2 hours/day, deployed within 2 weeks.

## 3. Features Included
- Authentication (Supabase Auth)
- Company Creation
- Revenue Generation (Idle mechanic, Lazy Evaluation)
- Employee Hiring (Intern, Junior, Senior)
- Company Upgrades (Global Multiplier)
- Company Dashboard
- Leaderboard

## 4. Features Excluded
- AI Features, LLMs, Agents, Chat
- PvP, Trading, Clans, Social Features
- Events, Quests, Achievements, Notifications
- Payments, Admin Panels
- Complex employee individual records

## 5. User Flow
1. **Landing/Auth**: User signs up/logs in via Supabase.
2. **Onboarding**: User creates their company (assigns a name).
3. **Dashboard**: User sees their company dashboard.
4. **Action**: User hires employees or buys upgrades.
5. **Progression**: Revenue per minute increases; offline progress is calculated on return.
6. **Leaderboard**: User checks rank against all other companies.

## 6. Game Loop
Create Company → Hire Employees → Generate Revenue → Upgrade Company → Increase Company Value → Climb Leaderboard → Repeat.

## 7. Economy Design
**Employees:**
- Intern: Cost $100 | Revenue: $1 / minute
- Junior: Cost $500 | Revenue: $5 / minute
- Senior: Cost $2000 | Revenue: $15 / minute

**Upgrades:**
- Cost: `$5000 * upgrade_level`
- Multiplier: `1.0 + ((upgrade_level - 1) * 0.5)`

## 8. Revenue System
**Lazy Evaluation:** Revenue is calculated strictly on-demand. No cron jobs, workers, or queues.
**Triggers:** Loading the dashboard, performing a transaction, or fetching the leaderboard.
**Formula:**
`total_rate_per_min = (interns * 1 + juniors * 5 + seniors * 15) * Multiplier`
`minutes_elapsed = (current_time - last_updated) in minutes`
`new_cash = cash + (total_rate_per_min * minutes_elapsed)`
`company_value = new_cash + (total_employee_value + total_upgrade_value)`

## 9. Database Schema (Supabase PostgreSQL)
**Table: `companies`**
- `id` (UUID, PK)
- `user_id` (UUID, FK auth.users)
- `company_name` (Text)
- `cash` (Float, Default: 1000)
- `interns` (Int, Default: 0)
- `juniors` (Int, Default: 0)
- `seniors` (Int, Default: 0)
- `upgrade_level` (Int, Default: 1)
- `company_value` (Float, Default: 1000)
- `last_updated` (Timestamp)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

**Table: `transactions`**
- `id` (UUID, PK)
- `company_id` (UUID, FK companies.id)
- `action_type` (String: 'hire_intern', 'buy_upgrade', etc.)
- `amount` (Float)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

## 10. API Design (4 Endpoints)
### Leaderboard Note

Leaderboard accuracy does not need to be perfect in Version 1.

The goal is to provide users with a rough ranking of company value.

Optimization and perfectly accurate real-time ranking are postponed to future versions.

1. `POST /companies` (Create company)
2. `GET /companies/me` (Fetch state & lazy calculate revenue)
3. `POST /companies/me/transaction` (Buy employee/upgrade, lazy calculate, deduct cash)
4. `GET /leaderboard` (Fetch top 50 by dynamically evaluated `company_value` + pending offline revenue)

## 11. Backend Folder Structure (FastAPI)
```
backend/
├── main.py
├── database.py
├── models.py
├── schemas.py
├── dependencies.py
└── routers/
    ├── companies.py
    └── leaderboard.py
```

## 12. Frontend Folder Structure (Next.js)
```
frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── login/page.tsx
│   │   ├── dashboard/page.tsx
│   │   └── leaderboard/page.tsx
│   ├── components/
│   │   ├── dashboard-ui.tsx
│   │   ├── action-buttons.tsx
│   │   └── nav.tsx
│   └── lib/
│       ├── api.ts
│       └── supabase.ts
```

## 13. Environment Variables
**Frontend:**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_API_URL`

**Backend:**
- `DATABASE_URL`
- `SUPABASE_JWT_SECRET`

## 14. Development Roadmap (2 Weeks)
- **Week 1:** Setup Monorepo, Configure Supabase Auth, Build DB Schema, Implement FastAPI backend with lazy evaluation math.
- **Week 2:** Build Next.js Dashboard, Wire up API endpoints, Implement local frontend timer sync, Build Leaderboard UI, Deploy.

## 15. Deployment Plan
- **Frontend:** Vercel (Auto-deploy on `main` push)
- **Backend:** Render Web Service (FastAPI running via Uvicorn)
- **Database:** Supabase PostgreSQL

## 16. Future Version Ideas
- AI Advisors generating dynamic events.
- AI Employees with distinct personalities/traits.
- AI Competitors dynamically competing on the leaderboard.
- Inter-company trading (B2B).

## 17. Scope Creep Warnings
- Do not add real-time websockets; rely on page reloads/API calls.
- Do not build individual employee names/stats; stick to counters.
- Do not build an admin panel; manage via Supabase dashboard.

## 18. Definition of Done
The project is complete when a user can sign up on a public URL, create a company, wait offline to accumulate revenue, buy an upgrade, and see their dynamic rank on the global leaderboard.

---
APPROVED FOR IMPLEMENTATION