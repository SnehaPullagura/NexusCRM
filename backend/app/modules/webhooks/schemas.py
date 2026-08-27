from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.webhooks.models import DeliveryStatus, WebhookStatus


class WebhookSubscriptionCreate(BaseModel):
    target_url: str = Field(..., max_length=500)
    description: Optional[str] = None
    event_topics: List[str] = Field(default_factory=lambda: ["opportunity.won", "lead.created"])
    retry_limit: int = Field(default=5, ge=1, le=10)
    custom_headers: Dict[str, str] = Field(default_factory=dict)


class WebhookSubscriptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    target_url: str
    description: Optional[str] = None
    event_topics: List[str]
    secret_token: str
    status: WebhookStatus
    retry_limit: int
    custom_headers: Dict[str, str]
    created_at: datetime
    updated_at: datetime


class WebhookDeliveryLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    subscription_id: str
    organization_id: str
    event_topic: str
    payload: Dict[str, Any]
    http_status_code: Optional[int] = None
    response_body: Optional[str] = None
    status: DeliveryStatus
    attempt_count: int
    execution_time_ms: int
    delivered_at: datetime


class TestWebhookDispatch(BaseModel):
    subscription_id: str
    event_topic: str = "test.ping"
    sample_payload: Dict[str, Any] = Field(default_factory=dict)
