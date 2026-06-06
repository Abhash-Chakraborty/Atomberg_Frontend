# Atomberg Voice of Market Product R&D Engine — Architecture & Prototype Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Build a prototype that ingests market signals, enriches and clusters them with AI, and presents prioritized product insights through a dashboard and weekly briefing flow.

**Architecture:** Start with a batch-oriented, retrieval-friendly pipeline. Keep ingestion and enrichment modular, use a relational store for filtered analytics, object storage for raw artifacts, and a lightweight AI orchestration layer for extraction, clustering, scoring, and memo generation.

**Tech Stack:** Next.js, React, Tailwind, FastAPI, Python ETL, Postgres, pgvector, Redis (optional), OpenAI-compatible LLM APIs, Docker, S3-compatible object storage.

---

## 1. High-Level System Architecture

### Frontend
- **Next.js 15 + TypeScript**
- **React** for UI composition
- **Tailwind CSS + shadcn/ui** for fast polished dashboard components
- **Recharts** or **ECharts** for trend and comparison charts
- **TanStack Query** for data fetching and caching

### Backend API
- **FastAPI** for:
  - insight APIs
  - filtering/search
  - memo generation endpoints
  - workflow triggers
  - admin/configuration endpoints

### Data Pipeline / Intelligence Layer
- **Python workers** for:
  - ingestion
  - normalization
  - enrichment
  - clustering
  - scoring
  - recommendation generation

### Storage
- **Postgres** for structured data
- **pgvector** for embeddings and semantic similarity
- **S3-compatible object storage** for raw inputs and processed artifacts
- **Redis** optional for queues, caching, and job state

### LLM / NLP layer
- LLM for structured extraction, summarization, action recommendation
- embedding model for semantic clustering and retrieval
- optional rules + heuristics for severity, competitor matching, and SKU aliasing

---

## 2. Recommended Deployment Shape

### Prototype deployment
Use a simple 3-service model:
1. **frontend** — Next.js app
2. **api** — FastAPI app
3. **worker** — Python jobs / background pipeline
4. **db** — Postgres + pgvector
5. **object storage** — local MinIO or cloud S3 bucket

### Why this is right
- fast to prototype
- easy to demo
- easy to evolve into a production architecture later
- clear separation between UX, APIs, and AI/data jobs

---

## 3. Data Flow

### Inbound data sources
#### Public
- e-commerce reviews
- competitor reviews
- YouTube comments
- product discussion snippets

#### Internal / simulated
- retailer feedback CSV
- field team notes CSV
- return reason codes CSV
- QA issue logs CSV
- launch observation notes CSV

### Pipeline flow
1. **Ingest** raw files or scrapes.
2. **Store raw records** in object storage + raw tables.
3. **Normalize** into a common feedback schema.
4. **Enrich** with LLM classification and metadata extraction.
5. **Embed** text for semantic grouping.
6. **Cluster** similar complaints / requests / competitor signals.
7. **Score** importance using frequency + severity + recency + spread.
8. **Generate** summaries and recommended actions.
9. **Serve** results to dashboard and memo generator.
10. **Export** memo / CSV / JSON outputs.

---

## 4. Data In, Data Out

## Data coming from
### Public data
- marketplace reviews and ratings
- competitor product reviews
- YouTube comments
- product page metadata

### Internal or simulated data
- product manager notes
- field promoter notes
- retailer/distributor notes
- return reason logs
- service/quality observation logs
- launch feedback snapshots

## Data going to
### Internal system outputs
- insight dashboard
- cluster detail pages
- weekly memo generator
- product / QA recommendation queues

### Export destinations
- markdown / PDF brief
- CSV / JSON export
- future integration targets: JIRA, Linear, Slack, email, BI tools

---

## 5. Logical Components

### A. Ingestion service
**Responsibilities**
- pull or upload source files
- validate schema
- dedupe records
- tag source metadata

**Suggested tools**
- Python
- BeautifulSoup / Playwright only if scraping is needed
- Pandas or Polars for ingestion

