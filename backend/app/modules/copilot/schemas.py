import enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CopilotRole(str, enum.Enum):
    USER = "USER"
    ASSISTANT = "ASSISTANT"
    SYSTEM = "SYSTEM"


class CopilotMessage(BaseModel):
    id: str
    role: CopilotRole
    content: str
    timestamp: str
    suggested_actions: Optional[List[str]] = None
    referenced_entities: Optional[List[Dict[str, str]]] = None

    model_config = ConfigDict(from_attributes=True)


class CopilotChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    conversation_history: Optional[List[Dict[str, str]]] = None


class CopilotChatResponse(BaseModel):
    response: str
    referenced_entities: List[Dict[str, str]] = []
    suggested_actions: List[str] = []
    intent: str


class SummarizeNoteRequest(BaseModel):
    raw_notes: str = Field(..., min_length=5)
    customer_id: Optional[str] = None
    deal_id: Optional[str] = None


class SummarizedNoteResponse(BaseModel):
    executive_summary: str
    key_decisions: List[str]
    action_items: List[Dict[str, str]]
    sentiment: str
    suggested_follow_up_email: str


class SmartComposeRequest(BaseModel):
    topic: str = Field(..., description="POST_DEMO | RENEWAL_OFFER | COLD_OUTREACH | OBJECTION_HANDLING")
    recipient_name: str
    company_name: str
    context_notes: Optional[str] = None


class SmartComposeResponse(BaseModel):
    subject: str
    body: str
