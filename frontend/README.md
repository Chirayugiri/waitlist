# REVVAULT — Launch Waitlist Website

A dark, editorial waitlist website inspired by **pbmaxxing.com**, built with **React + TypeScript + Tailwind CSS + GSAP**, a full-viewport **animated HTML5 canvas aura background**, **FastAPI + SQLAlchemy + Pydantic v2**, and **Supabase PostgreSQL** for persistent storage.

---

## Architecture

```text
waitlist/
├── frontend/                  # Vite + React + TypeScript + Tailwind + GSAP
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── animations/        # GSAP ScrollTrigger + magnetic hover helpers
│   │   ├── components/        # Reusable UI (WaitlistForm, modals, preview, buttons)
│   │   ├── config/site.ts     # Single source of truth for copy, brand, links
│   │   ├── hooks/             # Live DB count hook + sticky header state
│   │   ├── sections/          # Navbar, Hero, Benefits, How It Works, Final CTA, Footer
│   │   ├── services/api.ts    # Typed REST API client with structured error parsing
│   │   ├── types/             # Shared TypeScript interfaces
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── backend/                   # FastAPI REST API + SQLAlchemy ORM
│   ├── app/
│   │   ├── api/waitlist.py    # /api/health, /api/waitlist, /api/waitlist/count
│   │   ├── core/              # Structured logging, error handlers, rate limiter
│   │   ├── database/          # Engine, pool config, session dependency
│   │   ├── models/            # SQLAlchemy WaitlistEntry model
│   │   ├── schemas/           # Pydantic v2 request/response validation
│   │   ├── services/          # Concurrency-safe registration logic
│   │   ├── config.py          # Environment config + Supabase PostgreSQL URL normalization
│   │   └── main.py            # App factory, CORS, lifespan schema init
│   ├── migrations/
│   │   ├── 001_create_waitlist.sql
│   │   ├── 002_add_waist_size.sql
│   │   └── 003_restrict_waist_sizes.sql
│   ├── tests/
│   │   └── test_waitlist_api.py
│   ├── .env.example
│   ├── render.yaml
│   └── requirements.txt
└── README.md
```

---

## Customizing Brand & Copy

Edit **[frontend/src/config/site.ts](frontend/src/config/site.ts)** to change:
- Brand name, legal name, contact email, and `Coming Soon` status badge
- Hero announcement badge, headline, supporting description, and CTA labels
- Benefit cards, 3-step process copy, social links, and Privacy Policy sections
- Role / interest dropdown options (mirror any changes in `ALLOWED_INTERESTS` in `backend/app/schemas/waitlist.py`)

---

## 1. Cloud Database Setup (Free Tier)

### Supabase PostgreSQL
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`backend/migrations/001_create_waitlist.sql`](backend/migrations/001_create_waitlist.sql) for a new database. For a database that has already run migrations 001 and 002, run [`backend/migrations/003_restrict_waist_sizes.sql`](backend/migrations/003_restrict_waist_sizes.sql) to allow only 26, 28, 30, 32, 34, or 36 inches.
   - Creates the `waitlist` table with `UUID` primary key, unique lowercase email index, status check constraint, and enables **Row Level Security (RLS)** so the public anon API cannot access registrant rows.
3. In **Connect**, copy the **Session pooler** connection string (recommended for the long-lived SQLAlchemy sessions used by this API). Use the URI exactly as shown, including `sslmode=require`.
4. Put the connection URI in `backend/.env` as `DATABASE_URL`. Keep this secret server-side; never add it to frontend environment variables.

> `backend/app/config.py` automatically normalizes Supabase's `postgres://` and `postgresql://` URLs to `postgresql+psycopg://` (psycopg v3).

---

## 2. Local Development

### Quick Start (Single Command)

```bash
./run.sh
```

`run.sh` checks prerequisites, creates the Python virtualenv and installs dependencies if missing, starts both FastAPI (`http://127.0.0.1:8000`) and Vite (`http://127.0.0.1:5173`), and stops both cleanly on `Ctrl+C`.

- If `backend/.env` exists, it uses your configured Supabase `DATABASE_URL`.
- If `backend/.env` does not exist yet, it falls back temporarily to `backend/waitlist_dev.db` (SQLite) so you can run the app immediately.
- Override ports anytime with `BACKEND_PORT=8080 FRONTEND_PORT=5174 ./run.sh`.

