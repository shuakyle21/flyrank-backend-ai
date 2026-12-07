# FlyRank AI — Backend AI Engineering Internship

Hands-on backend engineering tasks from my Backend AI Engineering internship at FlyRank — covering FastAPI, SQLite, PostgreSQL, Docker Compose, Supabase Auth, ethical web scraping pipelines, LLM-powered classification APIs, and visual AI decision workflows with Inngest.

> This repository contains personal learning and assignment projects. It does not contain FlyRank proprietary systems, credentials, or private client code. Consolidated from standalone assignment repositories.

---

## Portfolio at a Glance

| Project | Focus | Stack / Technologies | Key Features & Evidence |
| :--- | :--- | :--- | :--- |
| **[BE-01 — First CRUD API](backend-engineering/be-01)** | HTTP & REST Fundamentals | Python, FastAPI, Uvicorn | In-memory CRUD, 7 endpoints, interactive Swagger UI |
| **[BE-02 — Database-Backed CRUD](backend-engineering/be-02)** | Persistence & SQL | FastAPI, SQLite, DB Browser | Full CRUD persistence across restarts, parameterized SQL queries |
| **[BE-03 — Auth: Login and Protect](backend-engineering/be-03)** | Authentication & Security | FastAPI, Supabase Auth, JWT, HTTPBearer | Signup, login, logout, protected route decorator, token handling |
| **[BE-04 — Containerized Stack](backend-engineering/be-04)** | Architecture & Infrastructure | PostgreSQL 16, Docker Compose, psycopg2 | Multi-container setup (app + DB), healthchecks, named volumes, `.env` config |
| **[BE-05 — The Polite Scraper](backend-engineering/be-05)** | Ethical Data Collection Pipeline | Python, `uv`, Pydantic, Requests, Pytest | Cache-aware crawler, rate-limiting, error quarantine, mocked test suite |
| **[BE-06 — Job Email Classifier](backend-engineering/be-06)** | LLM Integration & Structured Extraction | FastAPI, OpenAI SDK, Pydantic, `uv` | Job application stage classifier (`POST /classify`), stub mode, schema validation |
| **[BE-07 — AI Decision Flow](backend-engineering/be-07-ai-decision-flow)** | Durable AI Workflow Orchestration | TypeScript, React Flow, Express, Inngest, OpenAI SDK | Visual YES/NO decision graph, one retried step per decision, offline mock, [live demo](https://flow.shua-kyle.me) |

---

## Engineering Progression

```text
BE-01 (In-Memory CRUD)
  └── BE-02 (SQLite Persistence)
        └── BE-03 (Supabase JWT Auth)
              └── BE-04 (PostgreSQL + Docker Compose)
                    └── BE-05 (Ethical Web Scraping Pipeline)
                          └── BE-06 (LLM API Behind FastAPI)
                                └── BE-07 (AI Decision Flow with Inngest)
```

Each project introduces a distinct production-oriented backend concern while keeping interface contracts explicit, validated, and testable.

---

## Tech Stack & Requirements

- **Languages:** Python (>= 3.10; BE-06 configured with Python >= 3.14 / 3.10+ compatible), TypeScript (BE-07, Node 22)
- **Frameworks & Web:** FastAPI, Uvicorn, Starlette, Express 5, React 19, React Flow, Vite, Tailwind 4
- **Workflow Orchestration:** Inngest
- **Data Validation & Settings:** Pydantic v2, `pydantic-settings`
- **Database & Persistence:** SQLite, PostgreSQL 16, `psycopg2-binary`
- **Authentication & Security:** Supabase Auth (GoTrue), JWT Bearer tokens
- **Data Scraping & Ingestion:** `requests`, `beautifulsoup4`
- **AI & LLM:** OpenAI Python and Node SDKs, prompt versioning
- **Infrastructure & Containerization:** Docker, Docker Compose
- **Package Managers & Tooling:** `uv` (modern projects: BE-05, BE-06), `pip` / `requirements.txt` (BE-01 – BE-04), `pytest`, `httpx`, `pnpm` (BE-07)

---

## Project Structure

```text
flyrank-backend-ai/
├── backend-engineering/
│   ├── be-01/                  # In-memory Task CRUD API (FastAPI)
│   │   ├── main.py
│   │   ├── requirements.txt
│   │   └── README.md
│   ├── be-02/                  # SQLite-backed CRUD API
│   │   ├── main.py
│   │   ├── db.py
│   │   ├── requirements.txt
│   │   └── README.md
│   ├── be-03/                  # Supabase Authentication & Protected Routes
│   │   ├── app.py
│   │   ├── docs/               # Architecture diagrams and flows
│   │   ├── requirements.txt
│   │   └── README.md
│   ├── be-04/                  # Dockerized FastAPI + PostgreSQL Stack
│   │   ├── main.py
│   │   ├── db.py
│   │   ├── Dockerfile
│   │   ├── docker-compose.yml
│   │   ├── requirements.txt
│   │   └── README.md
│   ├── be-05/                  # The Polite Scraper (Data extraction pipeline)
│   │   ├── src/polite_scraper/ # CLI, fetch, discover, extract, pipeline
│   │   ├── tests/              # Fully-mocked pytest test suite
│   │   ├── pyproject.toml
│   │   └── README.md
│   ├── be-06/                  # LLM-Powered Job Email Classifier
│   │   ├── main.py             # FastAPI entrypoint (/classify)
│   │   ├── src/llm/            # Client, config, schemas, prompt versions
│   │   ├── prompts/            # Prompt templates (e.g., job-email-v1.md)
│   │   ├── test_classify.py    # Unit and mock tests
│   │   ├── test_main.http      # HTTP client test requests
│   │   ├── pyproject.toml
│   │   └── README.md
│   └── be-07-ai-decision-flow/ # Visual AI decision workflow
│       ├── server/             # Express API, Inngest functions, agents, checks
│       ├── src/                # React Flow canvas and node components
│       ├── docs/               # Use cases and screenshots
│       ├── package.json
│       └── README.md
├── assets/                     # Consolidated screenshots & diagrams
├── devlog.md                   # Chronological internship log & notes
├── LICENSE                     # MIT License
└── README.md                   # Repository documentation (this file)
```

---

## Environment Variables

Every module requiring external credentials or environment configuration isolates secrets via `.env` files (git-ignored) with provided `.env.example` templates.

| Project | Variable | Default / Example | Purpose |
| :--- | :--- | :--- | :--- |
| **BE-03** | `SUPABASE_URL` | `https://xyzcompany.supabase.co` | Supabase project endpoint |
| | `SUPABASE_KEY` / `SUPABASE_ANON_KEY` | `eyJhbGci...` | Supabase anonymous / public API key |
| **BE-04** | `POSTGRES_USER` | `postgres` | PostgreSQL database user |
| | `POSTGRES_PASSWORD` | `postgres` | PostgreSQL database password |
| | `POSTGRES_DB` | `tasks_db` | PostgreSQL target database name |
| | `POSTGRES_HOST` | `db` (Docker) / `localhost` | Hostname for database container/instance |
| | `POSTGRES_PORT` | `5432` | Database port |
| **BE-06** | `LLM_BASE_URL` | `https://api.openai.com/v1` | LLM provider API base URL |
| | `LLM_API_KEY` | `sk-...` | LLM provider API key |
| | `LLM_MODEL` | `gpt-4o-mini` | Target model name |
| | `LLM_STUB` | `1` | `1` enables fixed stub response without model calls; `0` calls live LLM |
| **BE-07** | `OPENAI_MODEL` | `gpt-4o-mini` | Model ID for real LLM calls |
| | `OPENAI_BASE_URL` | unset | Optional OpenAI-compatible endpoint |
| | `INNGEST_DEV` | `1` | Sends events to the local Inngest dev server |

---

## Setup & Run Instructions

Each subproject is self-contained. Navigate to the desired directory under `backend-engineering/` before executing commands:

### BE-01: First CRUD API
```bash
cd backend-engineering/be-01
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Interactive docs available at: `http://127.0.0.1:8000/docs`

### BE-02: SQLite-Backed CRUD
```bash
cd backend-engineering/be-02
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### BE-03: Supabase Authentication
```bash
cd backend-engineering/be-03
cp .env.example .env   # Configure SUPABASE_URL and SUPABASE_KEY
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

### BE-04: Containerized Stack (Postgres + Docker Compose)
```bash
cd backend-engineering/be-04
cp .env.example .env
docker compose up --build
```
API runs on `http://127.0.0.1:8000` with PostgreSQL persisted to a named Docker volume.

### BE-05: The Polite Scraper
```bash
cd backend-engineering/be-05
uv sync
uv run polite-scraper --pages 3 --delay 0.5
```
*CLI Flags:*
- `--pages <int>`: Number of catalogue pages to crawl (default: `3`)
- `--delay <float>`: Polite delay between real HTTP requests in seconds (default: `0.5`)
- `--no-cache`: Bypass local HTML cache (`data/cache`)
- `--output-dir <path>`: Output directory for `books.json`, `errors.json`, `run-report.json`

### BE-06: Job Application Email Classifier
```bash
cd backend-engineering/be-06
cp .env.example .env   # Populate LLM_BASE_URL, LLM_API_KEY, LLM_MODEL, LLM_STUB
uv sync

# Run in stub mode (no model credits required):
LLM_STUB=1 uv run uvicorn main:app --port 8000 --reload
```
Test with `curl`:
```bash
curl -X POST http://127.0.0.1:8000/classify \
  -H "Content-Type: application/json" \
  -d '{"subject":"Interview Invitation","from_address":"recruiting@acme.dev","raw_text":"We would like to invite you to an interview."}'
```

### BE-07: AI Decision Flow
Live at [flow.shua-kyle.me](https://flow.shua-kyle.me). To run locally, create `.env` (see above), then start each long-running command in its own terminal:
```bash
cd backend-engineering/be-07-ai-decision-flow
pnpm install
pnpm server   # API on http://localhost:3000
npx inngest-cli@latest dev --no-discovery -u http://127.0.0.1:3000/api/inngest
pnpm dev      # UI on http://localhost:5173
```
No API key is needed: without one, runs use an offline keyword mock. Details in the [project README](backend-engineering/be-07-ai-decision-flow/README.md).

---

## Testing & Quality

Automated testing suites and HTTP request files are provided for verification:

- **BE-05 Scraper Test Suite:** Fully mocked HTTP responses and edge-case validation.
  ```bash
  cd backend-engineering/be-05
  uv run pytest
  ```
- **BE-06 LLM Classifier Tests:** Unit tests covering stub mode, model response validation, and provider failure handling.
  ```bash
  cd backend-engineering/be-06
  uv run pytest test_classify.py
  ```
- **BE-07 Checks:** Graph walk, request limits, run overlay, and a 9-case routing eval.
  ```bash
  cd backend-engineering/be-07-ai-decision-flow
  pnpm tsx server/tests/check-walk.ts
  pnpm tsx server/tests/check-limits.ts
  pnpm tsx server/tests/check-overlay.ts
  pnpm tsx server/tests/eval-routing.ts
  ```
- **HTTP Client Specs:** Manual endpoint testing using JetBrains / VS Code REST Client via `backend-engineering/be-06/test_main.http`.

---

## Track Status & TODOs

- [x] **BE-01:** In-memory FastAPI task CRUD with Swagger UI.
- [x] **BE-02:** Persistent SQLite database layer with parameterized SQL.
- [x] **BE-03:** Supabase user authentication, login/logout, and JWT token protection.
- [x] **BE-04:** Dockerized multi-container deployment with PostgreSQL and healthchecks.
- [x] **BE-05:** Fault-tolerant, cache-aware ethical scraping pipeline with Pydantic validation.
- [x] **BE-06 Stage 1:** FastAPI LLM proxy with Pydantic schemas, stub fallback, and test suite.
- [x] **BE-07:** Visual AI decision flow with Inngest steps, run overlay, and live deployment.
- [ ] **TODO (Upcoming):** Wire active prompt templates and evaluation benchmarks for BE-06 stages 2–7.
- [ ] **TODO (Upcoming):** Capstone AI Agent / AI Fluency track integrations.

---

## License & Attribution

- **License:** Licensed under the [MIT License](LICENSE).
- **Author:** Joshua Klyne Pudadera — Backend AI Intern @ FlyRank AI ([Portfolio](https://shua-kyle.me) · [LinkedIn](https://www.linkedin.com/in/joshua-klyne-pudadera-b76b73368/))
