# syntax=docker/dockerfile:1

# Storefront as a standalone Next.js server, for any container host (ECS,
# Cloud Run, Fly, a VPS). One image serves every store: the store comes
# from the request's host, so merchant domains all point at the same
# container.
#
#   docker build -t salescenta-storefront \
#     --build-arg NEXT_PUBLIC_BACKEND_URL=https://api.example.com \
#     ...one --build-arg per NEXT_PUBLIC_ variable below... .
#   docker run -p 3000:3000 --env-file .env.production salescenta-storefront
#
# NEXT_PUBLIC_ variables are written into the bundle when the app builds,
# so they are build args. Everything else (BACKEND_URL, AUTH_SECRET,
# REVALIDATE_SECRET, ...) is read when the server runs and goes in as
# ordinary environment variables.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_BACKEND_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_ACCOUNTS_ORIGIN
# Local development switches; leave unset for a real deployment.
ARG NEXT_PUBLIC_FORCE_LOCAL_STORE_CONFIG
ARG NEXT_PUBLIC_LOCAL_STORE_PRESET

# Same memory ceiling as CI; the build runs out at Node's default.
ENV NODE_OPTIONS=--max-old-space-size=6144 \
    NEXT_TELEMETRY_DISABLED=1 \
    NEXT_OUTPUT=standalone
RUN npm run build

FROM node:22-bookworm-slim AS run
WORKDIR /app
# HOSTNAME=0.0.0.0 so the server listens outside the container, not
# only on its own loopback. Hosts that assign a port set PORT.
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

# The standalone server leaves static assets and public/ for the host to
# serve; copied in here, the Node server serves them itself. Owned by the
# node user so revalidated pages can be written to .next/cache.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

USER node
EXPOSE 3000
CMD ["node", "server.js"]
