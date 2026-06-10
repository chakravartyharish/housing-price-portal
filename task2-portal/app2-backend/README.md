# App 2 — Property Market Analysis (Java · Spring Boot)

The market-analysis backend for the portal's second app. Loads the housing
dataset into memory, serves cached aggregate statistics, and runs what-if
pricing by delegating to the Task 1 ML model.

- **Java 21**, **Spring Boot 3.4.4** (Web + WebFlux + Cache + Validation)
- **Caching**: Spring Cache backed by **Caffeine** (`@Cacheable` on the heavy
  stats aggregation; configured in `application.yml`)
- **ML integration**: Spring `WebClient` → Task 1 ML API `/predict`

## Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Liveness; reports how many properties loaded |
| `GET` | `/api/market/stats` | Cached aggregate stats (price/sqft summaries, bedroom segments, price histogram) |
| `GET` | `/api/market/properties` | Property rows with optional `minPrice`, `maxPrice`, `bedrooms`, `sortBy`, `order` |
| `POST` | `/api/market/what-if` | Validated features → ML prediction + market context |
| `GET` | `/api/market/export` | CSV export of the (optionally filtered) rows |

Validation failures return RFC-7807 problem responses (`400`); an unreachable
model service returns `502`.

## Configuration

| Property (env var) | Default | Purpose |
|---|---|---|
| `ml.api.url` (`ML_API_URL`) | `http://localhost:8000` | Base URL of the Task 1 ML API |
| `cors.allowed-origins` (`CORS_ALLOWED_ORIGINS`) | `http://localhost:3000` | Allowed browser origin(s) |
| `server.port` | `8080` | HTTP port |

## Run

```bash
# Requires a JDK 21 and the ML API reachable at ML_API_URL.
./mvnw spring-boot:run            # or: mvn spring-boot:run
mvn test                          # unit + web-layer tests

# Or via the whole stack (recommended):
docker compose up --build         # from the repo root
```