### B. Normalization service
**Responsibilities**
- map sources into unified feedback schema
- normalize dates, product aliases, region names, channel labels
- clean text and preserve original raw text

**Suggested tools**
- Pydantic
- Pandas / Polars
- custom mapping tables in Postgres

### C. AI enrichment service
**Responsibilities**
- detect language
- classify issue type
- classify feature request type
- identify affected product area
- extract competitor mentions
- assign severity/confidence
- generate embeddings

**Suggested tools**
- OpenAI-compatible LLM API or Anthropic-compatible LLM API
- text-embedding model
- instructor / Pydantic structured outputs
- LiteLLM if you want provider abstraction

### D. Clustering and scoring engine
**Responsibilities**
- semantic grouping
- cluster labeling
- trend calculation
- score ranking

**Suggested tools**
- pgvector similarity search
- scikit-learn HDBSCAN or Agglomerative clustering
- custom scoring functions in Python

### E. Recommendation engine
**Responsibilities**
- produce concise product/QA/GTM recommendations
- attach evidence and confidence
- propose likely owner team

**Suggested tools**
- structured prompting
- templated recommendation generator
- optional rule-based post-processing

### F. API layer
**Responsibilities**
- serve dashboards
- expose filters and search
- trigger pipeline jobs
- export briefings

**Suggested tools**
- FastAPI
- SQLAlchemy or SQLModel
- Celery / RQ optional if background jobs are needed

### G. Frontend dashboard
**Responsibilities**
- leadership overview
- issue explorer
- competitor lens
- cluster detail view
- memo generation flow

**Suggested tools**
- Next.js app router
- shadcn/ui
- Tailwind CSS
- charts with Recharts or ECharts

---

## 6. Suggested Database Schema

### Core tables
#### `sources`
- id
- source_type
- source_name
- ingestion_run_id
- created_at

#### `products`
- id
- category
- brand
- product_name
- sku
- aliases

#### `feedback_records`
- id
- source_id
- external_record_id
- product_id nullable
- competitor_name nullable
- region nullable
- channel
- rating nullable
- title nullable
- raw_text
- normalized_text
- record_date
- metadata_json
- created_at

#### `feedback_enrichments`
- id
- feedback_record_id
- sentiment
- issue_type
- feature_request_type
- severity
- confidence
- affected_component
- competitor_mentioned boolean
- suggested_owner
- summary
- embedding vector
- created_at

#### `clusters`
- id
- cluster_type
- label
- cluster_summary
- category
- score
- severity_score
- frequency_score
- recency_score
- spread_score
- recommended_action
- owner_team
- created_at
- updated_at

#### `cluster_members`
- id
- cluster_id
- feedback_record_id
- membership_score

#### `briefings`
- id
- title
- period_start
- period_end
- generated_markdown
- generated_json
- created_at

---

## 7. Frontend Information Architecture

### Screen 1: Executive Overview
**Purpose:** leadership snapshot in 2 minutes.

**Widgets**
- top 5 emerging issues
- top 5 feature opportunities
- competitor pressure cards
- category trend chart
- high-severity alert panel
- generated weekly summary card

### Screen 2: Insight Explorer
**Purpose:** drill-down interface.

**Filters**
- category
- product
- SKU
- competitor
- region
- channel
- source
- date range
- issue type / feature type

**Results**
- sortable insight table
- cluster cards
- quote evidence preview

### Screen 3: Cluster Detail
**Purpose:** explain why this insight matters.

**Sections**
- cluster summary
- time trend
- source mix
- affected products/SKUs
- sample quotes
- recommended actions
- confidence and evidence links

### Screen 4: Competitor Lens
**Purpose:** compare theme-level perception.

**Views**
- theme comparison table
- competitor strength/weakness chart
- mention trends

### Screen 5: Briefing Studio
**Purpose:** generate executive-ready memo.

