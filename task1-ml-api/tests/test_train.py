"""Tests for the configurable training pipeline (Linear vs Ridge)."""
from __future__ import annotations

from app.train import train


def test_train_linear():
    summary = train(model_type="linear")
    assert summary["metadata"]["model_type"] == "LinearRegression"
    assert summary["metadata"]["model_choice"] == "linear"
    assert summary["metadata"]["alpha"] is None
    assert summary["metrics"]["test_split"]["r2"] > 0.8
    assert len(summary["coefficients"]) == 7


def test_train_ridge():
    summary = train(model_type="ridge", alpha=10.0)
    assert summary["metadata"]["model_type"] == "Ridge"
    assert summary["metadata"]["model_choice"] == "ridge"
    assert summary["metadata"]["alpha"] == 10.0
    assert summary["metrics"]["test_split"]["r2"] > 0.8
    assert len(summary["coefficients"]) == 7


def test_train_invalid_model():
    import pytest

    with pytest.raises(ValueError):
        train(model_type="banana")
