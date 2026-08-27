from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.activities.models import ActivityType
from app.modules.identity.schemas import UserResponse


class ActivityCreateRequest(BaseModel):
    activity_type: ActivityType
    title: str = Field(min_length=2, max_length=255)
    description: Optional[str] = None
    duration_minutes: Optional[int] = Field(default=0, ge=0)
    performed_at: Optional[datetime] = None
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    metadata_json: Optional[str] = None


class ActivityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    activity_type: ActivityType
    title: str
    description: Optional[str] = None
    duration_minutes: Optional[int] = 0
    performed_at: datetime
    performed_by_id: str
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    metadata_json: Optional[str] = None
    created_at: datetime
    performed_by: Optional[UserResponse] = None


class ActivityDetailResponse(ActivityResponse):
    customer_name: Optional[str] = None
    contact_name: Optional[str] = None
