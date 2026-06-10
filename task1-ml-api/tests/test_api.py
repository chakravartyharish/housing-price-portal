"""End-to-end tests for the Housing Price Prediction API.

These run against the real FastAPI app with the real trained model, so they
also serve as a smoke test that training produced a usable artifact.
"""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app

VALID_HOUSE = {
    "square_footage": 1850,
    "bedrooms": 3,
    "bathrooms": 2.0,
    "year_built": 1998,
    "lot_size": 7500,
    "distance_to_city_center": 5.6,
    "school_rating": 8.2,
}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["model_loaded"] is True


def test_model_info(client):
    r = client.get("/model-info")
    assert r.status_code == 200
    body = r.json()
    assert body["model_type"] in ("LinearRegression", "Ridge")
    assert len(body["coefficients"]) == 7
    assert "test_split" in body["metrics"]
    assert body["metrics"]["test_split"]["r2"] > 0.8
    # model selection metadata is surfaced for the portal/UI
    assert body["metadata"]["model_choice"] in ("linear", "ridge")


def test_predict_single(client):
    r = client.post("/predict", json=VALID_HOUSE)
    assert r.status_code == 200
    body = r.json()
    assert body["count"] == 1
    price = body["predictions"][0]["predicted_price"]
    # Sanity: a mid-range house should land in a sensible price band.
    assert 100_000 < price < 500_000


def test_predict_batch_array(client):
    r = client.post("/predict", json=[VALID_HOUSE, VALID_HOUSE])
    assert r.status_code == 200
    assert r.json()["count"] == 2


def test_predict_batch_wrapper(client):
    r = client.post("/predict", json={"items": [VALID_HOUSE, VALID_HOUSE, VALID_HOUSE]})
    assert r.status_code == 200
    assert r.json()["count"] == 3


def test_predict_validation_error(client):
    bad = dict(VALID_HOUSE, square_footage=-5)
    r = client.post("/predict", json=bad)
    assert r.status_code == 422


def test_predict_out_of_bounds(client):
    bad = dict(VALID_HOUSE, school_rating=50)
    r = client.post("/predict", json=bad)
    assert r.status_code == 422
