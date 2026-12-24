# syntax=docker/dockerfile:1

FROM node:24-slim AS assets

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM rust:1.100-slim AS build

WORKDIR /app

COPY . .
RUN --mount=type=cache,target=/usr/local/cargo/registry \
    --mount=type=cache,target=/usr/local/cargo/git \
    --mount=type=cache,target=/app/target \
    cargo build --release --locked && cp /app/target/release/cashier /usr/local/bin/cashier

FROM debian:trixie-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --create-home --home-dir /app app \
    && mkdir -p /app/storage/app /app/storage/logs \
    && chown -R app:app /app/storage

WORKDIR /app

COPY --from=build /usr/local/bin/cashier /usr/local/bin/cashier
COPY --from=assets --chown=app:app /app/public ./public
COPY --chown=app:app resources/views ./resources/views

USER app

ENV APP_ENV=production \
    APP_DEBUG=false \
    SERVER_HOST=0.0.0.0 \
    SERVER_PORT=8081

EXPOSE 8081

HEALTHCHECK --interval=10s --timeout=3s --start-period=10s \
    CMD curl -fsS http://127.0.0.1:8081/up || exit 1

CMD ["cashier"]