### Manual Setup

#### Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env and set DATABASE_URL to your Supabase Session pooler URI
# Replace ADMIN_USERNAME and ADMIN_PASSWORD with unique, strong credentials

uvicorn app.main:app --reload --port 8000
```

- API docs (dev/staging only): `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/api/health`

Run backend tests:
```bash
cd backend
source .venv/bin/activate
pytest -v
```

### Frontend (Vite + React)

```bash
cd frontend
npm install

cp .env.example .env
# Leave VITE_API_BASE_URL empty in dev to use Vite's /api proxy to http://127.0.0.1:8000

npm run dev
```

Visit `http://localhost:5173`.

Open `http://localhost:5173/dashboard` for the private waitlist dashboard. It uses
`ADMIN_USERNAME` and `ADMIN_PASSWORD` from `backend/.env`; these credentials stay
in the browser tab's memory and are cleared when you sign out or close the tab.
The dashboard API is protected with HTTP Basic authentication, so deploy it only
over HTTPS and never put admin credentials in `frontend/.env` or `VITE_*` settings.

---

## 3. REST API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Verifies API and database connectivity (`200` ok / `503` degraded) |
| `GET` | `/api/waitlist/count` | Returns exact registered count from PostgreSQL (`{ "count": 42 }`) |
| `POST` | `/api/waitlist` | Validates and persists a registration (`201`, `409` duplicate, `422` invalid, `429` rate limited) |
| `GET` | `/api/admin/waitlist` | Lists paginated signups; requires configured dashboard credentials |

### Example `POST /api/waitlist` request

```json
{
  "full_name": "Aarav Mehta",
  "email": "aarav@example.com",
  "instagram_handle": "@aarav.fits",
  "whatsapp_number": "+91 98765 43210",
  "waist_size_inches": 32,
  "desired_items": ["Tees", "Jeans"],
  "drop_consent": true
}
```

### Structured Error Format

```json
{
  "error": {
    "code": "DUPLICATE_EMAIL",
    "message": "You're already on the waitlist. We'll notify you as soon as your spot opens.",
    "details": [{ "field": "email", "message": "maya@acme.co is already registered." }]
  }
}
```

### Security & Spam Protection
- Unique PostgreSQL constraint + case-insensitive index prevent duplicate signups even under concurrent requests.
- Hidden honeypot field (`website`) blocks automated form bots without degrading UX.
- Sliding-window IP rate limiting (`RATE_LIMIT_MAX_REQUESTS` / `RATE_LIMIT_WINDOW_SECONDS`) returns `429` with `Retry-After`.
  - *Note:* The default limiter is in-memory per process. For multi-replica horizontal scaling, replace it with a Redis-backed limiter.
- Strict CORS origin allowlist (`CORS_ORIGINS`), zero secrets exposed to the frontend bundle, and generic `500` error messages that never leak stack traces or credentials.

---

## 4. Production Deployment (Free Tiers)

### Deploy Backend on Render
1. Push this repository to GitHub.
2. In [Render](https://render.com), choose **New → Blueprint** and point it to `backend/render.yaml` (or create a Web Service with Root Directory `backend`, Build `pip install -r requirements.txt`, Start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
3. Set secrets in Render Environment Variables:
  - `DATABASE_URL` — your Supabase Session pooler PostgreSQL URI (`?sslmode=require`)
  - `ADMIN_USERNAME` and `ADMIN_PASSWORD` — unique dashboard credentials (use a long, random password)
   - `CORS_ORIGINS` — your deployed frontend URL (e.g., `https://your-app.vercel.app`)
   - `AUTO_CREATE_TABLES` — `false` if you ran `001_create_waitlist.sql` manually, or `true` to auto-create on boot
4. Verify `https://<your-render-service>.onrender.com/api/health` returns `{ "status": "ok", "database": "connected" }`.

### Deploy Frontend on Vercel (or Netlify)
1. Import the repository in [Vercel](https://vercel.com) with **Root Directory** set to `frontend`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Set environment variable:
   - `VITE_API_BASE_URL` — `https://<your-render-service>.onrender.com` (no trailing slash)
4. Deploy. `frontend/vercel.json` includes SPA routing and security headers.
