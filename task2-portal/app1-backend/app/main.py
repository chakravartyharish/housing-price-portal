"""Property Value Estimator — Python (FastAPI) Backend-for-Frontend.

This sits between the Next.js Estimator app and the Task 1 ML container. It:
  - validates incoming form submissions,
  - forwards them to the ML API's /predict endpoint,
  - normalises errors into a frontend-friendly shape,
  - proxies /model-info so the form can render feature metadata.
"""
from __future__ import annotations

import os
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

ML_API_URL = os.getenv("ML_API_URL", "http://localhost:8000").rstrip("/")
REQUEST_TIMEOUT = float(os.getenv("ML_API_TIMEOUT", "10"))

# Feature bounds mirror the ML model contract (Task 1 app/config.py).
FEATURE_BOUNDS: dict[str, tuple[float, float]] = {
    "square_footage": (100, 100_000),
    "bedrooms": (0, 30),
    "bathrooms": (0, 30),
    "year_built": (1800, 2100),
    "lot_size": (0, 1_000_000),
    "distance_to_city_center": (0, 500),
    "school_rating": (0, 10),
}

app = FastAPI(
    title="Property Value Estimator BFF",
    version="1.0.0",
    description="Backend-for-frontend that integrates the Estimator UI with the ML model.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class PropertyFeatures(BaseModel):
    square_footage: float = Field(..., gt=0)
    bedrooms: float = Field(..., ge=0)
    bathrooms: float = Field(..., ge=0)
    year_built: int
    lot_size: float = Field(..., ge=0)
    distance_to_city_center: float = Field(..., ge=0)
    school_rating: float = Field(..., ge=0, le=10)

    @field_validator("*")
    @classmethod
    def _bounds(cls, value, info):
        low, high = FEATURE_BOUNDS[info.field_name]
        if not (low <= value <= high):
            raise ValueError(
                f"{info.field_name} must be between {low} and {high}, got {value}"
            )
        return value


class BatchRequest(BaseModel):
    items: list[PropertyFeatures] = Field(..., min_length=1, max_length=500)


class EstimateResponse(BaseModel):
    predicted_price: float
    currency: str
    features: dict[str, Any]
    model_version: str | None = None


async def _call_ml(payload: Any) -> dict[str, Any]:
    """POST to the ML API /predict and return its JSON, mapping failures cleanly."""
    url = f"{ML_API_URL}/predict"
    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            resp = await client.post(url, json=payload)
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"ML service unavailable at {ML_API_URL}: {exc}",
        ) from exc

    if resp.status_code >= 400:
        # Surface validation errors from the model verbatim.
        raise HTTPException(status_code=resp.status_code, detail=resp.json().get("detail"))
    return resp.json()


@app.get("/health")
async def health() -> dict[str, Any]:
    """Reports BFF status and whether the downstream ML API is reachable."""
    ml_ok = False
    try:
        async with httpx.AsyncClient(timeout=3) as client:
            r = await client.get(f"{ML_API_URL}/health")
            ml_ok = r.status_code == 200
    except httpx.RequestError:
        ml_ok = False
    return {"status": "ok", "ml_api": "up" if ml_ok else "down", "ml_api_url": ML_API_URL}


@app.get("/model-info")
async def model_info() -> dict[str, Any]:
    """Proxy the ML model metadata (coefficients, metrics) for the form."""
    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            resp = await client.get(f"{ML_API_URL}/model-info")
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"ML service unavailable: {exc}")
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail="Model info unavailable")
    return resp.json()


@app.post("/estimate", response_model=EstimateResponse)
async def estimate(features: PropertyFeatures) -> EstimateResponse:
    """Single property estimate."""
    data = await _call_ml(features.model_dump())
    pred = data["predictions"][0]
    return EstimateResponse(
        predicted_price=pred["predicted_price"],
        currency=data.get("currency", "USD"),
        features=pred["features"],
        model_version=str(data.get("model", "")) or None,
    )


@app.post("/estimate/batch")
async def estimate_batch(body: BatchRequest) -> dict[str, Any]:
    """Batch estimate for the comparison view."""
    payload = {"items": [item.model_dump() for item in body.items]}
    data = await _call_ml(payload)
    return {
        "predictions": [
            {"predicted_price": p["predicted_price"], "features": p["features"]}
            for p in data["predictions"]
        ],
        "count": data["count"],
        "currency": data.get("currency", "USD"),
    }
