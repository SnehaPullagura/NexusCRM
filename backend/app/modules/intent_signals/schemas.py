from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.intent_signals.models import IntentSurgeLevel


class BuyerIntentSignalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    company_domain: str
    company_name: str
    intent_score: int
    surge_level: IntentSurgeLevel
    researched_topics: List[str]
    technographic_stack: List[str]
    estimated_employee_count: int
    industry: str
    headquarters_country: str
    last_surged_at: datetime


class DomainEnrichmentRequest(BaseModel):
    domain: str = Field(..., max_length=255)


class DomainEnrichmentResponse(BaseModel):
    domain: str
    company_name: str
    intent_score: int
    surge_level: str
    industry: str
    employee_count: int
    technologies_detected: List[str]
    research_topics: List[str]
