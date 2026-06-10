"""Pydantic request/response models with field-level validation.

These models give us automatic OpenAPI documentation, request validation with
clear 422 error messages, and typed responses.
"""
from __future__ import annotations

from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.config import FEATURE_BOUNDS, FEATURE_DESCRIPTIONS

_EXAMPLE_HOUSE = {
    "square_footage": 1850,
    "bedrooms": 3,
    "bathrooms": 2.0,
    "year_built": 1998,
    "lot_size": 7500,
    "distance_to_city_center": 5.6,
    "school_rating": 8.2,
}


class HouseFeatures(BaseModel):
    """A single property's features. Bounds come from app.config.FEATURE_BOUNDS."""

    model_config = ConfigDict(json_schema_extra={"example": _EXAMPLE_HOUSE})

    square_footage: float = Field(
        ..., gt=0, description=FEATURE_DESCRIPTIONS["square_footage"]
    )
    bedrooms: float = Field(
        ..., ge=0, description=FEATURE_DESCRIPTIONS["bedrooms"]
    )
    bathrooms: float = Field(
        ..., ge=0, description=FEATURE_DESCRIPTIONS["bathrooms"]
    )
    year_built: int = Field(
        ..., description=FEATURE_DESCRIPTIONS["year_built"]
    )
    lot_size: float = Field(
        ..., ge=0, description=FEATURE_DESCRIPTIONS["lot_size"]
    )
    distance_to_city_center: float = Field(
        ..., ge=0, description=FEATURE_DESCRIPTIONS["distance_to_city_center"]
    )
    school_rating: float = Field(
        ..., ge=0, le=10, description=FEATURE_DESCRIPTIONS["school_rating"]
    )

    @field_validator(
        "square_footage",
        "bedrooms",
        "bathrooms",
        "year_built",
        "lot_size",
        "distance_to_city_center",
        "school_rating",
    )
    @classmethod
    def _within_bounds(cls, value: float, info) -> float:
        low, high = FEATURE_BOUNDS[info.field_name]
        if not (low <= value <= high):
            raise ValueError(
                f"{info.field_name} must be between {low} and {high}, got {value}"
            )
        return value


class BatchPredictRequest(BaseModel):
    """Wrapper for batch predictions."""

    model_config = ConfigDict(
        json_schema_extra={"example": {"items": [_EXAMPLE_HOUSE]}}
    )

    items: list[HouseFeatures] = Field(
        ..., min_length=1, max_length=1000, description="List of properties to price."
    )


class PredictionResult(BaseModel):
    predicted_price: float = Field(..., description="Predicted price in dollars.")
    features: dict[str, Any] = Field(..., description="Echo of the input features.")


class PredictResponse(BaseModel):
    predictions: list[PredictionResult]
    count: int
    currency: str = "USD"


class CoefficientInfo(BaseModel):
    feature: str
    coefficient: float
    description: str


class ModelInfoResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    model_type: str
    pipeline: str
    feature_names: list[str]
    target_name: str
    intercept: float
    coefficients: list[CoefficientInfo]
    metrics: dict[str, Any]
    metadata: dict[str, Any]


class HealthResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    status: str
    model_loaded: bool
    api_version: str
