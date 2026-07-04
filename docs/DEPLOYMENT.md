# Deployment Guide

This walks you through deploying FinTrack for free/cheap:

- **Backend API + PostgreSQL → [Railway](https://railway.app)** (recommended — Postgres, environment variables, and migrations are effortless there)
- **Frontend → [Vercel](https://vercel.com)** (best-in-class static/SPA hosting)

> **Why this split?** The frontend is static files (perfect for Vercel's CDN). The backend needs a long-running Node process **and** a database — Railway gives you both in one project and runs your migrations automatically via the Docker entrypoint. Render works too; notes at the end.

Deploy the **backend first**, because the frontend needs to know its URL at build time.

---

## Part 1 — Backend + Database on Railway

### 1. Create the project and database
1. Sign in to Railway with GitHub and click **New Project → Deploy from GitHub repo**, then pick your `fintrack` repo.
2. Railway will detect the repo. In the service settings, set the **Root Directory** to `backend` and confirm it builds from the **Dockerfile** (`backend/Dockerfile`).
3. In the same project, click **New → Database → Add PostgreSQL**. Railway provisions a Postgres instance and exposes connection variables.

### 2. Wire up environment variables
Open your **backend service → Variables** and add:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Reference Railway's Postgres var: `${{Postgres.DATABASE_URL}}` |
| `JWT_SECRET` | A long random string — generate with `openssl rand -base64 32` |
| `JWT_EXPIRES_IN` | `7d` |
| `PORT` | `4000` |
| `NODE_ENV` | `production` |
| `CORS_ORIGIN` | Your Vercel URL, e.g. `https://fintrack-yourname.vercel.app` (fill in after Part 2 — you can set a placeholder now and update it) |

> **Tip:** `${{Postgres.DATABASE_URL}}` is Railway's reference syntax — it injects the database's connection string automatically. If Prisma complains about SSL, append `?sslmode=require` to the URL.

### 3. Expose the service and deploy
1. In the backend service, open **Settings → Networking → Generate Domain**. You'll get something like `https://fintrack-backend-production.up.railway.app`. **Copy this — it's your API URL.**
2. Railway builds the Docker image and starts the container. **Migrations run automatically** — the container's entrypoint runs `prisma migrate deploy` before the server starts (no manual step needed).
3. Verify: open `https://<your-backend-domain>/api/health` → you should see `{"status":"ok"}`.

> **Running migrations manually (only if ever needed):** Railway's entrypoint handles this for you. If you want to run them by hand, install the Railway CLI and run:
> ```bash
> railway run --service backend npx prisma migrate deploy
> ```

---

## Part 2 — Frontend on Vercel

### 1. Import the project
1. Sign in to Vercel with GitHub → **Add New… → Project** → import your `fintrack` repo.
2. Set **Root Directory** to `frontend`.
3. Framework preset: **Vite** (Vercel auto-detects it). Build command `npm run build`, output directory `dist` — these are the defaults.

### 2. Point the frontend at your backend
Under **Environment Variables**, add:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | Your Railway backend domain from Part 1, e.g. `https://fintrack-backend-production.up.railway.app` |

> `VITE_API_URL` is read at **build time** and inlined into the bundle. If you change it later, you must **redeploy** the frontend for it to take effect.

### 3. Deploy
Click **Deploy**. Vercel builds and gives you a URL like `https://fintrack-yourname.vercel.app`.

---

## Part 3 — Connect the two (CORS)

1. Copy your final Vercel URL.
2. Back in **Railway → backend service → Variables**, set `CORS_ORIGIN` to that exact URL (no trailing slash), e.g. `https://fintrack-yourname.vercel.app`.
3. Railway redeploys the backend. Done — the SPA can now call the API.

### Smoke test the live app
1. Open your Vercel URL.
2. Register an account → you should land on the dashboard.
3. Set a budget, add an expense over the limit → the card should turn **red / "Over budget"**.

If requests fail with a CORS error in the browser console, double-check `CORS_ORIGIN` matches the Vercel origin **exactly**.

---

## Finishing touches

- **Update the README:** replace the "Live Demo" placeholder link with your Vercel URL, and confirm the CI badge path matches your GitHub `owner/repo`.
- **Add screenshots:** drop `dashboard.png`, `add-transaction.png`, and `over-budget.png` into `docs/screenshots/`.

## GitHub repo secrets — do you need any?

**For CI to pass: no.** The GitHub Actions workflow is fully self-contained — it spins up its own throwaway Postgres and uses an inline dummy `JWT_SECRET`. Nothing to configure.

**For deployment:** secrets live in **Railway** and **Vercel** (as shown above), not in GitHub. You only need GitHub secrets if you later add a deploy-on-push workflow — in which case you'd add:
- `RAILWAY_TOKEN` (from Railway account settings), and/or
- `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`

…but with the GitHub integrations above, Railway and Vercel auto-deploy on every push **without** any GitHub secrets.

---

## Alternative: Render instead of Railway

Render works similarly for the backend:
1. **New → PostgreSQL** to create a database; copy its **Internal Database URL**.
2. **New → Web Service** from your repo, root directory `backend`, environment **Docker**.
3. Set the same environment variables as the Railway table above (`DATABASE_URL` = the Render Postgres URL, plus `JWT_SECRET`, `CORS_ORIGIN`, etc.).
4. Render builds the Dockerfile and runs the entrypoint, so migrations apply automatically on deploy.

The frontend steps (Vercel) are identical.
