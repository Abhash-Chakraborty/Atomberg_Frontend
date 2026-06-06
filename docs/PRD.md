# Atomberg Voice of Market Product R&D Engine — PRD

**Owner:** Future Labs / Forward Deployment AI Team  
**Client:** Atomberg  
**Stage:** Prototype PRD  
**Version:** v0.1  
**Document goal:** Define a prototype product that converts fragmented market signals into prioritized product and R&D decisions.

---

## 1. Executive Summary

Atomberg has expanded from BLDC fans into adjacent home-tech categories such as smart locks, mixer grinders, and water purifiers. As the catalog grows, feedback becomes fragmented across e-commerce reviews, retailer conversations, field sales notes, installation issues, returns, and competitor launches.

The **Voice of Market Product R&D Engine** is an internal AI product that ingests these signals, normalizes them, clusters them into actionable themes, and produces a weekly decision layer for product, category, and leadership teams.

The prototype should answer:
- What are customers, dealers, and the market actually saying?
- Which product issues matter most commercially?
- What features or defects are emerging by product, SKU, and region?
- What should product, quality, and GTM teams do next?

This is **not** a support or call-center tool. It is an **internal product intelligence system**.

---

## 2. Product Vision

Build an AI operating layer that helps Atomberg decide:
- what to fix,
- what to improve,
- what to launch,
- what to message differently,
- and what to prioritize next.

---

## 3. Problem Statement

Today, most consumer hardware brands face these issues:
- Feedback exists in multiple silos.
- Teams cannot tell signal from noise.
- Product decisions are often based on anecdotes.
- Important defects surface too late.
- Feature prioritization is disconnected from revenue impact.
- Competitor intelligence is reviewed manually and inconsistently.

For Atomberg, these risks compound as it expands across categories and channels.

---

## 4. Goals

### Primary goals
1. Aggregate voice-of-market data into one analysis layer.
2. Detect product issues, feature requests, and competitor pressure early.
3. Prioritize insights by business impact, severity, frequency, and confidence.
4. Generate clear weekly recommendations for Product, R&D, QA, and GTM.

### Prototype goals
1. Prove that fragmented feedback can be unified.
2. Show high-quality AI clustering and summarization.
3. Produce executive-ready insight dashboards and recommendation memos.
4. Simulate a credible operating workflow for Atomberg teams.

### Non-goals
- Customer ticket handling
- Agentic support chat
- CRM replacement
- Full ERP integration in phase 1
- Automated product changes without human approval

---

## 5. Target Users

### Primary users
- Head of Product
- Product Managers
- R&D / Engineering leads
- Quality / Reliability teams
- Category leaders

### Secondary users
- Sales leadership
- GTM / Product marketing
- Founders / executive leadership
- Field intelligence / channel teams

---

## 6. Core Use Cases

1. **Defect Detection**  
   Identify recurring complaints like noise, installation issues, app pairing failures, leakage, heating, vibration, durability, or lock calibration errors.

2. **Feature Opportunity Discovery**  
   Surface repeated requests like remote control behavior, motor performance preferences, smart integrations, purifier maintenance UX, or lock usage workflows.

3. **Competitive Signal Tracking**  
   Detect when competitors gain traction due to features, price points, aesthetics, service perception, or packaging.

4. **Geo / Channel Pattern Analysis**  
   Compare issues by city, climate zone, channel, or SKU family.

5. **Decision Recommendation Generation**  
   Recommend actions such as:
   - investigate a specific defect,
   - revise packaging or onboarding,
   - adjust messaging,
   - change feature roadmap priority,
   - escalate supplier or quality review.

6. **Launch Readiness Feedback Loop**  
   For a new SKU, monitor early reviews and field notes to assess launch health within the first 30–60 days.

---

## 7. Prototype Scope

### In scope for prototype
- Unified ingestion from selected sample data sources
- Batch ETL / processing pipeline
- Theme extraction and clustering
- Sentiment + issue/feature classification
- Product/SKU/category tagging
- Competitor mention detection
- Insight scoring and prioritization
- Dashboard UI
- Weekly briefing output
- Recommendation generation with evidence links

### Recommended prototype categories
Use 2–3 categories for the demo:
- Smart ceiling fans
- Mixer grinders
- Smart locks

This keeps the prototype broad enough to show category intelligence, but narrow enough to build fast.

---

## 8. Functional Requirements

### FR1. Data ingestion
The system must ingest structured and unstructured feedback from:
- e-commerce reviews
- retailer/distributor notes
- field sales/promoter reports
- returns / warranty reason codes
- public competitor reviews
- YouTube comments and product discussion snippets

### FR2. Data normalization
The system must standardize records into a shared schema:
- source
- date
- category
- product / SKU
- region
- channel
- raw text
- metadata
- derived labels

### FR3. AI enrichment
The system must generate:
- sentiment
- theme / topic
- issue type
- feature request type
- severity
- confidence
- product area impacted
- competitor mention
- suggested owner function

### FR4. Insight clustering
The system must group similar records into clusters such as:
- motor noise
- app pairing difficulty
- lock battery anxiety
- jar cleaning friction
- purifier filter replacement confusion

### FR5. Prioritization
The system must score clusters using:
- frequency
- sentiment intensity
- recency
- spread across channels
- spread across regions
- business relevance
- prototype-configurable weightings

### FR6. Recommendation engine
The system must generate human-readable next actions for:
- Product
- R&D
- QA
- GTM
- Category leadership

