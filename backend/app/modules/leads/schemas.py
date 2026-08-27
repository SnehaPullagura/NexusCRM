from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from app.modules.identity.schemas import UserResponse
from app.modules.leads.models import LeadPriority, LeadSource, LeadStatus


class LeadCreateRequest(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=50)
    company_name: str = Field(min_length=1, max_length=200)
    job_title: Optional[str] = Field(default=None, max_length=100)
    status: LeadStatus = Field(default=LeadStatus.NEW)
    source: LeadSource = Field(default=LeadSource.WEBSITE)
    priority: LeadPriority = Field(default=LeadPriority.MEDIUM)
    estimated_budget: float = Field(default=0.0, ge=0.0)
    industry: Optional[str] = Field(default=None, max_length=100)
    city: Optional[str] = Field(default=None, max_length=100)
    country: str = Field(default="United States", max_length=100)
    notes: Optional[str] = None
    assigned_to_id: Optional[str] = None


class LeadUpdateRequest(BaseModel):
    first_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, max_length=50)
    company_name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    job_title: Optional[str] = Field(default=None, max_length=100)
    status: Optional[LeadStatus] = None
    source: Optional[LeadSource] = None
    priority: Optional[LeadPriority] = None
    score: Optional[int] = Field(default=None, ge=0, le=100)
    estimated_budget: Optional[float] = Field(default=None, ge=0.0)
    industry: Optional[str] = Field(default=None, max_length=100)
    city: Optional[str] = Field(default=None, max_length=100)
    country: Optional[str] = Field(default=None, max_length=100)
    notes: Optional[str] = None
    assigned_to_id: Optional[str] = None


class LeadConvertRequest(BaseModel):
    opportunity_title: Optional[str] = None
    pipeline_id: Optional[str] = None
    opportunity_amount: Optional[float] = None
    expected_close_date: Optional[datetime] = None


class LeadResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    first_name: str
    last_name: str
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    company_name: str
    job_title: Optional[str] = None
    status: LeadStatus
    source: LeadSource
    priority: LeadPriority
    score: int
    estimated_budget: float
    industry: Optional[str] = None
    city: Optional[str] = None
    country: str
    notes: Optional[str] = None
    assigned_to_id: Optional[str] = None
    converted_customer_id: Optional[str] = None
    converted_contact_id: Optional[str] = None
    converted_opportunity_id: Optional[str] = None
    converted_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class LeadDetailResponse(LeadResponse):
    assigned_to: Optional[UserResponse] = None


class LeadConvertResponse(BaseModel):
    lead_id: str
    customer_id: str
    customer_name: str
    contact_id: str
    contact_name: str
    opportunity_id: Optional[str] = None
    opportunity_title: Optional[str] = None


class LeadStatsResponse(BaseModel):
    total_leads: int
    new_leads: int
    qualified_leads: int
    converted_leads: int
    average_score: float
