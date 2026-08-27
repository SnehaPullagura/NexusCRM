from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.customer_health.models import HealthCategory


class CustomerHealthRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    customer_id: str
    customer_name: str
    composite_health_score: int
    health_category: HealthCategory
    license_utilization_pct: float
    support_ticket_urgency: str
    days_since_last_login: int
    nps_score: int
    risk_factors: List[str]
    suggested_playbook_action: str
    calculated_at: datetime


class HealthScoreSimulationRequest(BaseModel):
    license_utilization_pct: float = Field(..., ge=0.0, le=100.0)
    open_p1_tickets: int = Field(default=0, ge=0)
    days_since_last_login: int = Field(default=1, ge=0)
    nps_score: int = Field(default=9, ge=0, le=10)


class HealthScoreSimulationResult(BaseModel):
    calculated_health_score: int
    health_category: HealthCategory
    risk_level: str
    recommended_action: str
