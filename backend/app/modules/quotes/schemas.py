from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.customers.schemas import CustomerResponse
from app.modules.quotes.models import QuoteStatus


class QuoteItemCreateRequest(BaseModel):
    product_id: Optional[str] = None
    description: str = Field(min_length=1, max_length=255)
    quantity: int = Field(default=1, ge=1)
    unit_price: float = Field(ge=0.0)
    discount_percentage: float = Field(default=0.0, ge=0.0, le=100.0)


class QuoteItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    quote_id: str
    product_id: Optional[str] = None
    description: str
    quantity: int
    unit_price: float
    discount_percentage: float
    total_price: float


class QuoteCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    customer_id: str
    opportunity_id: Optional[str] = None
    discount_percentage: float = Field(default=0.0, ge=0.0, le=100.0)
    tax_percentage: float = Field(default=0.0, ge=0.0, le=100.0)
    valid_until: Optional[datetime] = None
    terms_and_conditions: Optional[str] = None
    notes: Optional[str] = None
    items: List[QuoteItemCreateRequest] = Field(min_length=1)


class QuoteUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=255)
    discount_percentage: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    tax_percentage: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    valid_until: Optional[datetime] = None
    terms_and_conditions: Optional[str] = None
    notes: Optional[str] = None
    items: Optional[List[QuoteItemCreateRequest]] = None


class QuoteStatusUpdateRequest(BaseModel):
    status: QuoteStatus


class QuoteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    quote_number: str
    title: str
    customer_id: str
    opportunity_id: Optional[str] = None
    status: QuoteStatus
    subtotal: float
    discount_percentage: float
    discount_amount: float
    tax_percentage: float
    tax_amount: float
    total_amount: float
    valid_until: Optional[datetime] = None
    terms_and_conditions: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    customer: Optional[CustomerResponse] = None
    items: List[QuoteItemResponse] = Field(default_factory=list)


class QuoteDetailResponse(QuoteResponse):
    pass


class QuoteStatsResponse(BaseModel):
    total_quotes: int
    draft_quotes: int
    sent_quotes: int
    accepted_quotes: int
    accepted_revenue: float
