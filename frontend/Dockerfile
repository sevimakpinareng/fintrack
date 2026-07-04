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

# Config lives as a template; the base image's envsubst entrypoint renders it
# to /etc/nginx/conf.d/default.conf at startup, substituting ${PORT}. Railway
# injects its own $PORT at runtime; locally this default applies.
ENV PORT=8080
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
