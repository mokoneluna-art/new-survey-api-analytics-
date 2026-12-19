# Ore's Baked Goods Survey & Analytics — Node.js / Express + PostgreSQL

This folder is the **Node.js / Express + PostgreSQL** implementation of Ore's Baked Goods Survey & Analytics app.

**Java Spring Boot counterpart:** [mokoneluna-art/api-analytics-for-survey](https://github.com/mokoneluna-art/api-analytics-for-survey)

## Stack

- Node.js 18+ (`package.json` `engines`)
- Express 4 (`express`)
- PostgreSQL via `pg`
- Static HTML/CSS pages in `public/`, with Chart.js loaded from a CDN on the dashboard

## What this app does

- Serves `suv.html` (the survey) at `/` and `analytics.html` (the dashboard) as static pages
- Implements `POST /api/survey` to save each submission
- Implements `GET /api/analytics` (aggregated counts + suggestions) used by the dashboard's pie charts
- Implements `GET /api/submissions` (raw rows, oldest first) used by the dashboard's table

The survey collects six multiple-choice answers (`step1`–`step6`) plus optional free-text `suggestions`. Submissions are stored in a `submissions` table.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Survey page (`public/suv.html`) |
| `POST` | `/api/survey` | Save a submission (`step1`–`step6`, `suggestions`) |
| `GET` | `/api/analytics` | Totals, per-question counts, and suggestion text |
| `GET` | `/api/submissions` | Raw submission rows |

## Deploying on Render (step by step)

The Node app lives in this `bakery-survey/` directory. When connecting the GitHub repo, set Render's **Root Directory** to `bakery-survey`.

### 1. Create the Postgres database
1. In the Render dashboard: **New +** → **PostgreSQL**
2. Give it a name (e.g. `bakery-survey-db`), pick a region, create it
3. Wait for it to become "Available"

### 2. Create the Web Service
1. Connect this GitHub repo
2. In the Render dashboard: **New +** → **Web Service**
3. Settings:
   - **Root Directory:** `bakery-survey`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Under **Environment**, add an environment variable:
   - **Key:** `DATABASE_URL`
   - **Value:** the "Internal Database URL" from your Postgres instance (Render shows this on the database's info page — use the *Internal* one since both services live on Render)
5. Deploy

The app calls `initDb()` on startup, which runs `schema.sql` and creates the `submissions` table automatically if it doesn't exist yet — no manual migration step needed.

### 3. Test it
- Visit your service's URL → you'll land on the survey (`suv.html`)
- Submit a test response
- Visit `/analytics.html` → you should see the total count go up, a pie chart per question, and your test entry in the raw table

## Local development

```bash
npm install
export DATABASE_URL=postgres://user:password@localhost:5432/bakery
npm start
```

The server listens on `PORT` when that variable is set, otherwise port `3000`. Then open http://localhost:3000

## Files

- `server.js` — Express app + all API routes
- `package.json` — Node dependencies (`express`, `pg`) and `npm start`
- `schema.sql` — `submissions` table definition, auto-applied on startup
- `public/suv.html` — the survey (stylesheet path points to `suv.css`)
- `public/analytics.html` — the dashboard, rendering a pie chart per question via Chart.js (loaded from CDN) in addition to the raw responses table and suggestions list
- `public/suv.css` — shared survey and dashboard styles
