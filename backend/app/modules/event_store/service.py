import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.event_store.models import DomainEventRecord, EventStreamType
from app.modules.event_store.repository import EventStoreRepository
from app.modules.event_store.schemas import (
    AppendEventRequest,
    DomainEventRecordResponse,
)

logger = logging.getLogger("NexusCRM.EventStore.Service")

SAMPLE_EVENTS = [
    {
        "stream": EventStreamType.OPPORTUNITY,
        "agg_id": "opp_enterprise_01",
        "name": "OPPORTUNITY_STAGE_CHANGED",
        "ver": 1,
        "payload": {"previous_stage": "DISCOVERY", "new_stage": "PROPOSAL_DELIVERED", "amount": 480000.0},
        "actor": "user_ae_01",
    },
    {
        "stream": EventStreamType.QUOTE,
        "agg_id": "quote_ent_01",
        "name": "QUOTE_DISCOUNT_REQUESTED",
        "ver": 2,
        "payload": {"standard_price": 480000.0, "requested_discount_pct": 20.0, "margin_pct": 78.5},
        "actor": "user_ae_01",
    },
    {
        "stream": EventStreamType.CONTRACT,
        "agg_id": "contract_ent_01",
        "name": "CONTRACT_FULLY_EXECUTED",
        "ver": 3,
        "payload": {"signers": ["CEO", "Customer VP"], "audit_hash": "sha256:8f4c2e1b..."},
        "actor": "system_docusign",
    },
]


class EventStoreService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = EventStoreRepository(session)

    async def list_events(
        self,
        org_id: str,
        stream_type: Optional[EventStreamType] = None,
        aggregate_id: Optional[str] = None,
    ) -> List[DomainEventRecordResponse]:
        events = await self.repo.list_events(org_id, stream_type=stream_type, aggregate_id=aggregate_id)
        if not events:
            for s in SAMPLE_EVENTS:
                e = DomainEventRecord(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    stream_type=s["stream"],
                    aggregate_id=s["agg_id"],
                    event_name=s["name"],
                    version=s["ver"],
                    event_payload=s["payload"],
                    actor_user_id=s["actor"],
                )
                await self.repo.save_event(e)
            events = await self.repo.list_events(org_id)

        return [DomainEventRecordResponse.model_validate(e) for e in events]

    async def append_event(self, org_id: str, user_id: str, payload: AppendEventRequest) -> DomainEventRecordResponse:
        existing = await self.repo.list_events(org_id, aggregate_id=payload.aggregate_id)
        next_ver = len(existing) + 1

        record = DomainEventRecord(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            stream_type=payload.stream_type,
            aggregate_id=payload.aggregate_id,
            event_name=payload.event_name,
            version=next_ver,
            event_payload=payload.event_payload,
            actor_user_id=user_id,
        )
        saved = await self.repo.save_event(record)
        return DomainEventRecordResponse.model_validate(saved)
