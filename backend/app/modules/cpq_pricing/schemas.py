from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.cpq_pricing.models import CommissionModelType, PricingRuleType


class PricingRuleCreate(BaseModel):
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    rule_type: PricingRuleType = PricingRuleType.VOLUME_TIERED
    priority: int = Field(default=10, ge=1, le=100)
    target_product_ids: List[str] = Field(default_factory=list)
    min_quantity: int = Field(default=1, ge=1)
    max_quantity: Optional[int] = None
    discount_percentage: float = Field(default=0.0, ge=0.0, le=100.0)
    discount_amount: float = Field(default=0.0, ge=0.0)
    conditions: Dict[str, Any] = Field(default_factory=dict)
    valid_from: Optional[datetime] = None
    valid_until: Optional[datetime] = None
    is_active: bool = True


class PricingRuleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    description: Optional[str] = None
    rule_type: PricingRuleType
    is_active: bool
    priority: int
    target_product_ids: List[str]
    min_quantity: int
    max_quantity: Optional[int] = None
    discount_percentage: float
    discount_amount: float
    conditions: Dict[str, Any]
    valid_from: Optional[datetime] = None
    valid_until: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class CommissionPlanCreate(BaseModel):
    rep_user_id: str
    name: str = Field(..., max_length=255)
    plan_type: CommissionModelType = CommissionModelType.TIERED_ACCELERATOR
    base_rate_percentage: float = Field(default=10.0, ge=0.0, le=100.0)
    accelerator_threshold_percentage: float = Field(default=100.0, ge=0.0)
    accelerator_rate_percentage: float = Field(default=15.0, ge=0.0, le=100.0)
    annual_quota: float = Field(default=1000000.0, ge=0.0)
    spiff_bonus_amount: float = Field(default=0.0, ge=0.0)
    is_active: bool = True


class CommissionPlanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    rep_user_id: str
    name: str
    plan_type: CommissionModelType
    base_rate_percentage: float
    accelerator_threshold_percentage: float
    accelerator_rate_percentage: float
    annual_quota: float
    spiff_bonus_amount: float
    is_active: bool
    created_at: datetime
    updated_at: datetime


class CalculateQuotePricingRequest(BaseModel):
    items: List[Dict[str, Any]]
    customer_tier: Optional[str] = "STANDARD"
    contract_years: int = Field(default=1, ge=1, le=5)
    is_prepaid: bool = False


class CalculatedPricingResult(BaseModel):
    subtotal: float
    total_discount_amount: float
    applied_rules: List[Dict[str, Any]]
    net_total: float
    effective_discount_percentage: float
    annual_recurring_total: float


class CalculateCommissionRequest(BaseModel):
    rep_user_id: str
    closed_deal_amount: float
    current_attainment_arr: float


class CommissionCalculationResult(BaseModel):
    deal_amount: float
    current_attainment: float
    new_attainment: float
    quota: float
    attainment_percentage: float
    base_commission: float
    accelerated_commission: float
    spiff_bonus: float
    total_payout: float
    effective_rate_percentage: float
