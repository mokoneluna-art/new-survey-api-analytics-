# Ore's Baked Goods — Survey + Analytics Backend

This is a small Express + PostgreSQL backend that:
- Serves `suv.html` (the survey) and `analytics.html` (the dashboard) as static pages
- Implements `POST /api/survey` to save each submission
- Implements `GET /api/analytics` (aggregated counts + suggestions) used by the dashboard's pie charts
- Implements `GET /api/submissions` (raw rows) used by the dashboard's table

## Deploying on Render (step by step)

### 1. Create the Postgres database
1. In the Render dashboard: **New +** → **PostgreSQL**
2. Give it a name (e.g. `bakery-survey-db`), pick a region, create it
3. Wait for it to become "Available"

### 2. Create the Web Service
1. Push this folder to a GitHub/GitLab repo (or use Render's "Deploy from Git" with this code)
2. In the Render dashboard: **New +** → **Web Service**
3. Connect your repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment**, add an environment variable:
   - **Key:** `DATABASE_URL`
   - **Value:** the "Internal Database URL" from your Postgres instance (Render shows this on the database's info page — use the *Internal* one since both services live on Render)
6. Deploy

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
Then open http://localhost:3000

## Files
- `server.js` — Express app + all API routes
- `schema.sql` — table definition, auto-applied on startup
- `public/suv.html` — the survey (fixed the stylesheet path so it now correctly points to `suv.css`)
- `public/analytics.html` — the dashboard, now rendering a pie chart per question via Chart.js (loaded from CDN) in addition to the raw responses table and suggestions list
- `public/suv.css` — unchanged
