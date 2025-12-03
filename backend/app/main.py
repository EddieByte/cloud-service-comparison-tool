from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional

from .models import Service, ServiceListResponse
from .storage import get_services_repository

app = FastAPI(title="AWS Service Comparison API", version="0.1.0")

# Simple CORS configuration for local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", summary="Health check")
async def health() -> dict:
    return {"status": "ok"}


@app.get("/services", response_model=ServiceListResponse)
async def list_services(
    category: Optional[str] = Query(default=None, description="Filter by service category"),
    search: Optional[str] = Query(default=None, description="Free-text search in name and summary"),
    feature: Optional[str] = Query(default=None, description="Filter by key feature substring"),
) -> ServiceListResponse:
    """Return a filtered list of services.

    The response body includes a `services` array and `total` count. Each
    service object exposes fields that align with the simplified schema
    described in the requirements (id, name, category, description,
    key_features, free_tier_eligible, pricing_notes, official_doc_url).
    """
    repo = get_services_repository()
    services = repo.list_services(category=category, search=search, feature=feature)
    return ServiceListResponse(services=services, total=len(services))


@app.get("/services/{service_id}", response_model=Service)
async def get_service(service_id: str) -> Service:
    """Return full details for a single service by its identifier."""
    repo = get_services_repository()
    service = repo.get_service(service_id)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


@app.post("/services/{service_id}/refresh", response_model=Service)
async def refresh_service(service_id: str) -> Service:
    """Simulate a live update for a service."""
    repo = get_services_repository()
    service = repo.update_service(service_id)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


@app.get("/services/compare", response_model=List[Service])
async def compare_services(
    ids: List[str] = Query(
        default=...,  # required
        min_items=1,
        max_items=5,
        description="List of up to 5 service IDs to compare, e.g. ids=ec2&ids=s3",
    ),
) -> List[Service]:
    """Return up to 5 services for side-by-side comparison.

    If any requested id does not exist, a 404 is returned.
    """
    repo = get_services_repository()
    results: List[Service] = []
    for service_id in ids:
        service = repo.get_service(service_id)
        if not service:
            raise HTTPException(status_code=404, detail=f"Service not found: {service_id}")
        results.append(service)
    return results


@app.get("/categories", response_model=List[str])
async def list_categories() -> List[str]:
    """Return a sorted list of all distinct service categories."""
    repo = get_services_repository()
    services = repo.list_services()
    categories = sorted({s.category for s in services})
    return categories
