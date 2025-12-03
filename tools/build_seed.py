import json
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parents[1]
CATALOG_PATH = ROOT / "tools" / "catalog.json"
OUTPUT_PATH = ROOT / "backend" / "data" / "aws_services_seed.json"


def load_catalog() -> List[Dict[str, Any]]:
    if not CATALOG_PATH.exists():
        raise SystemExit(f"Catalog file not found: {CATALOG_PATH}")
    with CATALOG_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, dict) or "services" not in data:
        raise SystemExit("Catalog JSON must have a top-level 'services' array")
    return data["services"]


def enrich_service(service: Dict[str, Any]) -> Dict[str, Any]:
    """Attach simple example pricing_estimates based on id.

    This keeps things high-level and human readable; you can replace this
    with calls to AWS Pricing API later if you want numeric data.
    """

    sid = service.get("id")

    if sid == "ec2":
        service.setdefault("pricing_estimates", {})
        service["pricing_estimates"].setdefault("example_scenarios", {})
        service["pricing_estimates"]["example_scenarios"].update(
            {
                "Small dev server": "t3.small 24/7 in a common region is roughly a few tens of dollars/month.",
                "Burstable test server": "t3.micro during work hours is often under $10/month.",
            }
        )
        service["pricing_estimates"].setdefault(
            "notes",
            "Actual pricing depends on region, OS, and commitments like Savings Plans.",
        )
    elif sid == "s3":
        service.setdefault("pricing_estimates", {})
        service["pricing_estimates"].setdefault("example_scenarios", {})
        service["pricing_estimates"]["example_scenarios"].update(
            {
                "Static website": "Tens of GB with low traffic is usually a few dollars/month.",
                "Backup bucket": "Around 1 TB in an infrequent access class can often be under $10/month.",
            }
        )
        service["pricing_estimates"].setdefault(
            "notes",
            "Data transfer out and retrieval fees (for archival classes) can add cost.",
        )

    # You can add more service-specific rules here.

    return service


def main() -> None:
    services = load_catalog()
    enriched = [enrich_service(dict(s)) for s in services]
    output = {"services": enriched}

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(output, f, indent=2)

    print(f"Wrote seed file: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
