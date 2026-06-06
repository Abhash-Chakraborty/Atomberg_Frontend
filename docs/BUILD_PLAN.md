# Atomberg Voice of Market Product R&D Engine — Build Plan

## Product intent
Build a local-first strategic command center for Atomberg leadership that turns fragmented market, retailer, QA, field, and competitor signals into prioritized product/R&D/GTM actions.

## Demo lanes
1. **Backend + persistence**
   - multi-source ingestion from local CSV datasets
   - normalization to canonical signal records
   - heuristic enrichment + prioritization + clustering
   - SQLite persistence + generated briefing/artifact files
   - FastAPI endpoints for overview, explorer, cluster detail, competitor lens, memo generation, and pipeline rebuilds
2. **Frontend + design**
   - premium editorial command-center UI aligned with `DESIGN.md`
   - executive overview, explorer, cluster detail, competitor lens, and briefing studio
   - search/filter/sort interactions and evidence-backed drilldowns
3. **Demo storytelling**
   - richer seeded local datasets across public + simulated internal sources
   - generated weekly memo + artifact exports
   - docs for runbook and demo narrative
4. **Local ops**
   - Docker Compose one-command startup
   - background worker to refresh pipeline artifacts
   - verified health checks and documented ports

## Delivery sequence
1. Replace starter seed-only API with a persistence-backed pipeline.
2. Add richer demo datasets and artifact generation.
3. Rebuild frontend into a multi-section command center.
4. Wire Docker Compose for API, worker, and frontend.
5. Run live verification and update README/docs.

## Non-goals
- support automation / ticket handling
- production auth/SSO
- external SaaS dependencies for core demo operation
- full ERP/CRM integrations
