# syntax=docker/dockerfile:1
# ---------------------------------------------------------------------------
# Housing Price Prediction API
# Multi-stage build: train the model in a builder stage, then ship a slim
# runtime image that contains only the app + the trained artifact.
# ---------------------------------------------------------------------------
FROM python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source + data and train the model so the artifact is baked into the image.
COPY app ./app
COPY data ./data

# Model is configurable at build time:
#   docker build --build-arg MODEL_TYPE=ridge --build-arg RIDGE_ALPHA=10 -t housing-price-api .
ARG MODEL_TYPE=linear
ARG RIDGE_ALPHA=10
RUN python -m app.train --model "${MODEL_TYPE}" --alpha "${RIDGE_ALPHA}"

# ---------------------------------------------------------------------------
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

WORKDIR /app

# Bring in installed packages and the application + trained model from builder.
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin
COPY --from=builder /app/app ./app
COPY --from=builder /app/data ./data
COPY --from=builder /app/models ./models

# Run as a non-root user.
RUN useradd --create-home --uid 1000 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://localhost:8000/health').status==200 else 1)"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
