from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.customers.schemas import CustomerResponse
from app.modules.identity.schemas import UserResponse
from app.modules.opportunities.models import OpportunityStatus
from app.modules.pipelines.schemas import StageResponse


class OpportunityCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    customer_id: str
    pipeline_id: str
    stage_id: str
    primary_contact_id: Optional[str] = None
    assigned_to_id: Optional[str] = None
    amount: float = Field(default=0.0, ge=0.0)
    win_probability: Optional[int] = Field(default=None, ge=0, le=100)
    expected_close_date: Optional[datetime] = None
    notes: Optional[str] = None


class OpportunityUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=255)
    primary_contact_id: Optional[str] = None
    assigned_to_id: Optional[str] = None
    amount: Optional[float] = Field(default=None, ge=0.0)
    win_probability: Optional[int] = Field(default=None, ge=0, le=100)
    expected_close_date: Optional[datetime] = None
    actual_close_date: Optional[datetime] = None
    status: Optional[OpportunityStatus] = None
    win_loss_reason: Optional[str] = Field(default=None, max_length=255)
    notes: Optional[str] = None


class OpportunityTransitionRequest(BaseModel):
    stage_id: str
    win_loss_reason: Optional[str] = None


class OpportunityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    title: str
    customer_id: str
    pipeline_id: str
    stage_id: str
    primary_contact_id: Optional[str] = None
    assigned_to_id: Optional[str] = None
    amount: float
    win_probability: int
    weighted_amount: float
    expected_close_date: Optional[datetime] = None
    actual_close_date: Optional[datetime] = None
    status: OpportunityStatus
    win_loss_reason: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    customer: Optional[CustomerResponse] = None
    stage: Optional[StageResponse] = None
    assigned_to: Optional[UserResponse] = None


class OpportunityDetailResponse(OpportunityResponse):
    pass


class KanbanColumnResponse(BaseModel):
    stage: StageResponse
    opportunities: List[OpportunityResponse]
    total_amount: float
    weighted_amount: float
    count: int


class OpportunityKanbanResponse(BaseModel):
    pipeline_id: str
    pipeline_name: str
    columns: List[KanbanColumnResponse]
    total_pipeline_value: float
    total_weighted_value: float
    total_deals_count: int


class PipelineMetricsResponse(BaseModel):
    total_pipeline_value: float
    weighted_forecast_value: float
    total_open_deals: int
    won_deals_count: int
    won_revenue: float
    win_rate_percentage: float
