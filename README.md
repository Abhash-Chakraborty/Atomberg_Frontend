# Atomberg Voice of Market Product R&D Engine

A local-first, dockerized demo command center for Atomberg leadership — built to turn multi-channel market noise into product, quality, channel, and GTM decisions.

## What this demo is

This is **not** support automation or customer-care triage.
It is a strategic operating system for:
- market signal ingestion and normalization
- product quality and performance intelligence
- retailer / field / launch-readiness insight
- competitor pressure tracking
- executive memo generation

## Demo capabilities

- **Premium strategic dashboard** with a hero command layer, category heat, source spread, priority cluster board, signal explorer, competitor lens, and briefing studio.
- **Real ingestion pipeline** across multiple local demo datasets:
  - e-commerce reviews
  - retailer feedback
  - field sales notes
  - returns & warranty reasons
  - competitor tracking
  - launch watchlist
- **Normalization + prioritization** into a canonical signal graph stored in SQLite.
- **Cluster generation** that groups evidence into actionable leadership themes.
- **Executive memo generation** with JSON + Markdown artifacts written locally.
- **One-command Docker startup** for frontend, backend API, and refresh worker.

## Repo structure

- `backend/app/main.py` — FastAPI API
- `backend/app/pipeline.py` — ingestion, normalization, prioritization, cluster + memo generation
- `backend/app/worker.py` — periodic local refresh loop
- `backend/data/sources/` — local seeded demo datasets
- `backend/data/artifacts/` — generated memo + dashboard artifacts
- `frontend/src/App.tsx` — premium React dashboard
- `docs/BUILD_PLAN.md` — implementation direction
- `docs/DEMO_SCRIPT.md` — suggested live demo narrative

## Run locally

### Option A — Docker Compose (recommended)

```bash
cd /home/ubuntu/projects/atomberg-vom-rd-engine
docker compose up --build -d
```

Open:
- Frontend: `http://localhost:3002`
- API health: `http://localhost:8011/health`
- API overview: `http://localhost:8011/api/overview`
- Latest briefing: `http://localhost:8011/api/briefings/latest`

Frontend routes:
- `/` — executive operating picture
- `/signals` — searchable evidence library
- `/priorities` — ranked decision queue and cluster detail
- `/competitors` — competitor pressure map
- `/briefing` — generated leadership memo

Check service status:

```bash
docker compose ps
```

The frontend serves API requests through its own origin and proxies them to
`http://api:8000` on the Docker network. For a VPS, reverse proxy, or tunnel,
only the frontend port (`3002`) needs to be public; requests under `/api` stay
on that same public origin. Do not configure `VITE_API_BASE_URL` with
`localhost` or a private Docker address.

Stop everything:

```bash
docker compose down
```

### Option B — Run without Docker

Backend:

```bash
cd /home/ubuntu/projects/atomberg-vom-rd-engine
python3 -m pip install -r backend/requirements.txt
python3 -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8011
```

Frontend:

```bash
cd /home/ubuntu/projects/atomberg-vom-rd-engine/frontend
npm install
npm run dev
```

## How the pipeline works

1. Source CSVs are loaded from `backend/data/sources/`.
2. Each source is normalized into a common signal schema.
3. Signals are enriched with:
   - sentiment
   - signal type
   - theme
   - owner team
   - strategic tag
   - recommended action
   - priority index
4. Signals are grouped into clusters.
5. A leadership briefing is generated and persisted to:
   - `backend/data/artifacts/latest_briefing.md`
   - `backend/data/artifacts/latest_briefing.json`
   - `backend/data/artifacts/dashboard_snapshot.json`
6. The API serves overview, filters, signals, clusters, competitor pressure, pipeline status, and briefing endpoints.

## Key API routes

- `GET /health`
- `GET /api/filters`
- `GET /api/overview`
- `GET /api/signals`
- `GET /api/clusters`
- `GET /api/clusters/{cluster_id}`
- `GET /api/competitor-pressure`
- `GET /api/briefings/latest`
- `POST /api/briefings/generate`
- `GET /api/pipeline/status`
- `POST /api/pipeline/rebuild`

## Example flows to demo

- Filter Smart Locks and show how onboarding friction outranks raw volume.
- Open the cluster board to trace a leadership priority back to evidence.
- Show competitor pressure by category and region.
- Regenerate the memo live to prove the operating loop works end-to-end.
- Open the Markdown artifact to show export-ready executive communication.

## Current local status

Verified locally on this machine:
- backend compiles and serves API routes
- frontend builds successfully with Vite
- Docker Compose boots all services successfully
- frontend and API are both reachable on localhost
- briefing artifacts are generated locally

## Public review path

The app is locally reachable. A direct public tunnel link depends on VS Code tunnel auth being available on this machine. If `code tunnel` is not already authenticated, the next manual step is:

```bash
code tunnel
```

Then sign in with the Microsoft/GitHub flow from the terminal prompt and share the generated tunnel URL.
