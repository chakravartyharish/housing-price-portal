"""Train the housing-price regression model and persist it to disk.

Run with:
    python -m app.train                      # uses MODEL_TYPE env (default: linear)
    python -m app.train --model ridge        # Ridge with default alpha
    python -m app.train --model ridge --alpha 25

The script trains a scikit-learn ``Pipeline`` (StandardScaler + a configurable
linear regressor), evaluates it with a held-out test split and 5-fold
cross-validation, and saves the fitted pipeline together with its metrics and
metadata into a single joblib artifact that the API loads at start-up.
"""
from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import KFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from app.config import (
    API_VERSION,
    DATASET_PATH,
    DEFAULT_MODEL_TYPE,
    DEFAULT_RIDGE_ALPHA,
    FEATURE_NAMES,
    MODEL_PATH,
    MODELS_DIR,
    SUPPORTED_MODELS,
    TARGET_NAME,
)

RANDOM_STATE = 42


def load_dataset(path=DATASET_PATH) -> pd.DataFrame:
    """Load the training CSV and return a validated DataFrame."""
    df = pd.read_csv(path)
    missing = set(FEATURE_NAMES + [TARGET_NAME]) - set(df.columns)
    if missing:
        raise ValueError(f"Dataset is missing required columns: {sorted(missing)}")
    return df


def _make_regressor(model_type: str, alpha: float):
    """Return the configured linear estimator."""
    model_type = model_type.lower()
    if model_type not in SUPPORTED_MODELS:
        raise ValueError(
            f"Unsupported MODEL_TYPE '{model_type}'. Choose one of {SUPPORTED_MODELS}."
        )
    if model_type == "ridge":
        return Ridge(alpha=alpha, random_state=RANDOM_STATE)
    return LinearRegression()


def build_pipeline(
    model_type: str = DEFAULT_MODEL_TYPE, alpha: float = DEFAULT_RIDGE_ALPHA
) -> Pipeline:
    """StandardScaler keeps coefficients comparable; the regressor is configurable."""
    return Pipeline(
        steps=[
            ("scaler", StandardScaler()),
            ("regressor", _make_regressor(model_type, alpha)),
        ]
    )


def train(
    model_type: str = DEFAULT_MODEL_TYPE, alpha: float = DEFAULT_RIDGE_ALPHA
) -> dict:
    df = load_dataset()
    X = df[FEATURE_NAMES]
    y = df[TARGET_NAME]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE
    )

    pipeline = build_pipeline(model_type, alpha)
    pipeline.fit(X_train, y_train)

    # Held-out test metrics
    y_pred = pipeline.predict(X_test)
    test_metrics = {
        "r2": float(r2_score(y_test, y_pred)),
        "mae": float(mean_absolute_error(y_test, y_pred)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, y_pred))),
    }

    # Cross-validated R^2 for a more robust view on a small dataset
    cv = KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    cv_scores = cross_val_score(
        build_pipeline(model_type, alpha), X, y, cv=cv, scoring="r2"
    )

    # Refit on ALL data for the production artifact
    final_pipeline = build_pipeline(model_type, alpha)
    final_pipeline.fit(X, y)

    regressor: LinearRegression = final_pipeline.named_steps["regressor"]
    scaler: StandardScaler = final_pipeline.named_steps["scaler"]

    # Coefficients are reported in the ORIGINAL feature space so they are
    # interpretable as "dollars per unit of feature", undoing the scaler.
    scaled_coefs = regressor.coef_
    raw_coefs = scaled_coefs / scaler.scale_
    raw_intercept = float(
        regressor.intercept_ - np.sum(scaled_coefs * scaler.mean_ / scaler.scale_)
    )

    coefficients = {
        name: float(coef) for name, coef in zip(FEATURE_NAMES, raw_coefs)
    }

    sklearn_class = type(regressor).__name__
    metadata = {
        "model_type": sklearn_class,
        "model_choice": model_type.lower(),
        "alpha": float(alpha) if model_type.lower() == "ridge" else None,
        "pipeline": f"StandardScaler -> {sklearn_class}",
        "api_version": API_VERSION,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "n_samples": int(len(df)),
        "n_features": len(FEATURE_NAMES),
        "feature_names": FEATURE_NAMES,
        "target_name": TARGET_NAME,
        "random_state": RANDOM_STATE,
    }

    metrics = {
        "test_split": test_metrics,
        "cross_validation": {
            "scoring": "r2",
            "folds": 5,
            "mean": float(cv_scores.mean()),
            "std": float(cv_scores.std()),
            "scores": [float(s) for s in cv_scores],
        },
    }

    artifact = {
        "pipeline": final_pipeline,
        "coefficients": coefficients,
        "intercept": raw_intercept,
        "metrics": metrics,
        "metadata": metadata,
    }

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(artifact, MODEL_PATH)

    # Also drop a human-readable JSON summary next to the binary artifact.
    summary = {
        "coefficients": coefficients,
        "intercept": raw_intercept,
        "metrics": metrics,
        "metadata": metadata,
    }
    (MODELS_DIR / "model_summary.json").write_text(json.dumps(summary, indent=2))

    return summary


def _parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Train the housing-price model.")
    parser.add_argument(
        "--model",
        choices=SUPPORTED_MODELS,
        default=DEFAULT_MODEL_TYPE,
        help="Regressor to train (default from MODEL_TYPE env or 'linear').",
    )
    parser.add_argument(
        "--alpha",
        type=float,
        default=DEFAULT_RIDGE_ALPHA,
        help="Ridge regularisation strength (ignored for linear).",
    )
    return parser.parse_args()


if __name__ == "__main__":
    args = _parse_args()
    summary = train(model_type=args.model, alpha=args.alpha)
    print("Model trained and saved to", MODEL_PATH)
    print(json.dumps(summary, indent=2))
