from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.meeting_summarizer.models import MeetingType


class MeetingSummaryCreate(BaseModel):
    meeting_title: str = Field(..., max_length=255)
    attendees: List[str] = Field(default_factory=list)
    meeting_type: MeetingType = MeetingType.EXECUTIVE_DISCOVERY
    transcript_text: str = Field(..., min_length=10)


class MeetingSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    meeting_title: str
    attendees: List[str]
    meeting_type: MeetingType
    executive_summary: str
    key_decisions: List[str]
    action_items: List[Dict[str, Any]]
    customer_sentiment_score: float
    created_at: datetime
