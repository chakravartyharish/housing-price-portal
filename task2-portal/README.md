# Task 2 — Multi-Application Next.js Portal (Implementation Plan & Scaffold)

A unified Next.js portal hosting **two independent applications** with different
backends, both talking to the Task 1 ML container.

- **App 1 — Property Value Estimator** → Python (FastAPI) backend
- **App 2 — Property Market Analysis** → Java (Spring Boot 3.4.4) backend

This document started as the build plan and now also documents the finished
implementation. Task 1 is the shared dependency for everything below.

---

## ✅ Status — built & verified end-to-end

All four services run together with a single `docker compose up --build` from the
repo root and were verified end-to-end (browser → Next.js SSR → backend → ML model):

| Service | Tech | Port | Role |
|---|---|---|---|
| `ml-api` | Python · FastAPI | 8000 | Task 1 ML model (`/predict`, `/model-info`) |
| `app1-backend` | Python · FastAPI | 8001 | Estimator BFF → ML API |
| `app2-backend` | Java 21 · Spring Boot 3.4.4 | 8080 | Market analysis: cached stats + what-if |
| `web` | Next.js 16 · App Router | 3000 | Portal hosting both apps |

**Run it**

```bash
docker compose up --build      # from the repo root, then open http://localhost:3000
```

**Portal routes**

- `/` — landing / app switcher
- `/estimator`, `/estimator/history`, `/estimator/compare` — App 1
- `/market`, `/market/properties`, `/market/what-if` — App 2

**App 2 API (Java)** — `GET /api/market/stats` (cached, Caffeine), `GET /api/market/properties`
(server-side filter + sort), `POST /api/market/what-if` (→ ML model), `GET /api/market/export`
(CSV), `GET /health`. Validation failures return RFC-7807 problem responses; an
unreachable model returns `502`.

> Implementation notes: the data-driven RSC pages use `export const dynamic =
> "force-dynamic"` so they render against the live backend at request time rather
> than being prerendered at Docker-build time (when no backend is reachable).
> `NEXT_PUBLIC_*` URLs are baked in for browser fetches; `APP*_API_URL` internal
> hostnames are used for server-side fetches inside the compose network.

---

## 1. Target folder structure

```
task2-portal/
├── web/                          # Next.js 15 App Router (TypeScript)
│   ├── app/
│   │   ├── layout.tsx            # root layout: shared nav, theme, error boundary
│   │   ├── globals.css           # Tailwind base
│   │   ├── loading.tsx           # layout-level loading state
│   │   ├── error.tsx             # layout-level error boundary
│   │   ├── page.tsx              # portal landing / app switcher
│   │   ├── estimator/            # === App 1 ===
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx          # RSC: loads model-info server-side
│   │   │   ├── loading.tsx
│   │   │   ├── history/page.tsx  # previous estimates
│   │   │   └── compare/page.tsx  # side-by-side comparison view
│   │   ├── market/               # === App 2 ===
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx          # RSC: loads aggregate stats from Java backend
│   │   │   ├── loading.tsx
│   │   │   └── what-if/page.tsx  # what-if analysis tool
│   │   └── api/                  # Next route handlers (thin proxy where useful)
│   ├── components/
│   │   ├── ui/                   # shared design system (Button, Card, Input, Table…)
│   │   ├── nav/AppNav.tsx        # cross-app navigation
│   │   ├── estimator/            # PropertyForm, ResultTable, PriceChart, HistoryList…
│   │   └── market/               # FilterBar, MarketDashboard, WhatIfPanel, DataTable…
│   ├── hooks/                    # usePrediction, useEstimateHistory, useMarketData…
│   ├── lib/                      # api clients, validation schemas (zod), formatters
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── app1-backend/                 # Python FastAPI BFF for the Estimator
│   ├── app/
│   │   ├── main.py               # /estimate, /estimate/batch, /model-info proxy
│   │   ├── schemas.py            # request/response validation
│   │   └── ml_client.py          # httpx client → Task 1 ML API
│   ├── requirements.txt
│   └── Dockerfile
│
└── app2-backend/                 # Java 21 + Spring Boot 3.4.4 for Market Analysis
    ├── src/main/java/com/portal/market/
    │   ├── MarketApplication.java
    │   ├── controller/MarketController.java   # REST endpoints
    │   ├── service/MarketService.java         # aggregate stats + caching
    │   ├── service/MlClient.java              # WebClient → Task 1 ML API
    │   ├── model/…                            # DTOs
    │   └── config/CacheConfig.java            # @EnableCaching (Caffeine)
    ├── src/main/resources/
    │   ├── application.yml
    │   └── data/house_price_dataset.csv
    ├── pom.xml
    └── Dockerfile
```

---

## 2. Shared portal layout & design system

- **Root `app/layout.tsx`** renders a persistent top nav (`AppNav`) with links to
  `/estimator` and `/market`, a shared font/theme, and wraps children in a React
  **error boundary** (`error.tsx`) and **Suspense loading** (`loading.tsx`).
- **Design system** in `components/ui/` (Button, Card, Input, Select, Table,
  Badge, Tabs, Toast). Single Tailwind theme (`tailwind.config.ts`) with shared
  color tokens, spacing, and typography so both apps look cohesive.
- **Accessibility (WCAG)**: semantic landmarks, labelled form controls,
  `aria-live` for async results, visible focus rings, AA contrast, full keyboard
  nav. Use Radix primitives (or shadcn/ui) for accessible behaviour out of the box.
- **Transitions**: App Router route transitions + Tailwind `transition` utilities;
  optional `framer-motion` for page/state animations.

