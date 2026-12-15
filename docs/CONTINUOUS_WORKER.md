# SENTINEL continuous worker

## Purpose

The dashboard and database can accept durable internal work without keeping a browser tab open. A separate Python worker polls the queue, claims jobs atomically, and stores results. The worker is deliberately restricted to internal data processing.

## Implemented task types

- `asset_metadata_validation`: validates the shape of an asset label/identifier. It does not resolve DNS or contact the asset.
- `report_generation`: creates a structured draft from supplied evidence. It does not invent or verify findings.

No active scanning, crawling, exploitation, credential testing, or external target access is implemented.

## Database

Migration `sentinel_durable_work_queue` creates `sentinel_work_items`, owner-scoped RLS policies, and two service-role-only RPC functions:

- `sentinel_claim_work_items`: atomically claims queued work using row locks and `SKIP LOCKED`; stale worker leases can be reclaimed.
- `sentinel_finish_work_item`: records a completed or failed result only when the worker owns the active lease.

The existing Po-connect tables are not modified. The queue is namespaced with `sentinel_`.

## Run locally

1. Install backend dependencies: `pip install -r backend/requirements.txt`.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the worker's private environment. Never put the service-role key in a browser, GitHub, or Vercel `NEXT_PUBLIC_*` variable.
3. Start: `python backend/worker.py`.

Optional settings: `WORKER_POLL_SECONDS` (1–60, default 5), `WORKER_BATCH_SIZE` (1–5, default 1), and `LOG_LEVEL`.

## Operational safeguards

- Run this process only in a trusted server-side environment.
- Use a dedicated least-privilege deployment and restrict who can change its secrets.
- Monitor worker logs and queue age.
- Stop the worker immediately if its service credential is exposed.
- Do not add network-capable task handlers until scope enforcement, written authorization checks, outbound allowlists, isolation, rate limits, evidence handling and human approval are implemented and tested.
- The AI agents workspace now provides an authenticated enqueue interface for both task types. It lists recent jobs for the selected project and supports manual status refresh. The dashboard does not execute jobs itself: a separately hosted worker must be running with the private service-role credential before queued jobs will progress.
