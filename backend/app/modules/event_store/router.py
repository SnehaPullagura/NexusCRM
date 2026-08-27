from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_current_user_id, get_db_session, require_permission
from app.modules.event_store.models import EventStreamType
from app.modules.event_store.schemas import (
    AppendEventRequest,
    DomainEventRecordResponse,
)
from app.modules.event_store.service import EventStoreService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/event-store", tags=["Enterprise Event Sourcing & CQRS Domain Audit Trail"])


def get_event_service(session: AsyncSession = Depends(get_db_session)) -> EventStoreService:
    return EventStoreService(session)


@router.get(
    "/events",
    response_model=APIResponse[List[DomainEventRecordResponse]],
    summary="List immutable CQRS domain events across aggregate entity streams",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def list_events(
    stream_type: Optional[EventStreamType] = Query(default=None),
    aggregate_id: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: EventStoreService = Depends(get_event_service),
):
    events = await service.list_events(org_id, stream_type=stream_type, aggregate_id=aggregate_id)
    return APIResponse.ok(data=events)


@router.post(
    "/events",
    response_model=APIResponse[DomainEventRecordResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Append new immutable domain event to stream",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def append_event(
    payload: AppendEventRequest,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: EventStoreService = Depends(get_event_service),
):
    event = await service.append_event(org_id, user_id, payload)
    return APIResponse.created(data=event)
