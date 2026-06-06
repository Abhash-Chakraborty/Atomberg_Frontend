from __future__ import annotations

import csv
import json
import os
import sqlite3
import statistics
from collections import Counter, defaultdict
from datetime import date, datetime
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
SOURCES_DIR = DATA_DIR / "sources"
ARTIFACTS_DIR = DATA_DIR / "artifacts"
DB_PATH = Path(os.getenv("VOM_DB_PATH", str(DATA_DIR / "vom_demo.db")))
MANIFEST_PATH = DATA_DIR / "manifest.json"

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS products (
    sku TEXT PRIMARY KEY,
    product_name TEXT NOT NULL,
    category TEXT NOT NULL,
    brand TEXT NOT NULL,
    price_band TEXT,
    launch_stage TEXT
);

CREATE TABLE IF NOT EXISTS signals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_type TEXT NOT NULL,
    source_name TEXT NOT NULL,
    external_id TEXT NOT NULL,
    record_date TEXT NOT NULL,
    category TEXT NOT NULL,
    product_name TEXT NOT NULL,
    sku TEXT,
    brand TEXT,
    region TEXT,
    channel TEXT,
    title TEXT,
    raw_text TEXT NOT NULL,
    normalized_text TEXT NOT NULL,
    rating REAL,
    sentiment TEXT NOT NULL,
    sentiment_score REAL NOT NULL,
    signal_kind TEXT NOT NULL,
    theme TEXT NOT NULL,
    cluster_key TEXT NOT NULL,
    severity INTEGER NOT NULL,
    revenue_impact INTEGER NOT NULL,
    confidence REAL NOT NULL,
    competitor_name TEXT,
    owner_team TEXT NOT NULL,
    recommended_action TEXT NOT NULL,
    opportunity_area TEXT,
    strategic_tag TEXT,
    metadata_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS clusters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cluster_key TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    signal_kind TEXT NOT NULL,
    theme TEXT NOT NULL,
    priority_score REAL NOT NULL,
    severity_score REAL NOT NULL,
    frequency_score REAL NOT NULL,
    recency_score REAL NOT NULL,
    spread_score REAL NOT NULL,
    business_score REAL NOT NULL,
    owner_team TEXT NOT NULL,
    recommended_action TEXT NOT NULL,
    headline TEXT NOT NULL,
    summary TEXT NOT NULL,
    evidence_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS briefings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    created_at TEXT NOT NULL,
    generated_markdown TEXT NOT NULL,
    generated_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pipeline_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TEXT NOT NULL,
    completed_at TEXT,
    source_count INTEGER NOT NULL,
    signal_count INTEGER NOT NULL,
    cluster_count INTEGER NOT NULL,
    status TEXT NOT NULL,
    notes TEXT
);
"""

THEME_RULES = [
    {
        "keywords": ["pairing", "install", "setup", "guest access", "guest pin", "onboarding"],
        "theme": "Onboarding friction",
        "signal_kind": "issue",
        "owner_team": "Product + CX",
        "recommended_action": "Simplify first-run onboarding with guided QR setup, calmer copy, and installer-ready walkthroughs.",
        "opportunity_area": "Conversion",
        "strategic_tag": "Reduce drop-off",
    },
    {
        "keywords": ["noise", "humming", "boost mode", "vibration", "remote"],
        "theme": "Performance confidence",
        "signal_kind": "issue",
        "owner_team": "R&D + QA",
        "recommended_action": "Tighten top-speed acoustics, remote reliability, and room-size guidance before broader premium scale push.",
        "opportunity_area": "Quality",
        "strategic_tag": "Protect premium trust",
    },
    {
        "keywords": ["battery", "alert"],
        "theme": "Trust messaging",
        "signal_kind": "issue",
        "owner_team": "Product + App",
        "recommended_action": "Reframe battery alerts with progressive urgency and reassurance on actual backup runway.",
        "opportunity_area": "Trust",
        "strategic_tag": "Lower purchase anxiety",
    },
    {
        "keywords": ["coupler", "jar", "durability"],
        "theme": "Durability risk",
        "signal_kind": "issue",
        "owner_team": "R&D + Sourcing",
        "recommended_action": "Run vendor QA deep-dive on coupler wear and release a high-load usage mitigation plan for channel teams.",
        "opportunity_area": "Reliability",
        "strategic_tag": "Prevent warranty drag",
    },
    {
        "keywords": ["filter", "maintenance", "cost"],
        "theme": "Cost-of-ownership clarity",
        "signal_kind": "opportunity",
        "owner_team": "GTM + CX",
        "recommended_action": "Launch clear yearly maintenance charts, replacement nudges, and shelf collateral around total cost clarity.",
        "opportunity_area": "Messaging",
        "strategic_tag": "Sharpen value story",
    },
    {
        "keywords": ["stock", "unavailable", "inventory"],
        "theme": "Channel execution",
        "signal_kind": "issue",
        "owner_team": "Sales Ops",
        "recommended_action": "Rebalance premium inventory to high-conversion dealer clusters and protect hero SKUs during campaigns.",
        "opportunity_area": "Availability",
        "strategic_tag": "Capture demand",
    },
    {
        "keywords": ["cashback", "bundle", "competitor", "havells", "philips", "croma", "kent"],
        "theme": "Competitor pressure",
        "signal_kind": "competitor",
        "owner_team": "Category + GTM",
        "recommended_action": "Arm channel teams with counter-positioning, bundle responses, and sharper talk tracks by category.",
        "opportunity_area": "Defend share",
        "strategic_tag": "Competitive response",
    },
    {
        "keywords": ["premium", "design", "tastes", "savings", "comparison charts"],
        "theme": "Premium story amplification",
        "signal_kind": "opportunity",
        "owner_team": "Brand + GTM",
        "recommended_action": "Scale premium proof points with side-by-side demos, maintenance economics, and lifestyle storytelling.",
        "opportunity_area": "Demand generation",
        "strategic_tag": "Expand premium conversion",
    },
]

NEGATIVE_KEYWORDS = [
    "confusing",
    "noise",
    "humming",
    "wore out",
    "alarm",
    "unavailable",
    "misses",
    "risk",
    "callbacks",
    "switching",
    "imminent",
]
POSITIVE_KEYWORDS = [
    "premium",
    "strong",
    "cleaner",
    "love",
    "great",
    "works well",
    "high trust",
    "converting well",
]


class PipelineError(RuntimeError):
    pass


def ensure_dirs() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    SOURCES_DIR.mkdir(parents=True, exist_ok=True)
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)


def utcnow_iso() -> str:
    return datetime.utcnow().replace(microsecond=0).isoformat() + "Z"


def get_connection() -> sqlite3.Connection:
    ensure_dirs()
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db() -> None:
    with get_connection() as connection:
        connection.executescript(SCHEMA_SQL)
        connection.commit()


def csv_rows(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def parse_date(raw: str) -> date:
    return datetime.fromisoformat(raw).date()


def normalize_text(value: str) -> str:
    return " ".join(value.strip().lower().split())


def infer_sentiment(text: str, rating: float | None, severity: int) -> tuple[str, float]:
    lowered = text.lower()
    if rating is not None:
        if rating >= 4.5:
            return "positive", 0.88
        if rating >= 3.5:
            return "mixed", 0.6
        if rating >= 2.5:
            return "mixed", 0.45
        return "negative", 0.15
    negative_hits = sum(keyword in lowered for keyword in NEGATIVE_KEYWORDS)
    positive_hits = sum(keyword in lowered for keyword in POSITIVE_KEYWORDS)
    if negative_hits > positive_hits:
        return "negative", max(0.1, 0.55 - severity * 0.05)
    if positive_hits > negative_hits:
        return "positive", min(0.9, 0.55 + positive_hits * 0.08)
    return "mixed", 0.5


def classify_theme(text: str, source_type: str) -> dict[str, str]:
    lowered = text.lower()
    for rule in THEME_RULES:
        if any(keyword in lowered for keyword in rule["keywords"]):
            return rule
    fallback_kind = "competitor" if source_type == "competitor_tracking" else "opportunity"
    return {
        "theme": "Emerging demand signal",
        "signal_kind": fallback_kind,
        "owner_team": "Category Leadership",
        "recommended_action": "Validate the signal with added evidence and convert it into a category-level operating play.",
        "opportunity_area": "Insight discovery",
        "strategic_tag": "Investigate",
    }


def region_from_state(state: str) -> str:
    mapping = {
        "Maharashtra": "West",
        "Tamil Nadu": "South",
        "Karnataka": "South",
        "West Bengal": "East",
        "Telangana": "South",
    }
    return mapping.get(state, state)


def read_product_catalog() -> dict[str, dict[str, str]]:
    catalog: dict[str, dict[str, str]] = {}
    for row in csv_rows(SOURCES_DIR / "product_catalog.csv"):
        catalog[row["sku"]] = row
    return catalog


def load_marketplace_reviews(catalog: dict[str, dict[str, str]]) -> list[dict[str, Any]]:
    output = []
    for row in csv_rows(SOURCES_DIR / "marketplace_reviews.csv"):
        product = catalog.get(row["sku"], {})
        text = f"{row['title']}. {row['review_text']}"
        output.append(
            {
                "source_type": "marketplace_reviews",
                "source_name": row["marketplace"],
                "external_id": row["review_id"],
                "record_date": row["date"],
                "category": row["category"],
                "product_name": row["product"],
                "sku": row["sku"],
                "brand": row.get("brand") or product.get("brand") or "Atomberg",
                "region": row["region"],
                "channel": "E-commerce Reviews",
                "title": row["title"],
                "raw_text": text,
                "rating": float(row["rating"]),
                "severity": max(2, 6 - int(float(row["rating"]))),
                "revenue_impact": 3,
                "confidence": 0.72,
                "competitor_name": None,
                "metadata": {
                    "marketplace": row["marketplace"],
                    "price_band": product.get("price_band"),
                },
            }
        )
    return output


def load_retailer_feedback(catalog: dict[str, dict[str, str]]) -> list[dict[str, Any]]:
    output = []
    for row in csv_rows(SOURCES_DIR / "retailer_feedback.csv"):
        product = catalog.get(row["sku"], {})
        output.append(
            {
                "source_type": "retailer_feedback",
                "source_name": f"Retailer/{row['city']}",
                "external_id": row["note_id"],
                "record_date": row["reported_on"],
                "category": row["category"],
                "product_name": row["product_family"],
                "sku": row["sku"],
                "brand": product.get("brand", "Atomberg"),
                "region": row["zone"],
                "channel": "Retailer Voice",
                "title": f"{row['city']} dealer insight",
                "raw_text": row["note"],
                "rating": None,
                "severity": min(5, int(row["commercial_risk"])),
                "revenue_impact": min(5, int(row["commercial_risk"]) + 1),
                "confidence": 0.82,
                "competitor_name": row["competitor_seen"].split()[0] if row["competitor_seen"] else None,
                "metadata": {
                    "dealer_tier": row["dealer_tier"],
                    "city": row["city"],
                    "competitor_seen": row["competitor_seen"],
                },
            }
        )
    return output


def load_field_sales_notes(catalog: dict[str, dict[str, str]]) -> list[dict[str, Any]]:
    output = []
    for row in csv_rows(SOURCES_DIR / "field_sales_notes.csv"):
        product = catalog.get(row["sku"], {})
        output.append(
            {
                "source_type": "field_sales_notes",
                "source_name": row["channel_partner"],
                "external_id": row["observation_id"],
                "record_date": row["visit_date"],
                "category": row["category"],
                "product_name": row["product_name"],
                "sku": row["sku"],
                "brand": product.get("brand", "Atomberg"),
                "region": region_from_state(row["state"]),
                "channel": "Field Sales Voice",
                "title": row["signal_type"].replace("-", " ").title(),
                "raw_text": row["field_note"],
                "rating": None,
                "severity": int(row["urgency"]),
                "revenue_impact": min(5, int(row["urgency"]) + 1),
                "confidence": 0.79,
                "competitor_name": None,
                "metadata": {
                    "state": row["state"],
                    "signal_type": row["signal_type"],
                },
            }
        )
    return output


def load_returns_warranty(catalog: dict[str, dict[str, str]]) -> list[dict[str, Any]]:
    output = []
    for row in csv_rows(SOURCES_DIR / "returns_warranty_reasons.csv"):
        product = catalog.get(row["sku"], {})
        output.append(
            {
                "source_type": "returns_warranty",
                "source_name": "QA / Service",
                "external_id": row["case_id"],
                "record_date": row["logged_at"],
                "category": row["category"],
                "product_name": row["product_name"],
                "sku": row["sku"],
                "brand": product.get("brand", "Atomberg"),
                "region": row["region"],
                "channel": "Returns & Warranty",
                "title": row["reason_code"].replace("_", " ").title(),
                "raw_text": row["technician_note"],
                "rating": None,
                "severity": int(row["severity"]),
                "revenue_impact": 4 if int(row["units_affected"]) >= 10 else 3,
                "confidence": 0.91,
                "competitor_name": None,
                "metadata": {
                    "reason_code": row["reason_code"],
                    "units_affected": int(row["units_affected"]),
                },
            }
        )
    return output


def load_competitor_tracking() -> list[dict[str, Any]]:
    output = []
    for row in csv_rows(SOURCES_DIR / "competitor_tracking.csv"):
        output.append(
            {
                "source_type": "competitor_tracking",
                "source_name": "Competitive intel",
                "external_id": row["track_id"],
                "record_date": row["captured_on"],
                "category": row["category"],
                "product_name": row["competitor_product"],
                "sku": None,
                "brand": row["competitor_brand"],
                "region": row["region"],
                "channel": "Competitor Watch",
                "title": row["pressure_type"].replace("-", " ").title(),
                "raw_text": row["signal_summary"],
                "rating": None,
                "severity": min(5, int(row["impact"])),
                "revenue_impact": min(5, int(row["impact"])),
                "confidence": 0.76,
                "competitor_name": row["competitor_brand"],
                "metadata": {
                    "pressure_type": row["pressure_type"],
                    "competitor_product": row["competitor_product"],
                },
            }
        )
    return output


def load_launch_watchlist(catalog: dict[str, dict[str, str]]) -> list[dict[str, Any]]:
    output = []
    for row in csv_rows(SOURCES_DIR / "launch_watchlist.csv"):
        product = catalog.get(row["sku"], {})
        output.append(
            {
                "source_type": "launch_watchlist",
                "source_name": "Launch watchlist",
                "external_id": row["watch_id"],
                "record_date": row["week_start"],
                "category": row["category"],
                "product_name": row["product_name"],
                "sku": row["sku"],
                "brand": product.get("brand", "Atomberg"),
                "region": row["region"],
                "channel": row["channel"],
                "title": "Launch watch",
                "raw_text": row["launch_signal"],
                "rating": None,
                "severity": int(row["priority"]),
                "revenue_impact": min(5, int(row["priority"]) + 1),
                "confidence": 0.84,
                "competitor_name": None,
                "metadata": {
                    "channel": row["channel"],
                    "priority": int(row["priority"]),
                },
            }
        )
    return output


def load_all_signals() -> list[dict[str, Any]]:
    catalog = read_product_catalog()
    return [
        *load_marketplace_reviews(catalog),
        *load_retailer_feedback(catalog),
        *load_field_sales_notes(catalog),
        *load_returns_warranty(catalog),
        *load_competitor_tracking(),
        *load_launch_watchlist(catalog),
    ]


def enrich_signal(signal: dict[str, Any], latest_date: date) -> dict[str, Any]:
    text = signal["raw_text"]
    theme_meta = classify_theme(text, signal["source_type"])
    sentiment, sentiment_score = infer_sentiment(text, signal.get("rating"), signal["severity"])
    if signal["source_type"] == "competitor_tracking":
        sentiment = "negative"
        sentiment_score = 0.22
    age_days = max(0, (latest_date - parse_date(signal["record_date"])).days)
    recency_bucket = 5 if age_days <= 2 else 4 if age_days <= 5 else 3 if age_days <= 10 else 2
    metadata = {**signal.get("metadata", {}), "recency_bucket": recency_bucket, "age_days": age_days}
    return {
        **signal,
        "normalized_text": normalize_text(text),
        "sentiment": sentiment,
        "sentiment_score": sentiment_score,
        "signal_kind": theme_meta["signal_kind"],
        "theme": theme_meta["theme"],
        "cluster_key": f"{signal['category']}::{theme_meta['signal_kind']}::{theme_meta['theme']}",
        "owner_team": theme_meta["owner_team"],
        "recommended_action": theme_meta["recommended_action"],
        "opportunity_area": theme_meta.get("opportunity_area"),
        "strategic_tag": theme_meta.get("strategic_tag"),
        "metadata": metadata,
    }


def clear_tables(connection: sqlite3.Connection) -> None:
    for table in ["signals", "clusters", "briefings"]:
        connection.execute(f"DELETE FROM {table}")
    connection.execute("DELETE FROM products")


def insert_products(connection: sqlite3.Connection, catalog: dict[str, dict[str, str]]) -> None:
    for product in catalog.values():
        connection.execute(
            "INSERT INTO products (sku, product_name, category, brand, price_band, launch_stage) VALUES (?, ?, ?, ?, ?, ?)",
            (
                product["sku"],
                product["product_name"],
                product["category"],
                product["brand"],
                product.get("price_band"),
                product.get("launch_stage"),
            ),
        )


def insert_signals(connection: sqlite3.Connection, signals: list[dict[str, Any]]) -> None:
    for signal in signals:
        connection.execute(
            """
            INSERT INTO signals (
                source_type, source_name, external_id, record_date, category, product_name, sku, brand,
                region, channel, title, raw_text, normalized_text, rating, sentiment, sentiment_score,
                signal_kind, theme, cluster_key, severity, revenue_impact, confidence, competitor_name,
                owner_team, recommended_action, opportunity_area, strategic_tag, metadata_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                signal["source_type"],
                signal["source_name"],
                signal["external_id"],
                signal["record_date"],
                signal["category"],
                signal["product_name"],
                signal.get("sku"),
                signal.get("brand"),
                signal.get("region"),
                signal.get("channel"),
                signal.get("title"),
                signal["raw_text"],
                signal["normalized_text"],
                signal.get("rating"),
                signal["sentiment"],
                signal["sentiment_score"],
                signal["signal_kind"],
                signal["theme"],
                signal["cluster_key"],
                signal["severity"],
                signal["revenue_impact"],
                signal["confidence"],
                signal.get("competitor_name"),
                signal["owner_team"],
                signal["recommended_action"],
                signal.get("opportunity_area"),
                signal.get("strategic_tag"),
                json.dumps(signal.get("metadata", {})),
            ),
        )


