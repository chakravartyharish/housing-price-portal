# Deployment Guide

## 1. Local — single container (Task 1)

```bash
cd task1-ml-api
docker build -t housing-price-api:latest .
docker run -p 8000:8000 housing-price-api:latest
# Swagger UI: http://localhost:8000/docs
```

## 2. Local — full stack via Docker Compose

```bash
docker compose up --build
```

Today this starts the ML API on port 8000. The Task 2 services are present as
commented stubs in `docker-compose.yml` and slot in as they're built (BFF :8001,
Java :8080, Next.js :3000), all pointing at `http://ml-api:8000`.

## 3. Cloud deployment options

The ML API is a stateless container with a baked-in model, so it deploys cleanly
to any container host. Pick whichever matches the interview environment.

### Render (simplest)
- New → **Web Service** → connect this GitHub repo → root dir `task1-ml-api`.
- Render auto-detects the Dockerfile. No start command needed (the image's
  `CMD` runs uvicorn on `$PORT`/8000).
- Health check path: `/health`. Free tier works for a demo.

### Railway / Fly.io
- **Railway**: `railway up` from `task1-ml-api`, or deploy from GitHub; it builds
  the Dockerfile directly.
- **Fly.io**: `fly launch` in `task1-ml-api` (detects Dockerfile), `fly deploy`.
  Set the internal port to 8000.

### AWS (production-leaning)
- Push the image to **ECR**, run on **ECS Fargate** behind an ALB, target group
  health check `/health`. Or **App Runner** straight from ECR for less ops.

### Container registry (works with any host)
```bash
# Example with GitHub Container Registry
docker tag housing-price-api:latest ghcr.io/<user>/housing-price-api:latest
docker push ghcr.io/<user>/housing-price-api:latest
```

## 4. Configuration notes

- The runtime listens on port **8000**; most PaaS inject `$PORT`. To honour it,
  change the container `CMD` to:
  `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}` (via a shell form).
- CORS is currently open (`*`) for easy local integration with the portal.
  Lock this down to known origins for a real deployment.
- The model is trained at build time and shipped inside the image — no external
  model store or volume is required.
```