### FR7. Evidence traceability
Each insight must link back to underlying quotes, reviews, or notes so users can verify the reasoning.

### FR8. Dashboard and briefing
The system must support:
- category overview
- issue leaderboard
- feature request leaderboard
- competitor insights
- geo/channel slice
- weekly memo export

---

## 9. Non-Functional Requirements

- Response time for dashboard queries under 3 seconds for prototype datasets
- Daily or on-demand batch refresh is acceptable for prototype
- Human review must remain in the loop for recommendations
- All sensitive internal notes must be role-restricted
- Architecture must be extensible to real enterprise integrations later

---

## 10. Data Sources

### Prototype data sources
#### External / public
- Atomberg product reviews from major marketplaces
- Competitor product reviews
- YouTube comments on relevant product videos
- Public product Q&A sections where available

#### Internal / simulated
- CSV export of field sales notes
- retailer feedback spreadsheet
- return / warranty reasons sample
- QA issue log sample
- launch feedback notes

### Suggested prototype rule
For the demo, combine:
- **real public signals** for credibility
- **synthetic but realistic internal datasets** for depth

This gives a believable demo without waiting for enterprise integrations.

---

## 11. Data Outputs

The product should produce:

### Dashboard outputs
- Top emerging issues
- Top requested features
- Heatmap by category / region / channel
- Competitor comparison themes
- Trend lines over time

### Decision outputs
- Weekly executive memo
- Product manager insight queue
- QA escalation queue
- GTM messaging changes
- launch watchlist

### Data exports
- CSV / JSON insight exports
- PDF or markdown briefing
- API output for downstream systems later

---

## 12. User Experience Requirements

### Main screens
1. **Executive Overview**  
   Top issues, feature requests, risk alerts, opportunity alerts.

2. **Insight Explorer**  
   Search and filter by category, product, theme, source, geography, time.

3. **Cluster Detail View**  
   Theme summary, volume trend, sample quotes, impacted SKUs, recommended actions.

4. **Competitor Lens**  
   Compare Atomberg vs key competitors on specific themes.

5. **Weekly Brief Generator**  
   One-click generation of a leadership-ready insight memo.

### UX principles
- leadership-friendly
- evidence-linked
- easy to scan
- opinionated prioritization
- minimal manual tagging

---

## 13. Proposed Prototype Workflow

1. Ingest raw public and simulated internal data.
2. Normalize into a shared schema.
3. Run AI enrichment and tagging.
4. Cluster similar records.
5. Score cluster importance.
6. Generate insight summaries and recommendations.
7. Surface results in dashboard + weekly memo.
8. Human reviewer approves or edits outputs.

---

## 14. Success Metrics

### Prototype success metrics
- 80%+ of sampled records correctly mapped to category/product/theme in review sessions
- Meaningful issue clusters surfaced without manual reading of all records
- Leadership can understand top 5 issues in under 5 minutes
- Product team can identify at least 3 credible actions from the demo
- Positive user reaction to evidence traceability and prioritization quality

### Long-term product metrics
- reduced time to detect quality issues
- reduced manual review effort
- faster roadmap prioritization
- improved review ratings after corrective actions
- improved launch learning loops

---

## 15. Risks and Mitigations

### Risk: noisy public review data
**Mitigation:** weighted confidence, deduping, source weighting, human review.

### Risk: synthetic internal data feels fake
**Mitigation:** base simulations on realistic product failure modes and actual market language patterns.

### Risk: LLM summaries become generic
**Mitigation:** require quote-backed summaries and structured extraction before generation.

### Risk: missing SKU mapping
**Mitigation:** maintain product alias dictionary and manual override table.

### Risk: stakeholder expects production-grade integrations immediately
**Mitigation:** clearly label prototype vs production roadmap.

---

## 16. Recommended Demo Narrative

"Atomberg is entering a multi-category phase. The difficulty is no longer collecting feedback — it is converting fragmented market noise into product decisions. This system ingests market signals, identifies what is breaking, what customers want, what competitors are winning on, and what Atomberg should do next."

---

## 17. Deliverables for Prototype Phase

1. PRD document
2. System architecture document
3. Data model / schema spec
4. UI wireframe or frontend prototype
5. Working backend prototype
6. Sample dataset pack
7. Insight generation pipeline
8. Demo script
9. Weekly memo sample output
10. Production roadmap for phase 2

---

## 18. Production Roadmap After Prototype

### Phase 2
- direct ingestion from internal tools
- near-real-time ingestion
- role-based access controls
- annotation / feedback loop for model improvement
- JIRA / Linear integration for issue routing
- stronger forecasting and launch monitoring

### Phase 3
- supplier / component-level issue tracing
- forecast impact on sales or returns
- roadmap simulation and what-if analysis
- multilingual market feedback understanding at scale

---

## 19. Open Questions

1. Which categories should be in the first demo?
2. Which competitor set should be benchmarked?
3. Can Atomberg provide anonymized internal samples?
4. Should the first version optimize for leadership dashboards or PM workflows?
5. Do we need Hindi + Hinglish + English review understanding in phase 1?

---

## 20. Final Recommendation

Build the first prototype as an **internal product intelligence cockpit** with:
- strong evidence traceability,
- excellent clustering,
- high-quality insight summaries,
- and a premium leadership-facing dashboard.

That is the sharpest wedge for a Future Labs demo.