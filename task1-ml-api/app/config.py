"""Central configuration and feature definitions for the ML API.

Keeping the feature schema in one place means the training script, the
Pydantic request models, and the model-info endpoint can never drift apart.
"""
from __future__ import annotations

import os
from pathlib import Path

# ---------------------------------------------------------------------------
# Model selection (configurable via environment variables or CLI flags)
# ---------------------------------------------------------------------------
# MODEL_TYPE: "linear" (plain OLS) or "ridge" (L2-regularised). Ridge stabilises
# coefficients when features are collinear, which they are in this dataset.
# RIDGE_ALPHA: regularisation strength for Ridge (ignored for linear).
SUPPORTED_MODELS: tuple[str, ...] = ("linear", "ridge")
DEFAULT_MODEL_TYPE: str = os.getenv("MODEL_TYPE", "linear").lower()
DEFAULT_RIDGE_ALPHA: float = float(os.getenv("RIDGE_ALPHA", "10.0"))

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR / "models"

DATASET_PATH = DATA_DIR / "house_price_dataset.csv"
MODEL_PATH = MODELS_DIR / "model.joblib"

# ---------------------------------------------------------------------------
# Feature schema
# ---------------------------------------------------------------------------
# Ordered list of model input features. The order is the contract used by the
# scikit-learn pipeline, so it must stay stable.
FEATURE_NAMES: list[str] = [
    "square_footage",
    "bedrooms",
    "bathrooms",
    "year_built",
    "lot_size",
    "distance_to_city_center",
    "school_rating",
]

TARGET_NAME: str = "price"

# Validation bounds used by the Pydantic request models. These are deliberately
# generous (they reject nonsense like negative square footage or a year in the
# far future) without over-fitting to the tiny sample dataset.
FEATURE_BOUNDS: dict[str, tuple[float, float]] = {
    "square_footage": (100, 100_000),
    "bedrooms": (0, 30),
    "bathrooms": (0, 30),
    "year_built": (1800, 2100),
    "lot_size": (0, 1_000_000),
    "distance_to_city_center": (0, 500),
    "school_rating": (0, 10),
}

# Human-readable descriptions surfaced in the OpenAPI docs.
FEATURE_DESCRIPTIONS: dict[str, str] = {
    "square_footage": "Interior living area in square feet.",
    "bedrooms": "Number of bedrooms.",
    "bathrooms": "Number of bathrooms (half baths allowed, e.g. 2.5).",
    "year_built": "Year the property was constructed.",
    "lot_size": "Total lot size in square feet.",
    "distance_to_city_center": "Distance to the city center in miles.",
    "school_rating": "Local school rating on a 0-10 scale.",
}

API_TITLE = "Housing Price Prediction API"
API_VERSION = "1.0.0"
API_DESCRIPTION = (
    "A simple, containerised regression service that predicts housing prices "
    "from property features. Built with FastAPI and scikit-learn.\n\n"
    "**Endpoints**\n"
    "- `POST /predict` - single or batch price predictions\n"
    "- `GET /model-info` - model coefficients and performance metrics\n"
    "- `GET /health` - liveness/readiness check"
)
