from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.erp_sync.models import ErpSyncStatus


class ErpJournalEntryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    erp_system_name: str
    journal_entry_number: str
    invoice_id: str
    customer_name: str
    amount: float
    currency: str
    gl_debit_account: str
    gl_credit_account: str
    status: ErpSyncStatus
    synced_at: datetime


class TriggerErpSyncRequest(BaseModel):
    invoice_id: str
    customer_name: str
    amount: float = Field(..., ge=0.0)
    currency: str = "USD"
