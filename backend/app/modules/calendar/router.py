from datetime import datetime, timedelta, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user_id,
    get_db_session,
    require_permission,
)
from app.modules.activities.schemas import ActivityResponse
from app.modules.calendar.schemas import CalendarEvent, ScheduleMeetingPayload
from app.modules.calendar.service import CalendarService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/calendar", tags=["Calendar & Scheduling"])


def get_calendar_service(session: AsyncSession = Depends(get_db_session)) -> CalendarService:
    return CalendarService(session)


@router.get(
    "/events",
    response_model=APIResponse[List[CalendarEvent]],
    status_code=status.HTTP_200_OK,
    summary="Get aggregated calendar events within date window",
    dependencies=[Depends(require_permission("activity:read"))],
)
async def get_calendar_events(
    start_date: Optional[datetime] = Query(default=None),
    end_date: Optional[datetime] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: CalendarService = Depends(get_calendar_service),
):
    now = datetime.now(timezone.utc)
    s_date = start_date or (now - timedelta(days=30))
    e_date = end_date or (now + timedelta(days=60))

    events = await service.get_calendar_events(
        organization_id=org_id,
        start_date=s_date,
        end_date=e_date,
    )
    return APIResponse.ok(data=events)


@router.post(
    "/schedule",
    response_model=APIResponse[ActivityResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Directly schedule a meeting or call event with in-app notification",
    dependencies=[Depends(require_permission("activity:write"))],
)
async def schedule_meeting(
    payload: ScheduleMeetingPayload,
    user_id: str = Depends(get_current_user_id),
    org_id: str = Depends(get_current_organization_id),
    service: CalendarService = Depends(get_calendar_service),
):
    activity = await service.schedule_meeting(
        payload=payload,
        organization_id=org_id,
        user_id=user_id,
    )
    return APIResponse.ok(data=ActivityResponse.model_validate(activity))
