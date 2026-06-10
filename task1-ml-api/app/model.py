"""Model loading and prediction wrapper.

A small singleton-style holder so the joblib artifact is loaded once at
start-up and reused across requests.
"""
from __future__ import annotations

from pathlib import Path
from typing import Any

import joblib
import pandas as pd

from app.config import FEATURE_NAMES, MODEL_PATH


class HousingModel:
    """Wraps the trained scikit-learn pipeline and its metadata."""

    def __init__(self, artifact: dict[str, Any]) -> None:
        self._pipeline = artifact["pipeline"]
        self.coefficients: dict[str, float] = artifact["coefficients"]
        self.intercept: float = artifact["intercept"]
        self.metrics: dict[str, Any] = artifact["metrics"]
        self.metadata: dict[str, Any] = artifact["metadata"]

    @classmethod
    def load(cls, path: Path = MODEL_PATH) -> "HousingModel":
        if not Path(path).exists():
            raise FileNotFoundError(
                f"Model artifact not found at {path}. Run `python -m app.train` first."
            )
        artifact = joblib.load(path)
        return cls(artifact)

    def predict(self, rows: list[dict[str, Any]]) -> list[float]:
        """Predict prices for a list of feature dicts.

        Builds a DataFrame with a guaranteed column order so the pipeline always
        receives features in the same arrangement it was trained on.
        """
        frame = pd.DataFrame(rows, columns=FEATURE_NAMES)
        preds = self._pipeline.predict(frame)
        return [round(float(p), 2) for p in preds]


# Module-level holder, populated by the FastAPI lifespan handler.
_model: HousingModel | None = None


def get_model() -> HousingModel | None:
    return _model


def set_model(model: HousingModel | None) -> None:
    global _model
    _model = model
