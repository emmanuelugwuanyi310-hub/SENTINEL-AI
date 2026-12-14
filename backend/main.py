"""SENTINEL AI API starter. No active scanning endpoints are exposed."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="SENTINEL AI API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[],  # Set explicit dashboard origins before deployment.
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["Content-Type"],
)

@app.get("/health")
def health():
    return {"status": "ok", "service": "sentinel-api", "mode": "safe-starter"}

@app.get("/")
def root():
    return {"name": "SENTINEL AI", "message": "API starter online. Assessment execution is not enabled."}