**Outputs**
- markdown memo
- export to PDF
- copy to slide brief

---

## 8. Backend API Design

### Example endpoints
- `POST /ingestion/upload`
- `POST /pipeline/run`
- `GET /insights/overview`
- `GET /insights/clusters`
- `GET /insights/clusters/{id}`
- `GET /insights/records`
- `GET /competitors/overview`
- `POST /briefings/generate`
- `GET /briefings/{id}`
- `GET /exports/clusters.csv`

### Auth for prototype
- simple password auth or SSO mock
- role modes: admin, product, executive

---

## 9. AI / Prompting Strategy

### Step 1: structured extraction prompt
For each record, extract:
- sentiment
- issue type
- feature request type
- affected component
- severity
- competitor mentions
- concise normalized summary

### Step 2: cluster labeling prompt
For a candidate cluster, produce:
- cluster label
- what the issue/request means
- evidence summary
- confidence note

### Step 3: recommendation prompt
For each high-priority cluster, produce:
- why this matters
- which team should own it
- what action should be taken next
- what evidence supports it

### Guardrails
- always preserve original quotes
- show confidence
- do not allow unsupported recommendations without source evidence
- keep structured outputs in JSON first, prose second

---

## 10. Recommended Tooling Choices

## Frontend
- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Recharts

## Backend
- FastAPI
- Pydantic
- SQLAlchemy / SQLModel
- Celery or RQ if async jobs are needed

## Data / AI
- Python
- Pandas or Polars
- scikit-learn
- pgvector
- LiteLLM
- OpenAI / Anthropic-compatible API

## Infra
- Docker Compose for prototype
- Postgres
- MinIO or S3
- Vercel for frontend optional
- Railway / Render / Fly.io / EC2 for backend optional

---

## 11. What Needs to Be Simulated

To make the prototype compelling, simulate the full decision loop.

### Simulate these datasets
1. **Public reviews dataset**  
   Real reviews from Atomberg and competitors.

2. **Field intelligence dataset**  
   CSV with columns like date, region, product, channel, field_note.

3. **Retailer feedback dataset**  
   Short practical comments from dealers and promoters.

4. **Returns / QA dataset**  
   Structured reason codes plus free-text notes.

5. **Launch watch dataset**  
   First-30-day feedback for one hypothetical new SKU.

### Simulate these workflows
- weekly insight refresh
- cluster generation
- PM review flow
- QA escalation flow
- leadership briefing export

### Simulate these roles
- executive viewer
- product manager
- QA lead
- category head

---

## 12. Final Output of the Product

The final output should not just be charts. It should be a **decision system**.

### Output layer 1: dashboard
A premium web UI showing:
- what is emerging
- what matters most
- what is getting worse
- what competitors are winning on

### Output layer 2: insight objects
Each high-value cluster becomes an insight object with:
- label
- impacted products
- business score
- evidence quotes
- recommended owner
- recommended next action

### Output layer 3: weekly briefing
A generated memo like:
- top 3 issues to investigate
- top 2 features to prioritize
- top competitor signal
- GTM messaging recommendation

### Output layer 4: exportable artifacts
- markdown memo
- PDF briefing
- CSV export
- API endpoints for future integration

---

## 13. Prototype Deliverables

### Product deliverables
1. working web prototype
2. backend API service
3. ingestion + enrichment pipeline
4. sample normalized database
5. sample insight clusters
6. competitor comparison view
7. weekly memo generator

### Documentation deliverables
1. PRD
2. architecture document
3. schema specification
4. prompt design notes
5. demo script
6. production roadmap

### Demo deliverables
1. seeded dataset pack
2. 5–10 high-quality insight clusters
3. one polished executive dashboard walkthrough
4. one generated weekly briefing

---

## 14. What Is Required to Build It

### Team
- 1 product/FD engineer
- 1 full-stack engineer
- 1 design-minded frontend engineer optional
- 1 data/LLM engineer optional if speed is needed

