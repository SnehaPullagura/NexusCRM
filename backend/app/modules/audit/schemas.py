from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.audit.models import AuditActionType


class AuditLogResponse(BaseModel):
    id: str
    organization_id: str
    user_id: str
    user_email: str
    action: AuditActionType
    entity_type: str
    entity_id: str
    entity_name: Optional[str] = None
    before_state: Optional[Dict[str, Any]] = None
    after_state: Optional[Dict[str, Any]] = None
    diff: Optional[Dict[str, Any]] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AuditLogFilterParams(BaseModel):
    action: Optional[AuditActionType] = None
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    user_id: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


class SecurityComplianceSummary(BaseModel):
    total_audit_events_30d: int
    tracked_entity_types: List[str]
    masked_fields_count: int
    active_rate_limit_policy: str
    soc2_compliance_status: str  # "AUDIT_READY"
    gdpr_article_17_pipeline: str  # "OPERATIONAL"
    last_compliance_snapshot: datetime


class DataAnonymizationRequest(BaseModel):
    customer_id: str = Field(..., description="ID of customer to anonymize under GDPR Right to be Forgotten")
    reason: str = Field(default="GDPR Article 17 Right to Erasure Request")


class DataAnonymizationResponse(BaseModel):
    success: bool
    customer_id: str
    redacted_records_count: int
    anonymized_at: datetime
    message: str