def fetch_signal_rows(connection: sqlite3.Connection) -> list[sqlite3.Row]:
    return connection.execute("SELECT * FROM signals ORDER BY record_date DESC, id DESC").fetchall()


def build_clusters(connection: sqlite3.Connection) -> list[dict[str, Any]]:
    rows = fetch_signal_rows(connection)
    grouped: dict[str, list[sqlite3.Row]] = defaultdict(list)
    for row in rows:
        grouped[row["cluster_key"]].append(row)

    max_frequency = max((len(items) for items in grouped.values()), default=1)
    created_at = utcnow_iso()
    cluster_payloads = []

    for cluster_key, items in grouped.items():
        first = items[0]
        severity_score = round(statistics.fmean(item["severity"] for item in items), 2)
        frequency_score = round((len(items) / max_frequency) * 5, 2)
        recency_score = round(statistics.fmean(json.loads(item["metadata_json"])["recency_bucket"] for item in items), 2)
        spread_score = round(min(5.0, len({item["region"] for item in items if item["region"]}) + len({item["channel"] for item in items if item["channel"]}) / 2), 2)
        business_score = round(statistics.fmean(item["revenue_impact"] for item in items), 2)
        priority_score = round(((severity_score * 0.28) + (frequency_score * 0.24) + (recency_score * 0.16) + (spread_score * 0.14) + (business_score * 0.18)) * 20, 1)
        evidence = [
            {
                "id": item["id"],
                "source": item["source_name"],
                "channel": item["channel"],
                "region": item["region"],
                "record_date": item["record_date"],
                "excerpt": item["raw_text"],
                "product_name": item["product_name"],
            }
            for item in items[:4]
        ]
        owners = Counter(item["owner_team"] for item in items)
        actions = Counter(item["recommended_action"] for item in items)
        summary = (
            f"{len(items)} signals across {len({item['region'] for item in items if item['region']}) or 1} regions point to {first['theme'].lower()} "
            f"for {first['category']}. Strongest evidence comes from {items[0]['channel'].lower()} and recent field/retailer feedback."
        )
        headline = f"{first['theme']} in {first['category']}"
        payload = {
            "cluster_key": cluster_key,
            "category": first["category"],
            "signal_kind": first["signal_kind"],
            "theme": first["theme"],
            "priority_score": priority_score,
            "severity_score": severity_score,
            "frequency_score": frequency_score,
            "recency_score": recency_score,
            "spread_score": spread_score,
            "business_score": business_score,
            "owner_team": owners.most_common(1)[0][0],
            "recommended_action": actions.most_common(1)[0][0],
            "headline": headline,
            "summary": summary,
            "evidence_json": json.dumps(evidence),
            "created_at": created_at,
            "updated_at": created_at,
        }
        cluster_payloads.append(payload)
        connection.execute(
            """
            INSERT INTO clusters (
                cluster_key, category, signal_kind, theme, priority_score, severity_score, frequency_score,
                recency_score, spread_score, business_score, owner_team, recommended_action, headline,
                summary, evidence_json, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            tuple(payload[key] for key in [
                "cluster_key", "category", "signal_kind", "theme", "priority_score", "severity_score",
                "frequency_score", "recency_score", "spread_score", "business_score", "owner_team",
                "recommended_action", "headline", "summary", "evidence_json", "created_at", "updated_at"
            ]),
        )
    return sorted(cluster_payloads, key=lambda item: item["priority_score"], reverse=True)


def build_briefing(connection: sqlite3.Connection, clusters: list[dict[str, Any]]) -> dict[str, Any]:
    top_issues = [cluster for cluster in clusters if cluster["signal_kind"] == "issue"][:3]
    top_opportunities = [cluster for cluster in clusters if cluster["signal_kind"] == "opportunity"][:3]
    competitor_moves = [cluster for cluster in clusters if cluster["signal_kind"] == "competitor"][:3]
    title = "Atomberg Voice of Market Weekly Memo"
    created_at = utcnow_iso()

    key_moves = []
    for cluster in clusters[:5]:
        key_moves.append(
            {
                "headline": cluster["headline"],
                "priority_score": cluster["priority_score"],
                "owner_team": cluster["owner_team"],
                "recommended_action": cluster["recommended_action"],
            }
        )

    markdown = [
        f"# {title}",
        "",
        f"Generated: {created_at}",
        "",
        "## Executive take",
        "Atomberg has a strong premium story, but the current market signal mix shows three near-term conversion drags: onboarding friction on smart devices, confidence erosion from performance/durability concerns, and sharper competitor retail talk tracks. The fastest demo-worthy win is to link evidence-backed quality fixes with channel-ready messaging responses.",
        "",
        "## Top issues",
    ]
    for cluster in top_issues:
        markdown.extend(
            [
                f"- **{cluster['headline']}** — priority {cluster['priority_score']}. {cluster['summary']} Recommended move: {cluster['recommended_action']}",
            ]
        )
    markdown.extend(["", "## Opportunity plays"])
    for cluster in top_opportunities:
        markdown.append(
            f"- **{cluster['headline']}** — priority {cluster['priority_score']}. {cluster['recommended_action']}"
        )
    markdown.extend(["", "## Competitive watch"])
    for cluster in competitor_moves:
        markdown.append(
            f"- **{cluster['headline']}** — priority {cluster['priority_score']}. {cluster['recommended_action']}"
        )
    markdown.extend(
        [
            "",
            "## 72-hour operating plan",
            "1. Simplify onboarding assets for Fan X1 and Lock A2 before pushing incremental traffic.",
            "2. Open an R&D + sourcing checkpoint on mixer coupler wear and fan acoustics.",
            "3. Equip GTM with category-specific counter-positioning for Havells, Philips, and Croma narratives.",
        ]
    )
    markdown_text = "\n".join(markdown)
    payload = {
        "title": title,
        "created_at": created_at,
        "summary": markdown[5],
        "key_moves": key_moves,
        "top_issues": top_issues,
        "top_opportunities": top_opportunities,
        "competitor_moves": competitor_moves,
        "markdown": markdown_text,
    }
    connection.execute(
        "INSERT INTO briefings (title, created_at, generated_markdown, generated_json) VALUES (?, ?, ?, ?)",
        (title, created_at, markdown_text, json.dumps(payload)),
    )
    (ARTIFACTS_DIR / "latest_briefing.md").write_text(markdown_text, encoding="utf-8")
    (ARTIFACTS_DIR / "latest_briefing.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def write_artifacts(connection: sqlite3.Connection, clusters: list[dict[str, Any]], briefing: dict[str, Any]) -> None:
    overview = get_overview(connection)
    artifact_payload = {
        "generated_at": utcnow_iso(),
        "overview": overview,
        "top_clusters": clusters[:6],
        "briefing": {
            "title": briefing["title"],
            "created_at": briefing["created_at"],
            "summary": briefing["summary"],
        },
    }
    (ARTIFACTS_DIR / "dashboard_snapshot.json").write_text(json.dumps(artifact_payload, indent=2), encoding="utf-8")


def rebuild_pipeline(notes: str = "manual rebuild") -> dict[str, Any]:
    ensure_dirs()
    init_db()
    started_at = utcnow_iso()
    with get_connection() as connection:
        connection.execute(
            "INSERT INTO pipeline_runs (started_at, completed_at, source_count, signal_count, cluster_count, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (started_at, None, 0, 0, 0, "running", notes),
        )
        run_id = connection.execute("SELECT last_insert_rowid() AS id").fetchone()["id"]
        try:
            catalog = read_product_catalog()
            raw_signals = load_all_signals()
            latest_date = max(parse_date(signal["record_date"]) for signal in raw_signals)
            enriched = [enrich_signal(signal, latest_date) for signal in raw_signals]
            clear_tables(connection)
            insert_products(connection, catalog)
            insert_signals(connection, enriched)
            clusters = build_clusters(connection)
            briefing = build_briefing(connection, clusters)
            write_artifacts(connection, clusters, briefing)
            connection.execute(
                "UPDATE pipeline_runs SET completed_at = ?, source_count = ?, signal_count = ?, cluster_count = ?, status = ?, notes = ? WHERE id = ?",
                (utcnow_iso(), len(list(SOURCES_DIR.glob('*.csv'))), len(enriched), len(clusters), "completed", notes, run_id),
            )
            connection.commit()
            return {
                "status": "completed",
                "signal_count": len(enriched),
                "cluster_count": len(clusters),
                "briefing_title": briefing["title"],
            }
        except Exception as exc:  # pragma: no cover - surfaced in API
            connection.execute(
                "UPDATE pipeline_runs SET completed_at = ?, status = ?, notes = ? WHERE id = ?",
                (utcnow_iso(), "failed", f"{notes}: {exc}", run_id),
            )
            connection.commit()
            raise PipelineError(str(exc)) from exc


def latest_run() -> dict[str, Any] | None:
    init_db()
    with get_connection() as connection:
        row = connection.execute("SELECT * FROM pipeline_runs ORDER BY id DESC LIMIT 1").fetchone()
        return dict(row) if row else None


def auto_refresh_if_needed() -> None:
    init_db()
    run = latest_run()
    source_files = list(SOURCES_DIR.glob("*.csv"))
    latest_source_mtime = max((path.stat().st_mtime for path in source_files), default=0)
    should_build = run is None or run.get("status") != "completed"
    if run and run.get("completed_at"):
        completed = datetime.fromisoformat(run["completed_at"].replace("Z", ""))
        should_build = should_build or latest_source_mtime > completed.timestamp()
    if should_build:
        rebuild_pipeline(notes="startup refresh")


def rows_to_dicts(rows: list[sqlite3.Row]) -> list[dict[str, Any]]:
    return [dict(row) for row in rows]


def get_filters() -> dict[str, list[str]]:
    with get_connection() as connection:
        filters = {}
        for column, label in [("category", "categories"), ("region", "regions"), ("channel", "channels"), ("signal_kind", "signalKinds"), ("owner_team", "ownerTeams")]:
            rows = connection.execute(f"SELECT DISTINCT {column} AS value FROM signals WHERE {column} IS NOT NULL AND {column} != '' ORDER BY value").fetchall()
            filters[label] = [row["value"] for row in rows]
        return filters


def get_signals(
    search: str = "",
    category: str | None = None,
    region: str | None = None,
    channel: str | None = None,
    signal_kind: str | None = None,
    sort: str = "priority",
) -> list[dict[str, Any]]:
    query = "SELECT *, (severity * 0.45 + revenue_impact * 0.35 + confidence * 5 * 0.2) AS priority_index FROM signals WHERE 1=1"
    params: list[Any] = []
    if search:
        query += " AND (raw_text LIKE ? OR theme LIKE ? OR product_name LIKE ? OR category LIKE ?)"
        like = f"%{search}%"
        params.extend([like, like, like, like])
    if category:
        query += " AND category = ?"
        params.append(category)
    if region:
        query += " AND region = ?"
        params.append(region)
    if channel:
        query += " AND channel = ?"
        params.append(channel)
    if signal_kind:
        query += " AND signal_kind = ?"
        params.append(signal_kind)
    order_by = {
        "recent": "record_date DESC, id DESC",
        "severity": "severity DESC, revenue_impact DESC",
        "priority": "priority_index DESC, record_date DESC",
    }.get(sort, "priority_index DESC, record_date DESC")
    query += f" ORDER BY {order_by} LIMIT 200"
    with get_connection() as connection:
        rows = connection.execute(query, params).fetchall()
        payload = []
        for row in rows:
            item = dict(row)
            item["priority_index"] = round(item["priority_index"] * 20, 1)
            item["metadata"] = json.loads(item.pop("metadata_json"))
            payload.append(item)
        return payload


def get_clusters(category: str | None = None, signal_kind: str | None = None) -> list[dict[str, Any]]:
    query = "SELECT * FROM clusters WHERE 1=1"
    params: list[Any] = []
    if category:
        query += " AND category = ?"
        params.append(category)
    if signal_kind:
        query += " AND signal_kind = ?"
        params.append(signal_kind)
    query += " ORDER BY priority_score DESC, updated_at DESC"
    with get_connection() as connection:
        rows = connection.execute(query, params).fetchall()
        payload = []
        for row in rows:
            item = dict(row)
            item["evidence"] = json.loads(item.pop("evidence_json"))
            payload.append(item)
        return payload


def get_cluster_detail(cluster_id: int) -> dict[str, Any] | None:
    with get_connection() as connection:
        cluster = connection.execute("SELECT * FROM clusters WHERE id = ?", (cluster_id,)).fetchone()
        if not cluster:
            return None
        cluster_dict = dict(cluster)
        cluster_dict["evidence"] = json.loads(cluster_dict.pop("evidence_json"))
        signals = connection.execute(
            "SELECT * FROM signals WHERE cluster_key = ? ORDER BY record_date DESC, severity DESC",
            (cluster_dict["cluster_key"],),
        ).fetchall()
        cluster_dict["signals"] = [
            {
                **dict(signal),
                "metadata": json.loads(signal["metadata_json"]),
            }
            for signal in signals
        ]
        return cluster_dict


def get_latest_briefing() -> dict[str, Any] | None:
    with get_connection() as connection:
        row = connection.execute("SELECT * FROM briefings ORDER BY id DESC LIMIT 1").fetchone()
        if not row:
            return None
        payload = json.loads(row["generated_json"])
        payload["id"] = row["id"]
        payload["markdown"] = row["generated_markdown"]
        return payload


def get_competitor_pressure() -> list[dict[str, Any]]:
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT competitor_name, category, COUNT(*) AS mentions,
                   ROUND(AVG(revenue_impact), 2) AS avg_impact,
                   MAX(record_date) AS latest_signal,
                   GROUP_CONCAT(DISTINCT region) AS regions
            FROM signals
            WHERE competitor_name IS NOT NULL AND competitor_name != ''
            GROUP BY competitor_name, category
            ORDER BY avg_impact DESC, mentions DESC
            """
        ).fetchall()
        payload = []
        for row in rows:
            payload.append(
                {
                    **dict(row),
                    "regions": [item.strip() for item in row["regions"].split(",") if item.strip()] if row["regions"] else [],
                }
            )
        return payload


