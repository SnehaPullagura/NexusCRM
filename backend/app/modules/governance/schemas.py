from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.governance.models import ComplianceStandard, MaskingStrategy, ScanStatus


class RetentionPolicyCreate(BaseModel):
    entity_name: str = Field(..., max_length=100)
    retention_period_days: int = Field(default=365, ge=30, le=3650)
    action_on_expiry: str = "HARD_DELETE"
    is_active: bool = True


class RetentionPolicyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    entity_name: str
    retention_period_days: int
    action_on_expiry: str
    is_active: bool
    created_at: datetime


class ComplianceScanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    standard: ComplianceStandard
    status: ScanStatus
    score_percentage: float
    passed_controls: int
    failed_controls: int
    findings: List[Dict[str, Any]]
    remediation_steps: List[str]
    scanned_at: datetime


class DataResidencyConfig(BaseModel):
    primary_region: str = "US-EAST-1"
    backup_region: str = "US-WEST-2"
    encryption_at_rest: str = "AES-256-GCM"
    encryption_in_transit: str = "TLS-1.3"
    cross_border_transfer_allowed: bool = False
    audit_logging_retained_years: int = 7
