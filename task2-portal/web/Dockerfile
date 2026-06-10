# syntax=docker/dockerfile:1

# ---- Dependencies --------------------------------------------------------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# ---- Build ---------------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Public URLs are baked in at build time (NEXT_PUBLIC_*). Override via build args.
ARG NEXT_PUBLIC_APP1_URL=http://localhost:8001
ARG NEXT_PUBLIC_APP2_URL=http://localhost:8080
ENV NEXT_PUBLIC_APP1_URL=${NEXT_PUBLIC_APP1_URL}
ENV NEXT_PUBLIC_APP2_URL=${NEXT_PUBLIC_APP2_URL}
RUN npm run build

# ---- Runtime -------------------------------------------------------------
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
# Server-side fetches (RSC) use internal service hostnames inside the network.
ENV APP1_API_URL=http://app1-backend:8001
ENV APP2_API_URL=http://app2-backend:8080

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000 HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
