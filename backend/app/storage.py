from __future__ import annotations

import json
import threading
from functools import lru_cache
from pathlib import Path
from typing import List, Optional, Tuple

from .models import Service, RawService


_DATA_LOCK = threading.Lock()
_SERVICES: List[Service] = []


def _load_seed_data() -> List[Service]:
    base_dir = Path(__file__).resolve().parent.parent
    seed_path = base_dir / "data" / "aws_services_seed.json"

    if not seed_path.exists():
        raise RuntimeError(f"Seed data file not found at {seed_path}")

    with seed_path.open("r", encoding="utf-8") as f:
        raw = json.load(f)

    services: List[Service] = []
    for item in raw.get("services", []):
        raw_service = RawService(**item)

        data = raw_service.dict()
        # Populate convenience fields used by the public API schema
        data["description"] = raw_service.summary
        data["detailed_description"] = raw_service.detailed_description or []
        free_tier = raw_service.free_tier or {}
        data["free_tier_eligible"] = bool(free_tier.get("available"))
        links = raw_service.links or {}
        docs_url = links.get("docs")
        if docs_url:
            data["official_doc_url"] = docs_url

        services.append(Service(**data))
    return services


def _ensure_loaded() -> None:
    global _SERVICES
    if _SERVICES:
        return
    with _DATA_LOCK:
        if not _SERVICES:
            _SERVICES = _load_seed_data()


class ServicesRepository:
    def __init__(self) -> None:
        _ensure_loaded()

    def list_services(
        self,
        *,
        category: Optional[str] = None,
        search: Optional[str] = None,
        feature: Optional[str] = None,
    ) -> List[Service]:
        key = (category or "", search or "", feature or "")
        return _cached_filtered_services(key)

    def get_service(self, service_id: str) -> Optional[Service]:
        for s in _SERVICES:
            if s.id == service_id:
                return s
        return None

    def update_service(self, service_id: str) -> Optional[Service]:
        from datetime import datetime
        for s in _SERVICES:
            if s.id == service_id:
                s.last_updated = datetime.now().isoformat()
                return s
        return None


@lru_cache(maxsize=128)
def _cached_filtered_services(key: Tuple[str, str, str]) -> List[Service]:
    """Very simple in-memory cache for filtered lists.

    Cache key is a tuple of (category, search, feature) strings.
    """

    category, search, feature = key
    category = category or None
    search = search.lower() if search else None
    feature = feature.lower() if feature else None

    results: List[Service] = []
    for s in _SERVICES:
        if category and s.category.lower() != category.lower():
            continue
        if search:
            text = f"{s.name} {s.summary}".lower()
            if search not in text:
                continue
        if feature:
            if not any(feature in f.lower() for f in s.key_features):
                continue
        results.append(s)
    return results


def get_services_repository() -> ServicesRepository:
    return ServicesRepository()
