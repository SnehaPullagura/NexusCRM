from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.dlp_engine.models import MaskingStrategy


class DLPRuleCreate(BaseModel):
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    pattern_category: str = "PII"
    regex_pattern: str = Field(..., max_length=500)
    strategy: MaskingStrategy = MaskingStrategy.PARTIAL_MASK
    is_active: bool = True


class DLPRuleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    description: Optional[str] = None
    pattern_category: str
    regex_pattern: str
    strategy: MaskingStrategy
    is_active: bool
    created_at: datetime


class TestRedactionRequest(BaseModel):
    raw_payload: str = Field(..., description="Raw text or JSON payload containing sensitive PII/financial data")


class TestRedactionResponse(BaseModel):
    original_text: str
    redacted_text: str
    detected_patterns_count: int
    matched_rules: List[str]
