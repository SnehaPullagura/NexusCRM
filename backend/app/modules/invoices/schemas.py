from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.customers.schemas import CustomerResponse
from app.modules.invoices.models import InvoiceStatus


class InvoiceItemCreateRequest(BaseModel):
    product_id: Optional[str] = None
    description: str = Field(min_length=1, max_length=255)
    quantity: int = Field(default=1, ge=1)
    unit_price: float = Field(ge=0.0)


class InvoiceItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    invoice_id: str
    product_id: Optional[str] = None
    description: str
    quantity: int
    unit_price: float
    total_price: float


class InvoiceCreateRequest(BaseModel):
    customer_id: str
    quote_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    discount_amount: float = Field(default=0.0, ge=0.0)
    tax_amount: float = Field(default=0.0, ge=0.0)
    due_date: Optional[datetime] = None
    notes: Optional[str] = None
    items: List[InvoiceItemCreateRequest] = Field(min_length=1)


class InvoicePaymentRequest(BaseModel):
    amount: float = Field(gt=0.0)
    payment_reference: Optional[str] = Field(default=None, max_length=100)
    payment_date: Optional[datetime] = None
    notes: Optional[str] = None


class InvoiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    invoice_number: str
    customer_id: str
    quote_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    status: InvoiceStatus
    subtotal: float
    discount_amount: float
    tax_amount: float
    total_amount: float
    amount_paid: float
    amount_due: float
    issue_date: datetime
    due_date: Optional[datetime] = None
    paid_at: Optional[datetime] = None
    is_overdue: bool
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    customer: Optional[CustomerResponse] = None
    items: List[InvoiceItemResponse] = Field(default_factory=list)


class InvoiceDetailResponse(InvoiceResponse):
    pass


class InvoiceStatsResponse(BaseModel):
    total_invoices: int
    total_invoiced_amount: float
    total_collected_amount: float
    total_outstanding_amount: float
    overdue_amount: float
    paid_invoices_count: int
    overdue_invoices_count: int
