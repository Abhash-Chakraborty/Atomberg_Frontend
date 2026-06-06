.PHONY: build check dev down

build:
	docker compose build

check:
	cd frontend && npm run check
	PYTHONPATH=backend python3 -m compileall -q backend/app

dev:
	docker compose up --build

down:
	docker compose down
