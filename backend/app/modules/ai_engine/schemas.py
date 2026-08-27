from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.ai_engine.models import RiskLevel


class PredictiveDealScoreResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    opportunity_id: str
    win_probability: float
    predicted_deal_value: float
    top_positive_factors: List[str]
    top_negative_factors: List[str]
    recommended_next_action: str
    scored_at: datetime


class CustomerChurnAlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    customer_id: str
    churn_probability: float
    risk_level: RiskLevel
    risk_drivers: List[str]
    mitigation_playbook: str
    is_resolved: bool
    created_at: datetime


class ScoreDealRequest(BaseModel):
    opportunity_id: str
    stage_name: str
    amount: float
    days_in_current_stage: int = 14
    contact_touchpoint_count: int = 8
    champion_identified: bool = True
