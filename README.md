# Kestrel — Waitlist Website

A dark-aesthetic, production-ready waitlist website built with **React + TypeScript + Tailwind CSS + GSAP** on the frontend, **FastAPI + SQLAlchemy + Pydantic v2** on the backend, and **PostgreSQL** (**Supabase** or **Neon**) for persistent storage.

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
│   │   ├── config.py          # Environment config + Supabase/Neon URL normalization
│   │   └── main.py            # App factory, CORS, lifespan schema init
│   ├── migrations/
│   │   └── 001_create_waitlist.sql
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

### Option A — Supabase PostgreSQL (Recommended)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`backend/migrations/001_create_waitlist.sql`](backend/migrations/001_create_waitlist.sql).
   - Creates the `waitlist` table with `UUID` primary key, unique lowercase email index, status check constraint, and enables **Row Level Security (RLS)** so the public anon API cannot access registrant rows.
3. Open **Connect → Connection string** and copy the **Transaction pooler** (port `6543`) or **Direct connection** URI. Append `?sslmode=require` if not already present.

### Option B — Neon PostgreSQL (Alternative)
1. Create a free project at [neon.tech](https://neon.tech).
2. Run [`backend/migrations/001_create_waitlist.sql`](backend/migrations/001_create_waitlist.sql) inside the Neon SQL Editor.
3. Copy your pooled connection string (`postgresql://...?sslmode=require`).

> `backend/app/config.py` automatically normalizes `postgres://` and `postgresql://` URLs to `postgresql+psycopg://` (psycopg v3).

---

## 2. Local Development

### Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env and set DATABASE_URL to your Supabase or Neon PostgreSQL URI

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

---

## 3. REST API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Verifies API and database connectivity (`200` ok / `503` degraded) |
| `GET` | `/api/waitlist/count` | Returns exact registered count from PostgreSQL (`{ "count": 42 }`) |
| `POST` | `/api/waitlist` | Validates and persists a registration (`201`, `409` duplicate, `422` invalid, `429` rate limited) |

### Example `POST /api/waitlist` request

```json
{
  "full_name": "Maya Lin",
  "email": "maya@acme.co",
  "phone_number": "+1 (415) 555-0192",
  "interest": "Engineering"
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
   - `DATABASE_URL` — your Supabase or Neon PostgreSQL URI (`?sslmode=require`)
   - `CORS_ORIGINS` — your deployed frontend URL (e.g., `https://your-app.vercel.app`)
   - `AUTO_CREATE_TABLES` — `false` if you ran `001_create_waitlist.sql` manually, or `true` to auto-create on boot
4. Verify `https://<your-render-service>.onrender.com/api/health` returns `{ "status": "ok", "database": "connected" }`.

### Deploy Frontend on Vercel (or Netlify)
1. Import the repository in [Vercel](https://vercel.com) with **Root Directory** set to `frontend`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Set environment variable:
   - `VITE_API_BASE_URL` — `https://<your-render-service>.onrender.com` (no trailing slash)
4. Deploy. `frontend/vercel.json` includes SPA routing and security headers.
