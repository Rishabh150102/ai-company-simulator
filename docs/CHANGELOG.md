# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [v1.1.0] - Polish & User Experience

### Added
- Fully responsive layout ensuring perfect presentation from 1920px Desktop to 375px Mobile.
- Touch target optimization (`min-h-[44px]`) for mobile inputs.
- Cyberpunk dark theme applied to the Leaderboard.
- Horizontal scrolling container (`overflow-x-auto`) for the mobile leaderboard table.

### Changed
- Dashboard layout dynamically snaps from a horizontal grid to stacked cards on narrow screens.
- Login screen padding and input constraints dynamically scale for mobile friendliness.

## [v1.0.0] - Minimum Viable Product

### Added
- Core lazy-evaluation mathematical engine for seamless offline revenue generation.
- Complete Company progression system (Hire Interns, Juniors, Seniors, Upgrade Clusters).
- Dynamic Global Leaderboard ranking the top 50 companies natively by computed value.
- Next.js responsive dashboard featuring a live-updating local cash ticker.
- Supabase Authentication integration (Sign Up, Log In).
- Fast and secure FastAPI backend using Pydantic schemas and UUID integration.
- Remote PostgreSQL database connection integration.

### Security
- Asymmetric JWT Validation (ES256) referencing Supabase JWKS logic to protect API endpoints.
- Robust Row-Level Locking (`with_for_update`) to prevent concurrent double-spend attacks during fast transactions.
- Re-architected transaction system to enforce server-side cost calculation (removed client-side `amount` manipulation).
- Fractional cash-leak patched during heavy request loads.
- Strict CORS verification utilizing environment variables for Vercel/Render integration.
