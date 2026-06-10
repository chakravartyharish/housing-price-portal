# Task 1 — Housing Price Prediction Model API

A containerised regression service that predicts housing prices from property
features. Built with **FastAPI**, **scikit-learn**, and **Python 3.12**.

## Endpoints

| Method | Path          | Description                                              |
|--------|---------------|----------------------------------------------------------|
| `GET`  | `/health`     | Liveness/readiness check; reports whether the model is loaded. |
| `GET`  | `/model-info` | Model type, coefficients, intercept, and performance metrics. |
| `POST` | `/predict`    | Single **or** batch price predictions.                   |
| `GET`  | `/docs`       | Interactive Swagger / OpenAPI UI.                        |
| `GET`  | `/openapi.json` | Raw OpenAPI schema.                                    |

The `/predict` endpoint accepts three equivalent request shapes:

```jsonc
// 1) a single object
{ "square_footage": 1850, "bedrooms": 3, "bathrooms": 2.0, "year_built": 1998,
  "lot_size": 7500, "distance_to_city_center": 5.6, "school_rating": 8.2 }

// 2) a JSON array (batch)
[ { ... }, { ... } ]

// 3) a batch wrapper object
{ "items": [ { ... }, { ... } ] }
```

## Features (model inputs)

`square_footage`, `bedrooms`, `bathrooms`, `year_built`, `lot_size`,
`distance_to_city_center`, `school_rating` → predicts `price` (USD).

## The model (configurable: Linear or Ridge)

A scikit-learn `Pipeline` of `StandardScaler → <regressor>`, trained on the
provided 50-row dataset. Scaling keeps the optimisation well-conditioned; the
reported coefficients are transformed back into the **original feature space**
so they read as "dollars per unit of feature" and remain interpretable.

The regressor is **selectable** via env var or CLI flag:

| `MODEL_TYPE` | Estimator          | Notes                                            |
|--------------|--------------------|--------------------------------------------------|
| `linear` (default) | `LinearRegression` | Best raw fit; coefficients can flip sign under collinearity. |
| `ridge`      | `Ridge(alpha=…)`   | L2-regularised; **stable, sensible coefficient signs**. |

```bash
# choose at train time
python -m app.train                       # linear (default)
python -m app.train --model ridge --alpha 10
# or via environment variables
MODEL_TYPE=ridge RIDGE_ALPHA=10 python -m app.train
```

Performance on this dataset (held-out 20% test split + 5-fold CV):

- **Linear**: Test R² ≈ **0.98**, MAE ≈ **$7.9k**, RMSE ≈ **$10.3k**
- **Ridge (α=10)**: Test R² ≈ **0.97** — slightly lower, but coefficients become
  sensible (e.g. `square_footage`, `bedrooms`, `bathrooms` all positive).

> Why both? On this small synthetic dataset the features are highly collinear, so
> plain OLS flips a couple of coefficient signs (a well-known multicollinearity
> artefact). Ridge trades a sliver of R² for interpretable, stable coefficients.
> Pick whichever the demo calls for — the API surfaces the active model and
> `alpha` in `/model-info` → `metadata`.

## Run locally (without Docker)

```bash
cd task1-ml-api
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
python -m app.train            # trains + saves models/model.joblib
uvicorn app.main:app --reload  # serves on http://localhost:8000
```

Open http://localhost:8000/docs for Swagger.

## Run tests

```bash
source .venv/bin/activate
pytest -v
```

## Run with Docker

```bash
cd task1-ml-api
docker build -t housing-price-api:latest .
docker run -p 8000:8000 housing-price-api:latest

# build a Ridge-powered image instead:
docker build --build-arg MODEL_TYPE=ridge --build-arg RIDGE_ALPHA=10 \
  -t housing-price-api:ridge .
```

The model is trained **during the image build** (multi-stage) so the container
ships ready to serve. The runtime image runs as a non-root user and includes a
Docker `HEALTHCHECK` hitting `/health`.

## Quick smoke test

```bash
curl http://localhost:8000/health

curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"square_footage":1850,"bedrooms":3,"bathrooms":2.0,"year_built":1998,"lot_size":7500,"distance_to_city_center":5.6,"school_rating":8.2}'
```

## Project layout

```
task1-ml-api/
├── app/
│   ├── config.py      # single source of truth for the feature schema
│   ├── train.py       # training pipeline -> models/model.joblib
│   ├── model.py       # model loader + prediction wrapper
│   ├── schemas.py     # Pydantic request/response models + validation
│   └── main.py        # FastAPI app and endpoints
├── data/              # training + sample prediction CSVs
├── models/            # trained artifact (generated)
├── tests/test_api.py  # end-to-end API tests
├── requirements.txt
├── requirements-dev.txt
└── Dockerfile         # multi-stage: trains then ships a slim runtime
```
