from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.activities.models import ActivityType
from app.modules.activities.schemas import (
    ActivityCreateRequest,
    ActivityDetailResponse,
    ActivityResponse,
)
from app.modules.activities.service import ActivityService
from app.modules.identity.models import User
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/activities", tags=["Unified Activity Engine"])


def get_activity_service(session: AsyncSession = Depends(get_db_session)) -> ActivityService:
    return ActivityService(session)


@router.post(
    "",
    response_model=APIResponse[ActivityResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Log a customer touchpoint / activity",
    dependencies=[Depends(require_permission("activity:create"))],
)
async def log_activity(
    request_data: ActivityCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: ActivityService = Depends(get_activity_service),
):
    activity = await service.log_activity(request_data, org_id, current_user.id)
    return APIResponse.ok(data=activity)


@router.get(
    "",
    response_model=PaginatedResponse[ActivityResponse],
    status_code=status.HTTP_200_OK,
    summary="List activities with type filters and pagination",
    dependencies=[Depends(require_permission("activity:read"))],
)
async def list_activities(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="performed_at"),
    sort_order: SortOrder = Query(default=SortOrder.DESC),
    activity_type: Optional[ActivityType] = Query(default=None),
    customer_id: Optional[str] = Query(default=None),
    contact_id: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: ActivityService = Depends(get_activity_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_activities(
        params=params,
        organization_id=org_id,
        activity_type=activity_type,
        customer_id=customer_id,
        contact_id=contact_id,
    )


@router.get(
    "/customer/{customer_id}",
    response_model=APIResponse[List[ActivityResponse]],
    status_code=status.HTTP_200_OK,
    summary="Get customer chronological activity timeline",
    dependencies=[Depends(require_permission("activity:read"))],
)
async def get_customer_timeline(
    customer_id: str,
    limit: int = Query(default=50, ge=1, le=100),
    org_id: str = Depends(get_current_organization_id),
    service: ActivityService = Depends(get_activity_service),
):
    timeline = await service.get_customer_timeline(customer_id, org_id, limit)
    return APIResponse.ok(data=timeline)


@router.get(
    "/{id}",
    response_model=APIResponse[ActivityDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get activity details",
    dependencies=[Depends(require_permission("activity:read"))],
)
async def get_activity(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: ActivityService = Depends(get_activity_service),
):
    activity = await service.get_activity(id, org_id)
    return APIResponse.ok(data=activity)
