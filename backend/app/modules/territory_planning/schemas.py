from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.territory_planning.models import PlanStatus


class TerritoryQuotaPlanCreate(BaseModel):
    fiscal_year: int = Field(default=2026, ge=2024, le=2030)
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    total_annual_quota: float = Field(default=10000000.0, ge=0.0)
    allocations: List[Dict[str, Any]] = Field(default_factory=list)


class TerritoryQuotaPlanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    fiscal_year: int
    name: str
    description: Optional[str] = None
    total_annual_quota: float
    gini_fairness_index: float
    allocations: List[Dict[str, Any]]
    status: PlanStatus
    created_at: datetime
    updated_at: datetime


class OptimizeBalancingRequest(BaseModel):
    territory_accounts: List[Dict[str, Any]]
    target_rep_count: int = Field(default=5, ge=1)


class OptimizeBalancingResult(BaseModel):
    original_gini_index: float
    optimized_gini_index: float
    improvement_percentage: float
    recommended_allocations: List[Dict[str, Any]]
