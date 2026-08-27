from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class PricebookEntryCreate(BaseModel):
    product_id: str
    unit_price: float = Field(..., ge=0.0)
    list_price: float = Field(..., ge=0.0)
    min_price: Optional[float] = None
    is_active: bool = True


class PricebookEntryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    pricebook_id: str
    product_id: str
    unit_price: float
    list_price: float
    min_price: Optional[float] = None
    is_active: bool
    created_at: datetime


class PricebookCreate(BaseModel):
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    currency: str = Field(default="USD", max_length=3)
    is_standard: bool = False
    is_active: bool = True
    entries: List[PricebookEntryCreate] = Field(default_factory=list)


class PricebookResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    description: Optional[str] = None
    currency: str
    is_standard: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime
