from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from app.modules.customers.models import CustomerStatus, CustomerTier


class CustomerCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    industry: Optional[str] = Field(default=None, max_length=100)
    tier: CustomerTier = Field(default=CustomerTier.TIER_2)
    status: CustomerStatus = Field(default=CustomerStatus.PROSPECT)
    website: Optional[str] = Field(default=None, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=50)
    email: Optional[EmailStr] = None
    annual_revenue: float = Field(default=0.0, ge=0.0)
    employee_count: int = Field(default=1, ge=1)
    address: Optional[str] = Field(default=None, max_length=255)
    city: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    country: str = Field(default="United States", max_length=100)
    postal_code: Optional[str] = Field(default=None, max_length=20)
    tags: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = None


class CustomerUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    industry: Optional[str] = Field(default=None, max_length=100)
    tier: Optional[CustomerTier] = None
    status: Optional[CustomerStatus] = None
    website: Optional[str] = Field(default=None, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=50)
    email: Optional[EmailStr] = None
    annual_revenue: Optional[float] = Field(default=None, ge=0.0)
    employee_count: Optional[int] = Field(default=None, ge=1)
    address: Optional[str] = Field(default=None, max_length=255)
    city: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    country: Optional[str] = Field(default=None, max_length=100)
    postal_code: Optional[str] = Field(default=None, max_length=20)
    health_score: Optional[int] = Field(default=None, ge=0, le=100)
    churn_risk_score: Optional[int] = Field(default=None, ge=0, le=100)
    tags: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = None


class CustomerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    industry: Optional[str] = None
    tier: CustomerTier
    status: CustomerStatus
    website: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    annual_revenue: float
    employee_count: int
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: str
    postal_code: Optional[str] = None
    health_score: int
    churn_risk_score: int
    tags: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class CustomerDetailResponse(CustomerResponse):
    contacts_count: int = 0
    activities_count: int = 0
    total_pipeline_value: float = 0.0


class CustomerStatsResponse(BaseModel):
    total_customers: int
    active_customers: int
    churn_risk_customers: int
    total_annual_revenue: float
    average_health_score: float
