# syntax=docker/dockerfile:1

# ---------- Build stage: install all deps and compile TypeScript ----------
FROM node:22-slim AS build
WORKDIR /app

# Prisma needs OpenSSL present to select the right query engine.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
COPY prisma ./prisma
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
# Runs `prisma generate && tsc` (see package.json build script).
RUN npm run build

# ---------- Runtime stage: ship only prod deps + compiled output ----------
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Prod dependencies only; prisma (kept as a runtime dep) lets us migrate on boot.
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev && npx prisma generate && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY docker-entrypoint.sh ./

# Drop privileges: run as the built-in non-root "node" user.
RUN chmod +x docker-entrypoint.sh && chown -R node:node /app
USER node

EXPOSE 4000
# Entrypoint applies migrations, then starts the server.
ENTRYPOINT ["./docker-entrypoint.sh"]
