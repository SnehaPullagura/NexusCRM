from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.referrals.models import AttributionModelType


class ReferralLedgerEntryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    partner_name: str
    opportunity_id: str
    opportunity_name: str
    deal_amount: float
    commission_rate_percentage: float
    payout_amount: float
    attribution_model: AttributionModelType
    is_settled: bool
    created_at: datetime


class AttributionModelSimulationRequest(BaseModel):
    deal_value: float = Field(..., ge=0.0)
    touchpoints: List[Dict[str, Any]] = Field(
        default_factory=lambda: [
            {"channel": "Partner Co-Sell Referral", "role": "First Touch"},
            {"channel": "Inbound Webinar Demo", "role": "Lead Creation"},
            {"channel": "Executive Solution Workshop", "role": "Opportunity Creation"},
            {"channel": "Partner Architect Validation", "role": "Closed Won Deal"},
        ]
    )


class AttributionModelSimulationResult(BaseModel):
    first_touch_allocation: Dict[str, float]
    last_touch_allocation: Dict[str, float]
    linear_allocation: Dict[str, float]
    w_shaped_allocation: Dict[str, float]
