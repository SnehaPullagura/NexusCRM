import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.erp_sync.models import ErpJournalEntry, ErpSyncStatus
from app.modules.erp_sync.repository import ErpSyncRepository
from app.modules.erp_sync.schemas import (
    ErpJournalEntryResponse,
    TriggerErpSyncRequest,
)

logger = logging.getLogger("NexusCRM.ERPSync.Service")

SAMPLE_JOURNALS = [
    {
        "system": "NetSuite OneWorld ERP",
        "je_num": "JE-2026-0884",
        "inv_id": "inv_enterprise_01",
        "customer": "Global FinTech Tier-1 Corp",
        "amount": 384000.0,
        "currency": "USD",
        "debit": "1200 - Accounts Receivable",
        "credit": "4000 - SaaS Subscription Revenue (ASC 606)",
        "status": ErpSyncStatus.SYNCED,
    },
    {
        "system": "SAP S/4HANA Cloud",
        "je_num": "JE-2026-0885",
        "inv_id": "inv_health_02",
        "customer": "Healthcare Provider Network",
        "amount": 212500.0,
        "currency": "USD",
        "debit": "1200 - Accounts Receivable",
        "credit": "4000 - SaaS Subscription Revenue (ASC 606)",
        "status": ErpSyncStatus.SYNCED,
    },
]


class ErpSyncService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = ErpSyncRepository(session)

    async def list_entries(self, org_id: str) -> List[ErpJournalEntryResponse]:
        entries = await self.repo.list_entries(org_id)
        if not entries:
            for s in SAMPLE_JOURNALS:
                e = ErpJournalEntry(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    erp_system_name=s["system"],
                    journal_entry_number=s["je_num"],
                    invoice_id=s["inv_id"],
                    customer_name=s["customer"],
                    amount=s["amount"],
                    currency=s["currency"],
                    gl_debit_account=s["debit"],
                    gl_credit_account=s["credit"],
                    status=s["status"],
                )
                await self.repo.save_entry(e)
            entries = await self.repo.list_entries(org_id)

        return [ErpJournalEntryResponse.model_validate(e) for e in entries]

    async def trigger_sync(self, org_id: str, payload: TriggerErpSyncRequest) -> ErpJournalEntryResponse:
        entry = ErpJournalEntry(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            erp_system_name="NetSuite OneWorld ERP",
            journal_entry_number=f"JE-2026-{uuid.uuid4().hex[:4].upper()}",
            invoice_id=payload.invoice_id,
            customer_name=payload.customer_name,
            amount=payload.amount,
            currency=payload.currency,
            gl_debit_account="1200 - Accounts Receivable",
            gl_credit_account="4000 - SaaS Subscription Revenue (ASC 606)",
            status=ErpSyncStatus.SYNCED,
        )
        saved = await self.repo.save_entry(entry)
        return ErpJournalEntryResponse.model_validate(saved)
