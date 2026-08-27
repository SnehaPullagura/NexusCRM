from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.deal_desk.models import ApprovalStatus


class DealDeskRequestCreate(BaseModel):
    opportunity_id: str
    opportunity_name: str = Field(..., max_length=255)
    contract_value: float = Field(..., ge=0.0)
    standard_list_price: float = Field(..., ge=0.0)
    discount_percentage: float = Field(..., ge=0.0, le=100.0)
    gross_margin_percentage: float = Field(..., ge=0.0, le=100.0)
    non_standard_terms: List[str] = Field(default_factory=list)
    business_justification: str = Field(..., min_length=5)


class DealDeskDecisionRequest(BaseModel):
    status: ApprovalStatus
    approval_notes: Optional[str] = None


class DealDeskRequestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    opportunity_id: str
    opportunity_name: str
    requested_by_user_id: str
    contract_value: float
    standard_list_price: float
    discount_percentage: float
    gross_margin_percentage: float
    non_standard_terms: List[str]
    business_justification: str
    status: ApprovalStatus
    approval_notes: Optional[str] = None
    approved_by_user_id: Optional[str] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None
