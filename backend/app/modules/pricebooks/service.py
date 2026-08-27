import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.pricebooks.models import Pricebook, PricebookEntry
from app.modules.pricebooks.repository import PricebookRepository
from app.modules.pricebooks.schemas import (
    PricebookCreate,
    PricebookEntryCreate,
    PricebookEntryResponse,
    PricebookResponse,
)

logger = logging.getLogger("NexusCRM.Pricebooks.Service")

SAMPLE_PRICEBOOKS = [
    {
        "name": "Standard Global USD Enterprise Pricebook",
        "currency": "USD",
        "description": "Baseline North America and Global commercial pricing schedule",
        "is_standard": True,
    },
    {
        "name": "EMEA Regional Euro Pricebook",
        "currency": "EUR",
        "description": "European Union localized euro commercial catalog with VAT provisions",
        "is_standard": False,
    },
    {
        "name": "APAC Regional Yen Pricebook",
        "currency": "JPY",
        "description": "Asia-Pacific localized yen commercial pricing catalog",
        "is_standard": False,
    },
]


class PricebookService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = PricebookRepository(session)

    async def list_pricebooks(self, org_id: str) -> List[PricebookResponse]:
        pbs = await self.repo.list_pricebooks(org_id)
        if not pbs:
            for s in SAMPLE_PRICEBOOKS:
                pb = Pricebook(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    name=s["name"],
                    currency=s["currency"],
                    description=s["description"],
                    is_standard=s["is_standard"],
                    is_active=True,
                )
                await self.repo.save_pricebook(pb)
            pbs = await self.repo.list_pricebooks(org_id)

        return [PricebookResponse.model_validate(p) for p in pbs]

    async def create_pricebook(self, org_id: str, payload: PricebookCreate) -> PricebookResponse:
        pb = Pricebook(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            name=payload.name,
            currency=payload.currency.upper(),
            description=payload.description,
            is_standard=payload.is_standard,
            is_active=payload.is_active,
        )
        saved = await self.repo.save_pricebook(pb)
        return PricebookResponse.model_validate(saved)

    async def get_pricebook(self, org_id: str, pb_id: str) -> PricebookResponse:
        pb = await self.repo.get_pricebook_by_id(org_id, pb_id)
        if not pb:
            raise EntityNotFoundException("Pricebook", pb_id)
        return PricebookResponse.model_validate(pb)

    async def delete_pricebook(self, org_id: str, pb_id: str) -> None:
        pb = await self.repo.get_pricebook_by_id(org_id, pb_id)
        if not pb:
            raise EntityNotFoundException("Pricebook", pb_id)
        await self.repo.delete_pricebook(pb)

    async def list_entries(self, org_id: str, pb_id: str) -> List[PricebookEntryResponse]:
        pb = await self.repo.get_pricebook_by_id(org_id, pb_id)
        if not pb:
            raise EntityNotFoundException("Pricebook", pb_id)
        entries = await self.repo.list_entries(pb_id)
        return [PricebookEntryResponse.model_validate(e) for e in entries]

    async def add_entry(self, org_id: str, pb_id: str, payload: PricebookEntryCreate) -> PricebookEntryResponse:
        pb = await self.repo.get_pricebook_by_id(org_id, pb_id)
        if not pb:
            raise EntityNotFoundException("Pricebook", pb_id)

        entry = PricebookEntry(
            id=str(uuid.uuid4()),
            pricebook_id=pb_id,
            product_id=payload.product_id,
            unit_price=payload.unit_price,
            list_price=payload.list_price,
            min_price=payload.min_price,
            is_active=payload.is_active,
        )
        saved = await self.repo.save_entry(entry)
        return PricebookEntryResponse.model_validate(saved)
