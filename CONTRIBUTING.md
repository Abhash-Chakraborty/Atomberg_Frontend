# Contributing

## Setup

1. Copy `.env.example` to `.env` only when overriding defaults.
2. Run `docker compose up --build`.
3. Open `http://localhost:3002`.

## Quality checks

Run before committing:

```bash
make check
docker compose config
```

Frontend-only commands:

```bash
cd frontend
npm ci
npm run lint
npm run typecheck
npm run build
```

## Repository rules

- Keep generated databases, pipeline artifacts, build output, and secrets out of Git.
- Commit source datasets under `backend/data/sources/` when they are required for the demo.
- Use focused Conventional Commits.
- Keep API changes backward compatible with the frontend unless both are updated in the same commit.
- Add shared UI behavior through `frontend/src/components/ui/` and the shared `cn()` utility.
- Do not introduce default shadcn styling without adapting it to `DESIGN.md`.
