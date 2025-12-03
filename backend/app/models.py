from __future__ import annotations

from typing import List, Optional, Dict, Any

from pydantic import BaseModel, HttpUrl, Field


class PricingEstimates(BaseModel):
    """Optional structured pricing examples to supplement pricing notes."""

    example_scenarios: Dict[str, str] = Field(
        default_factory=dict,
        description="Mapping of simple usage scenarios to pricing descriptions.",
    )
    notes: Optional[str] = Field(
        default=None,
        description="Additional notes or caveats for the estimates.",
    )


class ServiceLinks(BaseModel):
    docs: Optional[HttpUrl] = Field(default=None, description="Link to official docs")
    console: Optional[HttpUrl] = Field(default=None, description="Link to AWS console page")


class FreeTierInfo(BaseModel):
    """Free tier information for services that offer it."""

    available: bool = Field(..., description="Whether the service has a free tier")
    summary: Optional[str] = Field(
        default=None,
        description="Short human-readable description of the free tier",
    )
    limits: Dict[str, str] = Field(
        default_factory=dict,
        description="Key limit/value pairs, e.g. {'Requests/month': '1M'}",
    )


class Service(BaseModel):
    id: str = Field(..., description="Stable identifier for the service, e.g. ec2")
    name: str
    category: str
    # Short textual overview used throughout the UI
    summary: str
    # Optional longer description field exposed to the frontend API
    description: Optional[str] = Field(
        default=None,
        description="Longer description of the service, shown on detail pages.",
    )
    key_features: List[str] = Field(default_factory=list)
    detailed_description: List[str] = Field(
        default_factory=list,
        description="Detailed bullet points explaining the service.",
    )
    pricing_notes: str = Field(..., description="Human-readable pricing overview and caveats")
    pricing_estimates: Optional[PricingEstimates] = None
    links: Optional[ServiceLinks] = None
    pricing_model: Optional[str] = Field(
        default=None,
        description="High-level pricing model, e.g. on-demand, serverless per request, etc.",
    )
    free_tier: Optional[FreeTierInfo] = Field(
        default=None,
        description="Free tier details if the service offers a free tier",
    )
    # Convenience fields to match the simplified API schema requested
    free_tier_eligible: bool = Field(
        default=False,
        description="Whether the service is eligible for the AWS Free Tier.",
    )
    official_doc_url: Optional[HttpUrl] = Field(
        default=None,
        description="Direct link to the official AWS documentation for this service.",
    )
    last_updated: Optional[str] = Field(
        default=None,
        description="Timestamp of the last simulated update.",
    )


class ServiceListResponse(BaseModel):
    services: List[Service]
    total: int


class RawService(BaseModel):
    """Model used to validate data when loading from the seed JSON file."""

    id: str
    name: str
    category: str
    summary: str
    detailed_description: Optional[List[str]] = None
    key_features: List[str]
    pricing_notes: str
    pricing_estimates: Optional[Dict[str, Any]] = None
    links: Optional[Dict[str, Any]] = None
    pricing_model: Optional[str] = None
    free_tier: Optional[Dict[str, Any]] = None
