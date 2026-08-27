from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.data_retention.models import RetentionTarget


class RetentionPolicyCreate(BaseModel):
    target_entity: RetentionTarget
    retention_days: int = Field(..., ge=30, le=3650)
    archive_to_cold_storage: bool = True
    compliance_standard: str = Field(..., max_length=50)


class RetentionPolicyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    target_entity: RetentionTarget
    retention_days: int
    archive_to_cold_storage: bool
    legal_hold_override: bool
    compliance_standard: str
    is_active: bool
    created_at: datetime


class ArchiveJobResult(BaseModel):
    policy_id: str
    target_entity: str
    records_archived: int
    storage_freed_mb: float
    status: str
