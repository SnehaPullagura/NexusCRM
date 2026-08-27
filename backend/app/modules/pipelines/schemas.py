from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class StageCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    order_index: int = Field(default=0, ge=0)
    win_probability: int = Field(default=20, ge=0, le=100)
    is_won_stage: bool = Field(default=False)
    is_lost_stage: bool = Field(default=False)
    color: str = Field(default="#6366f1", max_length=20)


class StageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    pipeline_id: str
    name: str
    order_index: int
    win_probability: int
    is_won_stage: bool
    is_lost_stage: bool
    color: str
    created_at: datetime


class PipelineCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=255)
    is_default: bool = Field(default=False)
    stages: Optional[List[StageCreateRequest]] = None


class PipelineResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    description: Optional[str] = None
    is_default: bool
    is_active: bool
    created_at: datetime
    stages: List[StageResponse] = Field(default_factory=list)


class PipelineDetailResponse(PipelineResponse):
    opportunities_count: int = 0
    total_pipeline_value: float = 0.0
    weighted_pipeline_value: float = 0.0
