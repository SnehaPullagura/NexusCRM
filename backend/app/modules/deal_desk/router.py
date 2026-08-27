from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_current_user_id, get_db_session, require_permission
from app.modules.deal_desk.models import ApprovalStatus
from app.modules.deal_desk.schemas import (
    DealDeskDecisionRequest,
    DealDeskRequestCreate,
    DealDeskRequestResponse,
)
from app.modules.deal_desk.service import DealDeskService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/deal-desk", tags=["Enterprise Deal Desk Approvals, Margin Guardrails & Delegations"])


def get_deal_desk_service(session: AsyncSession = Depends(get_db_session)) -> DealDeskService:
    return DealDeskService(session)


@router.get(
    "/requests",
    response_model=APIResponse[List[DealDeskRequestResponse]],
    summary="List deal desk discount and non-standard contract approval requests",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_requests(
    approval_status: Optional[ApprovalStatus] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: DealDeskService = Depends(get_deal_desk_service),
):
    reqs = await service.list_requests(org_id, status=approval_status)
    return APIResponse.ok(data=reqs)


@router.post(
    "/requests",
    response_model=APIResponse[DealDeskRequestResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Submit deal exception request for Deal Desk review",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def create_request(
    payload: DealDeskRequestCreate,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: DealDeskService = Depends(get_deal_desk_service),
):
    req = await service.create_request(org_id, user_id, payload)
    return APIResponse.created(data=req)


@router.post(
    "/requests/{req_id}/decision",
    response_model=APIResponse[DealDeskRequestResponse],
    summary="Approve, reject, or escalate deal desk request",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def decide_request(
    req_id: str,
    payload: DealDeskDecisionRequest,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: DealDeskService = Depends(get_deal_desk_service),
):
    req = await service.decide_request(org_id, user_id, req_id, payload)
    return APIResponse.ok(data=req)
