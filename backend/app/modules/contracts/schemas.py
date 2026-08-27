from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.contracts.models import ContractStatus, ContractType, SignatureStatus


class SignerPayload(BaseModel):
    name: str
    email: str
    role: str = "Client Signatory"
    status: SignatureStatus = SignatureStatus.NOT_SENT
    signed_at: Optional[datetime] = None
    ip_address: Optional[str] = None


class ContractCreate(BaseModel):
    customer_id: str
    opportunity_id: Optional[str] = None
    quote_id: Optional[str] = None
    title: str = Field(..., max_length=255)
    contract_type: ContractType = ContractType.MASTER_SERVICES_AGREEMENT
    total_value: float = Field(default=0.0, ge=0)
    annual_recurring_value: float = Field(default=0.0, ge=0)
    currency: str = Field(default="USD", max_length=3)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    auto_renew: bool = True
    renewal_notice_days: int = Field(default=30, ge=1, le=180)
    clauses: List[Dict[str, Any]] = Field(default_factory=list)
    terms_and_conditions: Optional[str] = None
    signers: List[SignerPayload] = Field(default_factory=list)


class ContractUpdate(BaseModel):
    title: Optional[str] = None
    contract_type: Optional[ContractType] = None
    status: Optional[ContractStatus] = None
    total_value: Optional[float] = None
    annual_recurring_value: Optional[float] = None
    currency: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    auto_renew: Optional[bool] = None
    renewal_notice_days: Optional[int] = None
    clauses: Optional[List[Dict[str, Any]]] = None
    terms_and_conditions: Optional[str] = None
    signers: Optional[List[SignerPayload]] = None


class ContractResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    customer_id: str
    opportunity_id: Optional[str] = None
    quote_id: Optional[str] = None
    contract_number: str
    title: str
    contract_type: ContractType
    status: ContractStatus
    total_value: float
    annual_recurring_value: float
    currency: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    auto_renew: bool
    renewal_notice_days: int
    clauses: List[Dict[str, Any]]
    terms_and_conditions: Optional[str] = None
    signers: List[Dict[str, Any]]
    signature_audit_trail: List[Dict[str, Any]]
    executed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class ContractSignRequest(BaseModel):
    signer_email: str
    signature_base64: Optional[str] = None
    ip_address: Optional[str] = "127.0.0.1"


class CurrencyRateItem(BaseModel):
    code: str
    name: str
    symbol: str
    rate_to_usd: float
    is_active: bool
