Use this as your next Hermes message:

```text
/goal Build the Atomberg Voice of Market Product R&D Engine to a usable demo inside /home/ubuntu/projects/atomberg-vom-rd-engine. Work autonomously in a long loop until the product is genuinely working end-to-end, or until you hit a hard blocker that requires Abhash. Use the codex skill, Codex CLI, and parallel sub-agent orchestration wherever they materially speed up delivery. If Codex CLI, npm, or Codex authentication are missing or broken, install/fix what you can locally; if auth or permissions still block progress, immediately message me with the exact thing you need and then continue on every other unblocked part.

Primary objective:
Turn the current starter into a polished, local-first, dockerized product that Future Labs can demo to Atomberg as a differentiated market-intelligence / product-R&D operating system — not support automation, not call-center tooling, not customer-care triage.

Your execution rules:
- Stay inside /home/ubuntu/projects/atomberg-vom-rd-engine unless there is a strong reason not to.
- Keep everything runnable locally on this machine: frontend, backend, storage, jobs, demo data, and any scripts.
- Prefer Docker / Docker Compose for all services.
- Fetch any needed public data, design inspiration, docs, or examples from the internet and persist them locally in the repo.
- Use the files already in this repo as source-of-truth context: docs/PRD.md, docs/ARCHITECTURE_AND_PROTOTYPE_PLAN.md, DESIGN.md, and prompts/.
- Use getdesign.md to select or adapt a design direction that fits this product, and keep the visual language aligned with Futurelab Studios' premium strategic aesthetic.
- If useful, create additional docs inside docs/ for decisions, architecture notes, TODOs, and demo scripts.
- Use sub-agents for parallel workstreams such as backend, frontend, data pipelines, design system, and demo content.
- Keep a running task list and update it as work progresses.
- Verify every major milestone by actually running builds, tests, containers, scripts, and health checks.
- Do not stop at plans or scaffolds; keep going until there is a real demo.

Concrete deliverables:
1. A polished frontend with premium UI, not a generic admin template.
2. A backend with real flows for ingesting / normalizing / prioritizing signals, even if seeded with local demo datasets initially.
3. Local persistence for demo data and artifacts.
4. Search / filtering / prioritization workflows.
5. Executive summary or memo generation flow.
6. Dockerized one-command startup.
7. Clear README with run/demo instructions.
8. A public-access path for review: if a direct VS Code tunnel URL to the running app can be produced locally, produce it; otherwise give me the precise next manual step and continue everything else.

Suggested work decomposition:
- Agent 1: product architecture + backend APIs + persistence
- Agent 2: frontend UX + component system + dashboard flows
- Agent 3: ingestion/demo dataset + memo/export/demo storytelling

Important product direction:
This should feel like a command center for market signals, product quality intelligence, retailer/channel insight, and GTM recommendations. Bias toward something strategic, novel, and demo-worthy for Atomberg leadership.

When you finish each meaningful chunk, keep going to the next one automatically. Only interrupt me when you need a credential, approval, missing auth, or an irreducible product decision.
```