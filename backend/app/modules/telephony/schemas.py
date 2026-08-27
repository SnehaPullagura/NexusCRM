from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.telephony.models import CallDirection, CallStatus


class CallSessionCreate(BaseModel):
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    direction: CallDirection = CallDirection.OUTBOUND
    phone_number: str = Field(..., max_length=50)
    duration_seconds: int = Field(default=120, ge=0)
    transcription_text: Optional[str] = None
    call_notes: Optional[str] = None
    tags: List[str] = Field(default_factory=list)


class CallSessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    rep_user_id: str
    direction: CallDirection
    status: CallStatus
    phone_number: str
    duration_seconds: int
    recording_url: Optional[str] = None
    transcription_text: Optional[str] = None
    sentiment_score: float
    sentiment_label: str
    call_notes: Optional[str] = None
    tags: List[str]
    started_at: datetime
    ended_at: Optional[datetime] = None


class TelephonyMetrics(BaseModel):
    total_calls_today: int
    total_duration_minutes: int
    average_duration_seconds: int
    positive_sentiment_percentage: float
    answer_rate_percentage: float
