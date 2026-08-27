from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.sandboxes.models import SandboxStatus, SandboxType


class SandboxCreate(BaseModel):
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    sandbox_type: SandboxType = SandboxType.DEVELOPER
    subdomain_slug: str = Field(..., max_length=100)


class SandboxResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    description: Optional[str] = None
    sandbox_type: SandboxType
    status: SandboxStatus
    subdomain_slug: str
    data_record_count: int
    created_by: str
    created_at: datetime
    last_refreshed_at: datetime


class SyntheticSeedResult(BaseModel):
    sandbox_id: str
    customers_created: int
    opportunities_created: int
    contacts_created: int
    quotes_created: int
    total_records: int
    status: str
