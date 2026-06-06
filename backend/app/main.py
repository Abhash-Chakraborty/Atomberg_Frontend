from __future__ import annotations

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .pipeline import (
    auto_refresh_if_needed,
    get_cluster_detail,
    get_clusters,
    get_competitor_pressure,
    get_filters,
    get_latest_briefing,
    get_overview,
    get_pipeline_status,
    get_signals,
    rebuild_pipeline,
)

app = FastAPI(
    title="Atomberg Voice of Market Product R&D Engine",
    version="0.2.0",
    description="Local-first strategic intelligence engine for market signals, product quality, and GTM recommendations.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    auto_refresh_if_needed()


@app.get("/health")
def health() -> dict:
    status = get_pipeline_status()
    return {
        "status": "ok",
        "service": "atomberg-vom-rd-engine-api",
        "pipeline": status["run"],
        "sources": len(status["sources"]),
    }


@app.get("/api/filters")
def filters() -> dict:
    return get_filters()


@app.get("/api/overview")
def overview() -> dict:
    return get_overview()


@app.get("/api/signals")
def signals(
    search: str = Query(default=""),
    category: str | None = Query(default=None),
    region: str | None = Query(default=None),
    channel: str | None = Query(default=None),
    signal_kind: str | None = Query(default=None, alias="signalKind"),
    sort: str = Query(default="priority"),
) -> dict:
    return {"items": get_signals(search=search, category=category, region=region, channel=channel, signal_kind=signal_kind, sort=sort)}


@app.get("/api/clusters")
def clusters(
    category: str | None = Query(default=None),
    signal_kind: str | None = Query(default=None, alias="signalKind"),
) -> dict:
    return {"items": get_clusters(category=category, signal_kind=signal_kind)}


@app.get("/api/clusters/{cluster_id}")
def cluster_detail(cluster_id: int) -> dict:
    cluster = get_cluster_detail(cluster_id)
    if not cluster:
        raise HTTPException(status_code=404, detail="Cluster not found")
    return cluster


@app.get("/api/competitor-pressure")
def competitor_pressure() -> dict:
    return {"items": get_competitor_pressure()}


@app.get("/api/briefings/latest")
def latest_briefing() -> dict:
    briefing = get_latest_briefing()
    if not briefing:
        raise HTTPException(status_code=404, detail="Briefing not generated yet")
    return briefing


@app.post("/api/briefings/generate")
def generate_briefing() -> dict:
    rebuild_pipeline(notes="briefing regeneration")
    briefing = get_latest_briefing()
    if not briefing:
        raise HTTPException(status_code=500, detail="Briefing generation failed")
    return briefing


@app.get("/api/pipeline/status")
def pipeline_status() -> dict:
    return get_pipeline_status()


@app.post("/api/pipeline/rebuild")
def pipeline_rebuild() -> dict:
    result = rebuild_pipeline(notes="manual api rebuild")
    return {"ok": True, **result}
