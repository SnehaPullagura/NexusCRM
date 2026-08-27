from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_db_session,
    require_permission,
)
from app.modules.customer_journey.schemas import (
    CustomerHealthBreakdown,
    CustomerJourneyResponse,
    JourneyEventType,
    JourneyOverviewStats,
)
from app.modules.customer_journey.service import CustomerJourneyService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/journey", tags=["Customer Journey & Intelligence Engine"])


def get_journey_service(session: AsyncSession = Depends(get_db_session)) -> CustomerJourneyService:
    return CustomerJourneyService(session)


@router.get(
    "/customer/{customer_id}",
    response_model=APIResponse[CustomerJourneyResponse],
    status_code=status.HTTP_200_OK,
    summary="Get unified chronological customer journey event stream and health diagnostic score",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def get_customer_journey(
    customer_id: str,
    event_type: Optional[List[JourneyEventType]] = Query(default=None),
    limit: int = Query(default=100, ge=1, le=500),
    org_id: str = Depends(get_current_organization_id),
    service: CustomerJourneyService = Depends(get_journey_service),
):
    journey = await service.get_customer_journey(
        customer_id=customer_id,
        organization_id=org_id,
        event_types=event_type,
        limit=limit,
    )
    return APIResponse.ok(data=journey)


@router.post(
    "/customer/{customer_id}/recalculate-health",
    response_model=APIResponse[CustomerHealthBreakdown],
    status_code=status.HTTP_200_OK,
    summary="Recalculate customer deterministic health score and risk factors",
    dependencies=[Depends(require_permission("customer:write"))],
)
async def recalculate_health(
    customer_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: CustomerJourneyService = Depends(get_journey_service),
):
    health = await service.compute_customer_health(customer_id, org_id)
    return APIResponse.ok(data=health)


@router.get(
    "/overview",
    response_model=APIResponse[JourneyOverviewStats],
    status_code=status.HTTP_200_OK,
    summary="Get tenant-wide health score metrics and account risk breakdown",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def get_overview_stats(
    org_id: str = Depends(get_current_organization_id),
    service: CustomerJourneyService = Depends(get_journey_service),
):
    stats = await service.get_overview_stats(org_id)
    return APIResponse.ok(data=stats)
