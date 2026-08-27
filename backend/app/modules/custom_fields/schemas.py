from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.custom_fields.models import CustomFieldType


class CustomFieldDefinitionCreate(BaseModel):
    entity_type: str = Field(..., description="CUSTOMER | OPPORTUNITY | LEAD | CONTACT | QUOTE | INVOICE")
    field_key: str = Field(..., min_length=2, max_length=100, pattern="^[a-z0-9_]+$")
    label: str = Field(..., min_length=2, max_length=255)
    field_type: CustomFieldType
    description: Optional[str] = None
    placeholder: Optional[str] = None
    is_required: bool = False
    default_value: Optional[str] = None
    options: Optional[List[str]] = None
    validation_regex: Optional[str] = None
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    sort_order: int = 0


class CustomFieldDefinitionUpdate(BaseModel):
    label: Optional[str] = None
    description: Optional[str] = None
    placeholder: Optional[str] = None
    is_required: Optional[bool] = None
    default_value: Optional[str] = None
    options: Optional[List[str]] = None
    validation_regex: Optional[str] = None
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class CustomFieldDefinitionResponse(BaseModel):
    id: str
    organization_id: str
    entity_type: str
    field_key: str
    label: str
    field_type: CustomFieldType
    description: Optional[str] = None
    placeholder: Optional[str] = None
    is_required: bool
    default_value: Optional[str] = None
    options: Optional[List[str]] = None
    validation_regex: Optional[str] = None
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    sort_order: int
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SaveCustomFieldsRequest(BaseModel):
    values: Dict[str, Any] = Field(..., description="Key-value mapping of field_key to attribute value")


class EntityCustomFieldsResponse(BaseModel):
    entity_type: str
    entity_id: str
    definitions: List[CustomFieldDefinitionResponse]
    values: Dict[str, Any]
