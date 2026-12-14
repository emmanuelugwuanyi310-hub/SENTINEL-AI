# SENTINEL AI architecture

## Starter layout

- `app/`: Next.js command-center dashboard.
- `backend/`: FastAPI health endpoint; assessment execution is intentionally disabled.
- `docs/`: architecture and implementation notes.

## Planned hybrid architecture

1. **Dashboard (Vercel):** authentication-aware user interface, asset inventory, assessment requests and reports.
2. **API service:** validates users, permissions, project scope and workflow state.
3. **AI orchestration:** model adapter layer and specialist agents for code review, web configuration review, API design review and report writing.
4. **Data layer:** persistent projects, approvals, audit events and findings. Add a managed database only after secrets and access policies are configured.
5. **Isolated worker:** later-stage controlled checks in a disposable environment, with strict outbound network policy and resource limits.

## Safety gates

Every assessment must have a named owner, written authorization, exact target scope, allowed test types, time window and contact. Reject out-of-scope targets. Require human approval for active tests. Store evidence and reproduce findings before marking them verified.

## Deployment boundary

Vercel is suitable for the dashboard and short-lived API routes. Long-running tools belong on a separate worker service, not in a Vercel request handler. Do not deploy a worker until authentication, scope enforcement, isolation and audit logging exist.

## Model strategy

Use provider adapters so models can be changed without rewriting agents. Keep provider keys server-side in environment variables. Free tiers have usage and rate limits; the platform must handle unavailable models gracefully.
