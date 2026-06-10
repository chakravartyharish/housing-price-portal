"""FastAPI application exposing the housing-price regression model.

Endpoints
---------
GET  /              -> redirect to interactive docs
GET  /health        -> liveness/readiness check
GET  /model-info    -> coefficients + performance metrics
POST /predict       -> single OR batch predictions (accepts an object or a list)
"""
from __future__ import annotations

from contextlib import asynccontextmanager
from typing import Union

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from app.config import (
    API_DESCRIPTION,
    API_TITLE,
    API_VERSION,
    FEATURE_DESCRIPTIONS,
)
from app.model import HousingModel, get_model, set_model
from app.schemas import (
    BatchPredictRequest,
    CoefficientInfo,
    HealthResponse,
    HouseFeatures,
    ModelInfoResponse,
    PredictionResult,
    PredictResponse,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the model once at start-up; clear it on shutdown."""
    try:
        set_model(HousingModel.load())
    except FileNotFoundError:
        # The API still boots so /health can report the problem clearly,
        # rather than crash-looping the container.
        set_model(None)
    yield
    set_model(None)


app = FastAPI(
    title=API_TITLE,
    description=API_DESCRIPTION,
    version=API_VERSION,
    lifespan=lifespan,
)

# Allow the Next.js portal (Task 2) and the Java backend to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Accepts either a single object or a JSON array for maximum flexibility.
PredictBody = Union[HouseFeatures, list[HouseFeatures], BatchPredictRequest]


@app.get("/", include_in_schema=False)
async def root() -> RedirectResponse:
    return RedirectResponse(url="/docs")


@app.get("/health", response_model=HealthResponse, tags=["system"])
async def health() -> HealthResponse:
    """Simple health check. Reports whether the model artifact is loaded."""
    model = get_model()
    return HealthResponse(
        status="ok" if model is not None else "degraded",
        model_loaded=model is not None,
        api_version=API_VERSION,
    )


@app.get("/model-info", response_model=ModelInfoResponse, tags=["model"])
async def model_info() -> ModelInfoResponse:
    """Return model coefficients, intercept, performance metrics, and metadata."""
    model = get_model()
    if model is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model is not loaded. Train it with `python -m app.train`.",
        )
    coefficients = [
        CoefficientInfo(
            feature=name,
            coefficient=value,
            description=FEATURE_DESCRIPTIONS.get(name, ""),
        )
        for name, value in model.coefficients.items()
    ]
    return ModelInfoResponse(
        model_type=model.metadata["model_type"],
        pipeline=model.metadata["pipeline"],
        feature_names=model.metadata["feature_names"],
        target_name=model.metadata["target_name"],
        intercept=model.intercept,
        coefficients=coefficients,
        metrics=model.metrics,
        metadata=model.metadata,
    )


def _normalise_items(body: PredictBody) -> list[HouseFeatures]:
    if isinstance(body, BatchPredictRequest):
        return body.items
    if isinstance(body, list):
        return body
    return [body]


@app.post("/predict", response_model=PredictResponse, tags=["model"])
async def predict(body: PredictBody) -> PredictResponse:
    """Predict housing price(s).

    Accepts three equivalent request shapes:
    - a single feature object `{...}`
    - a JSON array of feature objects `[{...}, {...}]`
    - a batch wrapper `{"items": [{...}, {...}]}`
    """
    model = get_model()
    if model is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model is not loaded. Train it with `python -m app.train`.",
        )

    items = _normalise_items(body)
    rows = [item.model_dump() for item in items]
    preds = model.predict(rows)

    results = [
        PredictionResult(predicted_price=price, features=row)
        for price, row in zip(preds, rows)
    ]
    return PredictResponse(predictions=results, count=len(results))
