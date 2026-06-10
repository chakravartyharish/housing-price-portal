# Housing Price Portal — Full-Stack Interview Project

A monorepo covering both interview tasks:

1. **Task 1 — Housing Price Prediction API** (Python · FastAPI · scikit-learn) — **✅ built, tested, containerised, and working.**
2. **Task 2 — Multi-Application Next.js Portal** (Next.js App Router + Python FastAPI BFF + Java Spring Boot) — **📋 fully planned and scaffolded** (see [`task2-portal/README.md`](./task2-portal/README.md)).

> Status: Task 1 is complete and demoable today via Swagger. Task 2 has a
> detailed, build-ready implementation plan and folder scaffold so it can be
> executed straight through.

```
housing-price-portal/
├── task1-ml-api/      # ✅ FastAPI + scikit-learn ML service (Dockerised)
├── task2-portal/      # 📋 Next.js portal + Python BFF + Java backend (plan + scaffold)
├── docs/
│   └── DEPLOYMENT.md  # local Docker Compose + cloud deploy notes
├── docker-compose.yml # orchestrates all services for a local demo
└── README.md          # you are here
```

## Architecture at a glance

```
                       ┌─────────────────────────────┐
                       │   Next.js Portal (App Router)│
                       │   shared layout + nav + UI    │
                       └───────────┬─────────┬─────────┘
            App 1 (Python BFF)     │         │   App 2 (Java backend)
        Property Value Estimator   │         │   Property Market Analysis
                       ┌───────────▼──┐   ┌──▼──────────────┐
                       │ FastAPI BFF  │   │ Spring Boot API │
                       │ (forms,      │   │ (aggregates,    │
                       │  validation) │   │  caching, CSV)  │
                       └───────┬──────┘   └────────┬────────┘
                               │                   │
                               └─────────┬─────────┘
                                         ▼
                          ┌──────────────────────────────┐
                          │  Task 1 ML API (FastAPI)      │
                          │  /predict /model-info /health │
                          └──────────────────────────────┘
```

Both Task 2 apps talk to the **same** Task 1 ML container — exactly as the brief
requires "both capable of interacting with the ML model from Task 1."

## Quick start — Task 1 (works now)

```bash
cd task1-ml-api
docker build -t housing-price-api:latest .
docker run -p 8000:8000 housing-price-api:latest
# open http://localhost:8000/docs
```

Or run the whole intended stack via Compose (Task 1 today; Task 2 services wire
in as they're built):

```bash
docker compose up --build
```

## Tech stack

| Layer            | Technology                                  |
|------------------|---------------------------------------------|
| ML model & API   | Python 3.12, FastAPI, scikit-learn, Pydantic v2 |
| Portal frontend  | Next.js (App Router), React, Tailwind CSS   |
| App 1 backend    | Python 3.12, FastAPI (BFF)                  |
| App 2 backend    | Java 21, Spring Boot 3.4.4                  |
| Packaging        | Docker, Docker Compose                       |

## Deliverables checklist

**Task 1**
- [x] Source code (this repo)
- [x] `/predict` (single + batch), `/model-info`, `/health` endpoints
- [x] scikit-learn regression model with performance metrics
- [x] Dockerfile (multi-stage, non-root, healthcheck)
- [x] Live demo via Swagger / OpenAPI at `/docs`
- [x] Automated tests (`pytest`, 7 passing)

**Task 2** — see [`task2-portal/README.md`](./task2-portal/README.md) for the
detailed, step-by-step build plan, component breakdown, API contracts, and
folder scaffold.

See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for local + cloud deployment.
