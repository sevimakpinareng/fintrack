# syntax=docker/dockerfile:1

# ---------- Build stage: compile the Vite app to static assets ----------
FROM node:22-slim AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# The API base URL is baked in at build time (Vite inlines VITE_* env vars).
# Override per environment via the build arg (see docker-compose.yml).
ARG VITE_API_URL=http://localhost:4000
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---------- Runtime stage: serve static output with nginx ----------
FROM nginx:1.27-alpine AS runtime

# SPA-aware config (client-side routes fall back to index.html).
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
