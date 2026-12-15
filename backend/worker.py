"""SENTINEL durable worker.

Processes only internal, non-network tasks from the Supabase queue.
This worker does not scan, probe, crawl, exploit, or contact registered assets.
"""
from __future__ import annotations

import logging
import os
import socket
import time
import uuid
from datetime import datetime, timezone
from urllib.parse import urlsplit

from supabase import Client, create_client

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
log = logging.getLogger("sentinel.worker")

ALLOWED_HANDLERS = {"report_generation", "asset_metadata_validation"}


def required_env(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def validate_asset_metadata(payload: dict) -> dict:
    """Validate stored metadata only. Never resolves DNS or makes network requests."""
    asset_type = str(payload.get("asset_type", "")).strip().lower()
    identifier = str(payload.get("identifier", "")).strip()
    supported = {"web_app", "api", "domain", "ip", "repository", "other"}
    if asset_type not in supported:
        raise ValueError("Unsupported asset_type.")
    if not identifier or len(identifier) > 500:
        raise ValueError("identifier must contain 1–500 characters.")

    parsed = urlsplit(identifier if "://" in identifier else f"//{identifier}")
    host = parsed.hostname
    if asset_type in {"web_app", "api", "domain"} and not host:
        raise ValueError("A valid host or URL is required for this asset type.")
    return {
        "valid": True,
        "asset_type": asset_type,
        "identifier": identifier,
        "host_label": host.lower() if host else None,
        "checked_at": datetime.now(timezone.utc).isoformat(),
        "network_activity": False,
    }


def generate_report_summary(payload: dict) -> dict:
    """Create a structured summary from supplied evidence; does not invent findings."""
    title = str(payload.get("title", "SENTINEL assessment report")).strip()[:160]
    summary = str(payload.get("summary", "")).strip()[:4000]
    findings = payload.get("findings", [])
    if not isinstance(findings, list):
        raise ValueError("findings must be a list.")
    safe_findings = []
    for item in findings[:100]:
        if not isinstance(item, dict):
            continue
        safe_findings.append({
            "title": str(item.get("title", "Untitled finding"))[:200],
            "severity": str(item.get("severity", "unverified"))[:30],
            "evidence_present": bool(item.get("evidence")),
            "remediation": str(item.get("remediation", ""))[:1500],
        })
    return {
        "title": title,
        "summary": summary,
        "finding_count": len(safe_findings),
        "findings": safe_findings,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "note": "Structured draft only. Findings remain unverified until reviewed by a human.",
    }


def handle(item: dict) -> dict:
    kind = item.get("kind")
    payload = item.get("payload") or {}
    if kind == "asset_metadata_validation":
        return validate_asset_metadata(payload)
    if kind == "report_generation":
        return generate_report_summary(payload)
    raise ValueError(f"No safe handler is registered for task kind: {kind}")


def run_worker() -> None:
    url = required_env("SUPABASE_URL")
    service_key = required_env("SUPABASE_SERVICE_ROLE_KEY")
    client: Client = create_client(url, service_key)
    worker_id = f"{socket.gethostname()}-{uuid.uuid4().hex[:10]}"
    poll_seconds = max(1, min(60, int(os.getenv("WORKER_POLL_SECONDS", "5"))))
    batch_size = max(1, min(5, int(os.getenv("WORKER_BATCH_SIZE", "1"))))
    log.info("Worker %s started; safe task handlers: %s", worker_id, sorted(ALLOWED_HANDLERS))

    while True:
        try:
            response = client.rpc(
                "sentinel_claim_work_items",
                {"p_worker_id": worker_id, "p_limit": batch_size},
            ).execute()
            items = response.data or []
            if not items:
                time.sleep(poll_seconds)
                continue

            for item in items:
                item_id = item["id"]
                try:
                    result = handle(item)
                    finished = client.rpc(
                        "sentinel_finish_work_item",
                        {
                            "p_work_item_id": item_id,
                            "p_worker_id": worker_id,
                            "p_status": "completed",
                            "p_result": result,
                            "p_error_message": None,
                        },
                    ).execute()
                    if finished.data is not True:
                        log.warning("Could not finalize work item %s (lease may have changed)", item_id)
                    else:
                        log.info("Completed internal work item %s (%s)", item_id, item.get("kind"))
                except Exception as exc:
                    log.exception("Work item %s failed", item_id)
                    try:
                        client.rpc(
                            "sentinel_finish_work_item",
                            {
                                "p_work_item_id": item_id,
                                "p_worker_id": worker_id,
                                "p_status": "failed",
                                "p_result": None,
                                "p_error_message": str(exc)[:2000],
                            },
                        ).execute()
                    except Exception:
                        log.exception("Could not record failure for work item %s", item_id)
        except Exception:
            log.exception("Queue poll failed; retrying after delay")
            time.sleep(poll_seconds)


if __name__ == "__main__":
    run_worker()
