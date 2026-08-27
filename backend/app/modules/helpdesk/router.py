from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_current_user_id, get_db_session, require_permission
from app.modules.helpdesk.models import TicketStatus
from app.modules.helpdesk.schemas import (
    HelpdeskMetrics,
    TicketCommentCreate,
    TicketCommentResponse,
    TicketCreate,
    TicketResponse,
    TicketUpdate,
)
from app.modules.helpdesk.service import HelpdeskService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/helpdesk", tags=["Enterprise Service Desk, SLA Management & Customer Support"])


def get_helpdesk_service(session: AsyncSession = Depends(get_db_session)) -> HelpdeskService:
    return HelpdeskService(session)


@router.get(
    "/metrics",
    response_model=APIResponse[HelpdeskMetrics],
    summary="Get service desk SLA compliance and CSAT metrics",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_metrics(
    org_id: str = Depends(get_current_organization_id),
    service: HelpdeskService = Depends(get_helpdesk_service),
):
    metrics = await service.get_metrics(org_id)
    return APIResponse.ok(data=metrics)


@router.get(
    "/tickets",
    response_model=APIResponse[List[TicketResponse]],
    summary="List helpdesk tickets with customer and SLA status",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_tickets(
    customer_id: Optional[str] = Query(default=None),
    status: Optional[TicketStatus] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: HelpdeskService = Depends(get_helpdesk_service),
):
    tickets = await service.list_tickets(org_id, customer_id=customer_id, status=status, limit=limit)
    return APIResponse.ok(data=tickets)


@router.post(
    "/tickets",
    response_model=APIResponse[TicketResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new support ticket with calculated SLA due dates",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def create_ticket(
    payload: TicketCreate,
    org_id: str = Depends(get_current_organization_id),
    service: HelpdeskService = Depends(get_helpdesk_service),
):
    ticket = await service.create_ticket(org_id, payload)
    return APIResponse.created(data=ticket)


@router.get(
    "/tickets/{ticket_id}",
    response_model=APIResponse[TicketResponse],
    summary="Get ticket details and current SLA timer",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_ticket(
    ticket_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: HelpdeskService = Depends(get_helpdesk_service),
):
    ticket = await service.get_ticket(org_id, ticket_id)
    return APIResponse.ok(data=ticket)


@router.put(
    "/tickets/{ticket_id}",
    response_model=APIResponse[TicketResponse],
    summary="Update ticket status, priority, or assigned agent",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def update_ticket(
    ticket_id: str,
    payload: TicketUpdate,
    org_id: str = Depends(get_current_organization_id),
    service: HelpdeskService = Depends(get_helpdesk_service),
):
    ticket = await service.update_ticket(org_id, ticket_id, payload)
    return APIResponse.ok(data=ticket)


@router.post(
    "/tickets/{ticket_id}/comments",
    response_model=APIResponse[TicketCommentResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Post public reply or internal note on support ticket",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def add_comment(
    ticket_id: str,
    payload: TicketCommentCreate,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: HelpdeskService = Depends(get_helpdesk_service),
):
    comment = await service.add_comment(org_id, ticket_id, user_id, payload)
    return APIResponse.created(data=comment)


@router.get(
    "/tickets/{ticket_id}/comments",
    response_model=APIResponse[List[TicketCommentResponse]],
    summary="List all comments and notes on a ticket",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_comments(
    ticket_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: HelpdeskService = Depends(get_helpdesk_service),
):
    comments = await service.list_comments(org_id, ticket_id)
    return APIResponse.ok(data=comments)
