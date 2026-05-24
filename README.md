# Momentum — Habit & Goal Tracker

Focused MVP: **habits**, **goals**, **today dashboard**, and **weekly analytics** — built with production-minded patterns (not the full 22-module plan).

## What's included

- Email/password auth with **httpOnly JWT cookies** + refresh flow
- Habit CRUD, one-tap check-in, timezone-aware streaks, rest days
- Separate `HabitCompletion` records (scalable vs `completedDates[]` on habit docs)
- Goals with milestones and auto progress %
- Dashboard productivity score + rule-based insights (no LLM)
- Weekly chart + activity heatmap
- Dark / light / system theme, mobile-first layout

## What's intentionally deferred

AI, gamification, Pomodoro, full planner, calendar sync, push notifications, OAuth, billing.

## Prerequisites

- Node.js 18+
- MongoDB — pick one:
  - **Docker:** `docker compose up -d` (uses `docker-compose.yml`)
  - **Atlas:** free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) → paste URI into `server/.env`

## Quick start

### 1. Backend

```bash
cd server
cp .env.example .env
# Edit MONGO_URI if needed
npm install
npm run dev
```

Server: http://localhost:5000

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

App: http://localhost:5173 (API proxied to backend)

## Environment

**server/.env**

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Min 32 chars in production |
| `JWT_REFRESH_SECRET` | Min 32 chars in production |
| `CLIENT_URL` | Frontend origin (CORS) |
| `PORT` | Default 5000 |

**client/.env** (optional)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Leave empty to use Vite proxy in dev |

## API overview

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/habits` | List habits + streaks |
| POST | `/api/habits/checkin` | Toggle completion |
| GET | `/api/goals` | List goals |
| GET | `/api/analytics/dashboard` | Today stats |
| GET | `/api/analytics/weekly` | 7-day chart |
| GET | `/api/analytics/heatmap` | 12-week activity |

## Deploy to production

**Full walkthrough:** [DEPLOY.md](./DEPLOY.md) (Atlas → Render/Railway → Vercel).

| Platform | Purpose | Config file |
|----------|---------|-------------|
| MongoDB Atlas | Database | — |
| Render | API (default) | `render.yaml` |
| Railway | API (alt) | `server/railway.toml` |
| Vercel | React app | `client/vercel.json` |

Production uses HTTPS cookies (`secure` + `sameSite: none`). Set `CLIENT_URL` on the API to your Vercel URL.

## Project structure

```
habit-tracker/
├── client/     React + Vite + Tailwind + React Query
└── server/     Express + MongoDB + JWT cookies
```

## License

MIT — use freely for learning and portfolio projects.
