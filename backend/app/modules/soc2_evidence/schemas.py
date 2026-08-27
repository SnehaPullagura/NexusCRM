from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.soc2_evidence.models import ControlStatus


class SOC2ControlEvidenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    control_code: str
    control_name: str
    trust_service_category: str
    status: ControlStatus
    automated_evidence_summary: str
    evidence_payload: Dict[str, Any]
    last_evaluated_at: datetime


class SOC2AuditSummary(BaseModel):
    overall_compliance_percentage: float
    total_controls_tracked: int
    compliant_controls_count: int
    at_risk_count: int
    non_compliant_count: int
    last_continuous_scan: datetime