def get_overview(connection: sqlite3.Connection | None = None) -> dict[str, Any]:
    owns_connection = connection is None
    connection = connection or get_connection()
    try:
        signal_count = connection.execute("SELECT COUNT(*) AS value FROM signals").fetchone()["value"]
        cluster_count = connection.execute("SELECT COUNT(*) AS value FROM clusters").fetchone()["value"]
        issue_count = connection.execute("SELECT COUNT(*) AS value FROM signals WHERE signal_kind = 'issue'").fetchone()["value"]
        opportunity_count = connection.execute("SELECT COUNT(*) AS value FROM signals WHERE signal_kind = 'opportunity'").fetchone()["value"]
        competitor_count = connection.execute("SELECT COUNT(*) AS value FROM signals WHERE signal_kind = 'competitor'").fetchone()["value"]
        categories = rows_to_dicts(connection.execute(
            "SELECT category, COUNT(*) AS signals, ROUND(AVG(severity), 2) AS avg_severity FROM signals GROUP BY category ORDER BY signals DESC"
        ).fetchall())
        channels = rows_to_dicts(connection.execute(
            "SELECT channel, COUNT(*) AS signals FROM signals GROUP BY channel ORDER BY signals DESC"
        ).fetchall())
        top_clusters = get_clusters()[:6]
        briefing = get_latest_briefing()
        return {
            "kpis": {
                "signals": signal_count,
                "clusters": cluster_count,
                "issues": issue_count,
                "opportunities": opportunity_count,
                "competitorSignals": competitor_count,
            },
            "categorySummary": categories,
            "channelMix": channels,
            "topClusters": top_clusters,
            "briefing": briefing,
            "executiveActions": [
                {
                    "title": cluster["headline"],
                    "owner": cluster["owner_team"],
                    "priority": cluster["priority_score"],
                    "action": cluster["recommended_action"],
                }
                for cluster in top_clusters[:4]
            ],
        }
    finally:
        if owns_connection:
            connection.close()


def get_pipeline_status() -> dict[str, Any]:
    run = latest_run() or {}
    source_manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {"datasets": []}
    return {
        "databasePath": str(DB_PATH),
        "artifactsPath": str(ARTIFACTS_DIR),
        "run": run,
        "sources": source_manifest["datasets"],
    }
