from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.products.models import BillingType


class ProductCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    sku: str = Field(min_length=2, max_length=100)
    description: Optional[str] = None
    unit_price: float = Field(ge=0.0)
    billing_type: BillingType = Field(default=BillingType.RECURRING_ANNUAL)
    currency: str = Field(default="USD", max_length=10)
    category: str = Field(default="Software", max_length=100)


class ProductUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    sku: Optional[str] = Field(default=None, min_length=2, max_length=100)
    description: Optional[str] = None
    unit_price: Optional[float] = Field(default=None, ge=0.0)
    billing_type: Optional[BillingType] = None
    currency: Optional[str] = Field(default=None, max_length=10)
    category: Optional[str] = Field(default=None, max_length=100)
    is_active: Optional[bool] = None


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    sku: str
    description: Optional[str] = None
    unit_price: float
    billing_type: BillingType
    currency: str
    category: str
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ProductDetailResponse(ProductResponse):
    pass
