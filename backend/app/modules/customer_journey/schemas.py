from datetime import datetime
import enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class JourneyEventType(str, enum.Enum):
    ACTIVITY = "ACTIVITY"
    OPPORTUNITY_STAGE = "OPPORTUNITY_STAGE"
    QUOTE_LIFECYCLE = "QUOTE_LIFECYCLE"
    INVOICE_BILLING = "INVOICE_BILLING"
    TASK_COMPLETED = "TASK_COMPLETED"
    LEAD_CONVERTED = "LEAD_CONVERTED"
    COMMUNICATION = "COMMUNICATION"


class HealthStatus(str, enum.Enum):
    EXCELLENT = "EXCELLENT"
    HEALTHY = "HEALTHY"
    AT_RISK = "AT_RISK"
    CRITICAL = "CRITICAL"


class JourneyEvent(BaseModel):
    id: str
    event_type: JourneyEventType
    title: str
    description: Optional[str] = None
    timestamp: datetime
    icon: str
    badge_color: str
    performed_by: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)


class CustomerHealthBreakdown(BaseModel):
    overall_score: int = Field(ge=0, le=100)
    health_status: HealthStatus
    engagement_score: int = Field(ge=0, le=30)
    pipeline_score: int = Field(ge=0, le=25)
    payment_score: int = Field(ge=0, le=25)
    task_sla_score: int = Field(ge=0, le=20)
    positive_signals: List[str] = Field(default_factory=list)
    risk_factors: List[str] = Field(default_factory=list)


class CustomerJourneyResponse(BaseModel):
    customer_id: str
    customer_name: str
    health: CustomerHealthBreakdown
    events: List[JourneyEvent]
    total_events: int
    milestones_count: int


class JourneyOverviewStats(BaseModel):
    total_tracked_customers: int
    average_health_score: float
    excellent_count: int
    healthy_count: int
    at_risk_count: int
    critical_count: int
    recent_events_count: int
