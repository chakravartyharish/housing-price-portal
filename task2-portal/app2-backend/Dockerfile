# syntax=docker/dockerfile:1

# ---- Build stage ---------------------------------------------------------
# Uses the official Maven image (JDK 21) to produce a runnable fat jar.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build

# Resolve dependencies first so they cache across source-only changes.
COPY pom.xml .
RUN mvn -q -B dependency:go-offline

COPY src ./src
RUN mvn -q -B clean package -DskipTests

# ---- Runtime stage -------------------------------------------------------
# Slim JRE-only image; runs as a non-root user.
FROM eclipse-temurin:21-jre-jammy AS runtime
WORKDIR /app

RUN groupadd --system app && useradd --system --gid app app

COPY --from=build /build/target/market-analysis-*.jar app.jar
USER app

EXPOSE 8080

# Default points at the ML API service name inside docker-compose; override
# with ML_API_URL when running standalone.
ENV ML_API_URL=http://ml-api:8000

HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD wget -qO- http://localhost:8080/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
