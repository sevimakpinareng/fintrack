<div align="center">

# 💰 FinTrack

### Personal finance & spending analytics — track income and expenses, categorize them, set a monthly budget, and get warned before you overspend.

[![CI](https://github.com/sevimakpinareng/fintrack/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sevimakpinareng/fintrack/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

</div>

---

**FinTrack** is a full-stack web app for managing personal finances. You register, log income and expenses, organize them into categories, and set a monthly spending limit. The dashboard shows a live budget status (under / warning / over), a per-category breakdown chart, and your recent activity — so overspending is obvious *before* it becomes a habit. It's built as a clean, containerized monorepo with a typed REST API, meaningful tests, and CI.

## 🔗 Live Demo

> ### **[🚀 View the live demo →](https://pleasant-friendship-production-9b39.up.railway.app)**

No sign-up barrier: **register with any email and password** to explore — data is scoped per account, so you get your own clean workspace.

## 📸 Screenshots

| Login | Dashboard | Add transaction | Over-budget warning |
| :---: | :---: | :---: | :---: |
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) | ![Add transaction](docs/screenshots/add-transaction.png) | ![Over budget](docs/screenshots/over-budget.png) |

## ✨ Features

- 🔐 **Authentication** — register / login with JWT access tokens; passwords hashed with bcrypt.
- 💸 **Transactions** — full CRUD for income & expenses, with amount, type, description, date, and category. Filter by type, category and date range, with sorting and pagination.
- 🏷️ **Categories** — per-user categories with case-insensitive unique names; deleting one keeps its transactions (they become "Uncategorized").
- 🎯 **Monthly budgets** — set a limit per month and get a computed status: **under**, **warning** (≥ 80%), or **over** (> 100%), with remaining amount and percentage used.
- 📊 **Analytics** — a ranked category breakdown and a month-at-a-glance net figure, hand-built (no charting library) to match the product's own design system.
- 🚦 **Over-budget warnings** — the budget card turns green → amber → red with a clear message as you approach and exceed the limit.
- 📱 **Responsive & accessible** — works on mobile widths; labelled, keyboard-usable forms with visible focus states.
- 🐳 **Containerized** — one command (`docker-compose up --build`) runs the entire stack.
- ✅ **Tested & CI'd** — Vitest on both apps; GitHub Actions runs lint + tests + build on every push.

## 🛠️ Tech Stack

**Frontend**
- React 18 + TypeScript, built with Vite
- React Router for routing; charts and visualizations are hand-built (no charting library)
- CSS Modules with a design-token system (no UI framework bloat)

**Backend**
- Node.js + Express + TypeScript, REST API
- Prisma ORM over PostgreSQL 16
- Zod for request validation, JWT for auth, bcrypt for password hashing

**Infrastructure**
- Docker multi-stage builds (non-root runtime) + docker-compose
- nginx serving the static frontend
- GitHub Actions CI (lint, tests, build, image build)

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Browser
        FE["React SPA<br/>(Vite + nginx)"]
    end
    subgraph Server
        API["Express REST API<br/>(TypeScript)"]
        subgraph Middleware
            Z["Zod validation"]
            J["JWT auth guard"]
        end
    end
    DB[("PostgreSQL 16<br/>via Prisma")]

    FE -- "HTTPS / JSON<br/>Bearer token" --> API
    API --> Z --> J
    API -- "Prisma Client" --> DB

    classDef store fill:#4169E1,stroke:#2b47a8,color:#fff;
    class DB store;
```

**Authentication flow (JWT):**

```mermaid
sequenceDiagram
    participant U as Browser (SPA)
    participant A as API
    participant DB as PostgreSQL

    U->>A: POST /api/auth/register or /login
    A->>DB: find/create user, verify bcrypt hash
    DB-->>A: user record
    A-->>U: { user, token (JWT) }
    Note over U: token stored client-side
    U->>A: GET /api/... (Authorization: Bearer <token>)
    A->>A: verify JWT → req.userId
    A->>DB: query scoped to userId
    DB-->>A: user's data only
    A-->>U: 200 JSON  (or 401 → redirect to /login)
```

Each backend feature is a self-contained module under `backend/src/modules/<feature>/` with a consistent `routes → controller → service → schema` layering.

## 🚀 Getting Started

### Option 1 — One command (Docker)

Requires Docker + Docker Compose.

```bash
git clone https://github.com/sevimakpinareng/fintrack.git
cd fintrack
docker-compose up --build
```

Then open:
- **Frontend:** http://localhost:8080
- **API health:** http://localhost:4000/api/health

The backend **runs database migrations automatically** on startup, so there's nothing else to set up. Postgres data persists in a named volume; the database is published on host port **5440** (not 5432) to avoid colliding with a native Postgres install.

> **Port already in use?** `8080` (frontend) or `4000` (backend) may be taken on your machine. Override them:
> ```bash
> FRONTEND_PORT=8090 BACKEND_PORT=4001 docker-compose up --build
> ```
> If you change `FRONTEND_PORT`, also set `CORS_ORIGIN` to match, and if you change `BACKEND_PORT`, set `VITE_API_URL` to match (see `.env.example`).

### Option 2 — Manual local development

Run the backend and frontend separately with hot reload.

**1. Database** (Docker Postgres on a non-colliding port):
```bash
docker run --name fintrack-pg -e POSTGRES_USER=fintrack -e POSTGRES_PASSWORD=fintrack \
  -e POSTGRES_DB=fintrack -p 5440:5432 -d postgres:16-alpine
```

**2. Backend:**
```bash
cd backend
cp .env.example .env
# edit .env → DATABASE_URL=postgresql://fintrack:fintrack@localhost:5440/fintrack?schema=public
#             and set a JWT_SECRET
npm install
npx prisma migrate deploy
npm run dev            # → http://localhost:4000
```

**3. Frontend:**
```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:4000
npm install
npm run dev            # → http://localhost:5173
```

> **Note:** this repo was developed on a machine with a native Postgres on `5432`, hence the `5440` convention throughout. If your `5432` is free, you can use it instead.

## 📡 API Overview

All routes are prefixed with `/api`. Everything except `auth` and `health` requires an `Authorization: Bearer <token>` header, and all data is scoped to the authenticated user.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Create an account, returns `{ user, token }` |
| `POST` | `/auth/login` | Authenticate, returns `{ user, token }` |
| `GET` | `/auth/me` | Current user from the token |
| `GET` | `/categories` | List categories |
| `POST` | `/categories` | Create a category |
| `PATCH` | `/categories/:id` | Rename a category |
| `DELETE` | `/categories/:id` | Delete a category (transactions become uncategorized) |
| `GET` | `/transactions` | List (filters: `type`, `categoryId`, `from`, `to`, `sort`, `page`, `pageSize`) |
| `POST` | `/transactions` | Create a transaction |
| `GET` | `/transactions/:id` | Get one transaction |
| `PATCH` | `/transactions/:id` | Update a transaction |
| `DELETE` | `/transactions/:id` | Delete a transaction |
| `GET` | `/budgets` | List budgets |
| `PUT` | `/budgets/:month` | Set/update the limit for `YYYY-MM` (upsert) |
| `GET` | `/budgets/:month` | Budget limit **+ computed status** for the month |
| `GET` | `/budgets/:month/summary` | Status **+ per-category spending breakdown** |
| `DELETE` | `/budgets/:month` | Delete a budget |

## 🧪 Testing

Both apps use **Vitest**. There are **41 backend tests** and **8 frontend tests** covering the meaningful bits — not chasing 100% coverage.

```bash
# Backend (unit tests; no database required — Prisma is mocked / logic is pure)
cd backend && npm test

# Frontend (jsdom + React Testing Library)
cd frontend && npm test
```

Highlights: budget threshold math (under/warning/over), Decimal precision (`0.1 + 0.2` stays exact), user-scoping (user A cannot read user B's data), request validation, the budget status card's color/label states, and the API client's token handling.

## 🧠 Notable Engineering Decisions

- **Money is `Decimal`, never `float`.** Amounts use Prisma `Decimal(12,2)` and are serialized as strings end-to-end; the frontend sums in integer cents. No binary-float rounding, ever.
- **404 over 403 for ownership.** Accessing something that doesn't exist *or* isn't yours returns the same `404`, so resource IDs can't be enumerated.
- **Half-open UTC month ranges.** Budget spend is computed over `[start-of-month, start-of-next-month)` in UTC — deterministic regardless of server timezone, and income is excluded from spend.
- **Fail-fast config.** Environment variables are validated with Zod at startup, so misconfiguration crashes loudly instead of failing mysteriously at runtime.
- **Layered modules.** `routes → controller → service → schema` keeps HTTP, business logic, and validation cleanly separated and testable.

## ⚖️ Known Tradeoffs

- **JWT stored in `localStorage`.** Simple and fine for a portfolio demo, but vulnerable to XSS. A production build would use **httpOnly, Secure cookies** with CSRF protection. The token is the *only* thing kept in `localStorage`.
- No refresh-token rotation — the access token is long-lived for demo convenience.

## 🚢 Deployment

A full step-by-step guide (frontend → Vercel, backend + Postgres → Railway) lives in **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**.

## 📄 License

[MIT](LICENSE) © Sevim Akpınar
