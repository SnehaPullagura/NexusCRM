from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_current_user_id, get_db_session, require_permission
from app.modules.telephony.schemas import (
    CallSessionCreate,
    CallSessionResponse,
    TelephonyMetrics,
)
from app.modules.telephony.service import TelephonyService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/telephony", tags=["Enterprise CTI Dialer, Speech Analytics & Voice Intelligence"])


def get_telephony_service(session: AsyncSession = Depends(get_db_session)) -> TelephonyService:
    return TelephonyService(session)


@router.get(
    "/metrics",
    response_model=APIResponse[TelephonyMetrics],
    summary="Get telephony CTI call center activity and sentiment metrics",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_metrics(
    org_id: str = Depends(get_current_organization_id),
    service: TelephonyService = Depends(get_telephony_service),
):
    metrics = await service.get_metrics(org_id)
    return APIResponse.ok(data=metrics)


@router.get(
    "/calls",
    response_model=APIResponse[List[CallSessionResponse]],
    summary="List call recordings and speech diarization logs",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_calls(
    customer_id: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: TelephonyService = Depends(get_telephony_service),
):
    calls = await service.list_calls(org_id, customer_id=customer_id, limit=limit)
    return APIResponse.ok(data=calls)


@router.post(
    "/calls",
    response_model=APIResponse[CallSessionResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Log completed CTI call session and evaluate AI sentiment",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def log_call(
    payload: CallSessionCreate,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: TelephonyService = Depends(get_telephony_service),
):
    call = await service.log_call(org_id, user_id, payload)
    return APIResponse.created(data=call)