### Data
- public product reviews
- competitor reviews
- synthetic internal notes
- product catalog / SKU map
- category taxonomy

### Access / setup
- LLM API key
- database instance
- object storage
- deployment environment
- UI design baseline

### Time estimate for prototype
- **Week 1:** scope, data schema, dataset prep, UX wireframes
- **Week 2:** ingestion, enrichment, storage, cluster pipeline
- **Week 3:** frontend dashboard, memo generation, polishing demo

Fast version: 7–10 focused days if scope is controlled.

---

## 15. Suggested Build Order

### Task 1: Define schemas and seed datasets
**Objective:** establish the common data model and realistic sample inputs.

**Files:**
- Create: `data/sample_reviews.csv`
- Create: `data/sample_field_notes.csv`
- Create: `data/sample_returns.csv`
- Create: `docs/schema.md`

**Step 1: Write schema spec**  
Define required columns for all prototype data.

**Step 2: Create 3 seed datasets**  
Use realistic product language and categories.

**Step 3: Verify dataset consistency**  
Run validation script and confirm category/SKU mappings.

**Step 4: Commit**
```bash
git add data docs/schema.md
git commit -m "docs: add schema and seed datasets"
```

### Task 2: Build ingestion and normalization pipeline
**Objective:** convert varied records into one canonical schema.

**Files:**
- Create: `backend/pipeline/ingest.py`
- Create: `backend/pipeline/normalize.py`
- Create: `backend/models/schema.py`
- Test: `backend/tests/test_normalize.py`

### Task 3: Build enrichment pipeline
**Objective:** classify and summarize each record.

**Files:**
- Create: `backend/pipeline/enrich.py`
- Create: `backend/prompts/extract.py`
- Test: `backend/tests/test_enrich_contract.py`

### Task 4: Build clustering and scoring
**Objective:** group similar signals and prioritize them.

**Files:**
- Create: `backend/pipeline/cluster.py`
- Create: `backend/pipeline/score.py`
- Test: `backend/tests/test_cluster_scoring.py`

### Task 5: Build API layer
**Objective:** expose overview and detail endpoints.

**Files:**
- Create: `backend/api/main.py`
- Create: `backend/api/routes/insights.py`
- Create: `backend/api/routes/briefings.py`
- Test: `backend/tests/test_api_overview.py`

### Task 6: Build frontend dashboard
**Objective:** create the polished demo UX.

**Files:**
- Create: `frontend/app/page.tsx`
- Create: `frontend/app/insights/[id]/page.tsx`
- Create: `frontend/components/overview-cards.tsx`
- Create: `frontend/components/trend-chart.tsx`

### Task 7: Add memo generation flow
**Objective:** generate a leadership-friendly briefing.

**Files:**
- Create: `backend/pipeline/briefing.py`
- Create: `frontend/app/briefings/page.tsx`

### Task 8: Seed polished demo scenarios
**Objective:** make the demo story strong and credible.

**Files:**
- Create: `demo/scenarios.md`
- Create: `demo/script.md`

### Task 9: Package deployment
**Objective:** make the system easy to run.

**Files:**
- Create: `docker-compose.yml`
- Create: `README.md`
- Create: `.env.example`

---

## 16. Recommended Simulation Scenario for Demo

Use one clean narrative:
- Atomberg smart fan reviews show rising complaints about app pairing and remote sync.
- Mixer grinder reviews show positive motor performance but repeated cleaning friction feedback.
- Smart lock feedback shows battery anxiety and installation confusion.
- A competitor is gaining praise for easier setup and stronger app UX.

Then show how the system:
1. finds these clusters,
2. scores their importance,
3. links to source evidence,
4. generates recommendations for Product and QA.

---

## 17. Final Recommendation

For the prototype, optimize for:
- **clarity over completeness**
- **strong seeded data over broad integrations**
- **excellent insight quality over real-time freshness**
- **premium dashboard + briefing output over operational complexity**

That will make the demo feel strategic, differentiated, and believable.