**Server vs client components**
- RSC (server) for initial data loads: `model-info` on the estimator page,
  aggregate stats on the market page (fetched on the server, streamed to client).
- Client components for interactive bits: the form, charts, filters, what-if sliders.

---

## 3. App 1 — Property Value Estimator (Python backend)

### Frontend
- `PropertyForm` (client component): all 7 model fields. **Client-side validation
  with `zod` + `react-hook-form`** mirroring the ML API bounds, inline error
  messages, disabled submit until valid.
- Results shown **two ways**: a `ResultTable` and a `PriceChart` (Recharts bar
  chart of predicted price, and feature contribution if desired).
- **History feature**: `useEstimateHistory` custom hook persists previous
  estimates in client state (React context / `useReducer`); `HistoryList`
  renders them with timestamps.
- **Comparison view** (`/estimator/compare`): pick 2–4 saved estimates and show
  them side-by-side in a comparison table + grouped bar chart.

### Backend (FastAPI BFF, `app1-backend`)
- `POST /estimate` and `POST /estimate/batch`: validate form payloads, forward to
  the Task 1 ML API (`/predict`) via an `httpx` client, normalise errors.
- `GET /model-info`: proxy/transform Task 1 `/model-info` for the form metadata.
- Robust validation + error handling; returns typed, frontend-friendly errors.

### API contract (App 1 BFF)
```jsonc
POST /estimate
  body:  { square_footage, bedrooms, bathrooms, year_built,
           lot_size, distance_to_city_center, school_rating }
  200:   { predicted_price, currency, features, model_version }
  422:   { detail: [ { field, message } ] }
```

---

## 4. App 2 — Property Market Analysis (Java backend)

### Frontend
- **Interactive dashboard**: KPI cards (avg price, $/sqft, count) + charts
  (price distribution, price vs sqft scatter, price by school-rating band).
- **Filters** (`FilterBar`): bedrooms, price range, year-built range, school
  rating — drive both charts and the data table.
- **What-if tool** (`/market/what-if`): sliders for features → calls the model
  (through the Java backend) and shows the predicted price updating live.
- **Data export**: CSV (client-side from current view) and **PDF** (e.g.
  `jspdf` / `react-pdf`) of the dashboard summary.
- **Responsive data table** with client-side sorting + filtering
  (e.g. TanStack Table).

### Backend (Spring Boot 3.4.4, Java 21, `app2-backend`)
- Loads `house_price_dataset.csv` at startup into memory.
- REST endpoints:
  ```
  GET  /api/market/stats              # aggregate statistics (overall + by segment)
  GET  /api/market/properties         # filtered/sorted property rows
  GET  /api/market/segments?by=...    # group-by aggregations
  POST /api/market/what-if            # forwards features to ML API, returns prediction
  GET  /api/market/export?format=csv  # server-side CSV export
  ```
- **Aggregate statistics**: mean/median/min/max price, price-per-sqft, counts by
  bedroom / school-rating / year-built bands.
- **ML integration**: Spring `WebClient` → Task 1 ML API `/predict` for what-if.
- **Caching**: Spring Cache + Caffeine (`@Cacheable`) on stats/segments for
  performance; cache evicted only if the dataset reloads.

---

## 5. Data fetching & state strategy

- **Initial loads** via RSC (`fetch` in server components) for `model-info` and
  market stats → fast first paint, no client waterfalls.
- **Mutations / interactions** via client components + custom hooks
  (`usePrediction`, `useMarketData`) wrapping `fetch`; optionally SWR/React Query
  for caching + revalidation.
- **Form state**: `react-hook-form` + `zod` resolver.
- **History/comparison state**: React context + `useReducer` (in-memory; could be
  upgraded to persisted storage if required).
- **Error/loading**: route-level `loading.tsx` + `error.tsx`, plus per-request
  error states surfaced as accessible toasts/inline messages.

---

## 6. Local orchestration

All four services (ML API, App 1 BFF, App 2 Java, Next.js) run together via the
root `docker-compose.yml`. Service URLs are passed as env vars so the BFF and the
Java backend both point at the Task 1 ML container:

```
ML_API_URL=http://ml-api:8000
NEXT_PUBLIC_APP1_URL=http://localhost:8001
NEXT_PUBLIC_APP2_URL=http://localhost:8080
```

---

## 7. Ordered execution checklist

1. `npx create-next-app@latest web --ts --tailwind --app --eslint`
2. Build the shared layout, `AppNav`, design-system primitives, error/loading.
3. Scaffold `app1-backend` FastAPI BFF + `ml_client.py`; wire `/estimate`.
4. Build the Estimator form (zod + react-hook-form), result table + chart.
5. Add history (context/reducer) + comparison view.
6. Bootstrap `app2-backend` via Spring Initializr (Java 21, Spring Boot 3.4.4,
   Web + Cache + WebFlux); load CSV; implement stats + caching.
7. Build the Market dashboard, filters, data table, what-if tool, CSV/PDF export.
8. Add Dockerfiles for both backends; extend `docker-compose.yml`.
9. Accessibility pass (WCAG), responsive QA, transitions polish.
10. README per app + run instructions; final end-to-end demo.

---

## 8. Why this satisfies the brief

- **Two independent apps, two backend technologies** (Python + Java), one portal.
- **App Router** for routing between *and within* apps; **RSC** for initial loads;
  client components for interactivity; **custom hooks** for shared logic.
- **Tailwind** responsive + **WCAG** accessible UI, loading states, error
  boundaries, smooth transitions, cohesive design system.
- Both apps **integrate with the Task 1 ML container** — App 1 for single/batch
  estimates, App 2 for what-if analysis — with **caching** on the Java side.
