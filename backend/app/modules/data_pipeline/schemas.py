from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.data_pipeline.models import ImportEntityType, ImportJobStatus


class RowError(BaseModel):
    row_index: int
    field: Optional[str] = None
    message: str


class ImportDryRunRequest(BaseModel):
    entity_type: ImportEntityType
    csv_content: str
    field_mapping: Optional[Dict[str, str]] = None


class ImportDryRunResponse(BaseModel):
    entity_type: ImportEntityType
    total_rows: int
    valid_rows_count: int
    invalid_rows_count: int
    errors: List[RowError]
    preview_data: List[Dict[str, Any]]
    detected_headers: List[str]


class ImportExecuteRequest(BaseModel):
    entity_type: ImportEntityType
    csv_content: str
    filename: str = Field(default="data_import.csv")
    field_mapping: Optional[Dict[str, str]] = None


class ImportJobResponse(BaseModel):
    id: str
    organization_id: str
    entity_type: ImportEntityType
    status: ImportJobStatus
    filename: str
    total_rows: int
    imported_rows: int
    failed_rows: int
    error_log: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WebhookSubscriptionCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=255)
    target_url: str = Field(..., min_length=5, max_length=500)
    events: List[str] = Field(default_factory=lambda: ["customer.created", "lead.converted", "deal.won"])
    secret: Optional[str] = Field(default=None, max_length=255)
    is_active: bool = True


class WebhookSubscriptionResponse(BaseModel):
    id: str
    organization_id: str
    name: str
    target_url: str
    secret: str
    events: List[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WebhookDeliveryResponse(BaseModel):
    id: str
    subscription_id: str
    event_name: str
    payload: Dict[str, Any]
    response_status: Optional[int]
    response_body: Optional[str]
    attempt_count: int
    is_success: bool
    delivered_at: Optional[datetime]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WebhookTestPayloadRequest(BaseModel):
    subscription_id: str
    event_name: str = "customer.created"
    sample_data: Optional[Dict[str, Any]] = None
