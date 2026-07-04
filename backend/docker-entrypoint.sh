#!/bin/sh
set -e

# Apply any pending migrations against the configured DATABASE_URL, then hand
# off to the server. Runs on every container start; migrate deploy is a no-op
# when the schema is already up to date.
echo "→ Applying database migrations..."
npx prisma migrate deploy

echo "→ Starting FinTrack API..."
exec node dist/index.js
