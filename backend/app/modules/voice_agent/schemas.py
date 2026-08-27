from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.voice_agent.models import ObjectionType


class LiveCallCueResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    call_id: str
    transcript_snippet: str
    objection_type: ObjectionType
    suggested_rebuttal: str
    confidence_score: float
    detected_at: datetime


class AnalyzeSnippetRequest(BaseModel):
    call_id: str
    transcript_snippet: str = Field(..., min_length=3)


class RepSpeechMetrics(BaseModel):
    wpm_speed: int = 142
    talk_listen_ratio_rep: float = 46.5
    talk_listen_ratio_prospect: float = 53.5
    filler_words_count: int = 2
    sentiment_index: float = 0.88
