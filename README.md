# SENTINEL AI

**An AI-assisted security operations workspace for authorized defensive assessments.**

SENTINEL AI is being built as a hybrid platform: a Next.js dashboard for Vercel, a separate API/orchestration service, and (in a later phase) isolated assessment workers.

## Current status

This is the safe starter release. It includes a professional dashboard, an authorization-first assessment request form, a FastAPI health endpoint, and architecture/security notes. **It does not run scans or exploit targets.**

## Run the dashboard

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Run the API starter

```bash
cd backend
python -m venv .venv
# Activate the virtual environment, then:
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Health check: http://localhost:8000/health

## Safety principles

Only assess assets you own or have explicit written permission to test. Future active checks must be scoped, rate-limited, isolated, logged and human-approved. Never commit API keys; use server-side environment variables.

See [SECURITY.md](SECURITY.md) and [architecture notes](docs/ARCHITECTURE.md).

## Roadmap

1. Authentication, projects and asset inventory.
2. Database-backed assessment requests and audit history.
3. Model-provider adapters and specialist defensive agents.
4. Static source-code and configuration analysis.
5. Isolated, permission-gated assessment workers and evidence-backed reports.
