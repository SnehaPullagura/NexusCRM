from typing import List, Optional, Sequence
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user_id,
    get_db_session,
    require_permission,
)
from app.modules.notifications.schemas import (
    NotificationCreate,
    NotificationResponse,
    NotificationStats,
)
from app.modules.notifications.service import NotificationService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/notifications", tags=["In-App Notification Center"])


def get_notification_service(session: AsyncSession = Depends(get_db_session)) -> NotificationService:
    return NotificationService(session)


@router.get(
    "",
    response_model=APIResponse[List[NotificationResponse]],
    status_code=status.HTTP_200_OK,
    summary="List in-app notifications for authenticated user",
)
async def list_notifications(
    is_read: Optional[bool] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    user_id: str = Depends(get_current_user_id),
    org_id: str = Depends(get_current_organization_id),
    service: NotificationService = Depends(get_notification_service),
):
    notifs = await service.list_notifications(
        user_id=user_id,
        organization_id=org_id,
        is_read=is_read,
        limit=limit,
    )
    return APIResponse.ok(data=[NotificationResponse.model_validate(n) for n in notifs])


@router.get(
    "/stats",
    response_model=APIResponse[NotificationStats],
    status_code=status.HTTP_200_OK,
    summary="Get unread notification count badge and total notifications",
)
async def get_notification_stats(
    user_id: str = Depends(get_current_user_id),
    org_id: str = Depends(get_current_organization_id),
    service: NotificationService = Depends(get_notification_service),
):
    stats = await service.get_stats(user_id=user_id, organization_id=org_id)
    return APIResponse.ok(data=stats)


@router.post(
    "",
    response_model=APIResponse[NotificationResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create in-app notification",
    dependencies=[Depends(require_permission("user:write"))],
)
async def create_notification(
    payload: NotificationCreate,
    org_id: str = Depends(get_current_organization_id),
    service: NotificationService = Depends(get_notification_service),
):
    notif = await service.create_notification(payload=payload, organization_id=org_id)
    return APIResponse.ok(data=NotificationResponse.model_validate(notif))


@router.patch(
    "/{id}/read",
    response_model=APIResponse[NotificationResponse],
    status_code=status.HTTP_200_OK,
    summary="Mark specific notification as read",
)
async def mark_notification_as_read(
    id: str,
    user_id: str = Depends(get_current_user_id),
    org_id: str = Depends(get_current_organization_id),
    service: NotificationService = Depends(get_notification_service),
):
    notif = await service.mark_as_read(notification_id=id, user_id=user_id, organization_id=org_id)
    return APIResponse.ok(data=NotificationResponse.model_validate(notif))


@router.post(
    "/mark-all-read",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Mark all user notifications as read in 1-click",
)
async def mark_all_notifications_as_read(
    user_id: str = Depends(get_current_user_id),
    org_id: str = Depends(get_current_organization_id),
    service: NotificationService = Depends(get_notification_service),
):
    count = await service.mark_all_as_read(user_id=user_id, organization_id=org_id)
    return APIResponse.ok(data={"marked_read_count": count})


@router.post(
    "/generate-sla-alerts",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Trigger automated SLA scanner for overdue tasks and invoices",
)
async def generate_sla_alerts(
    user_id: str = Depends(get_current_user_id),
    org_id: str = Depends(get_current_organization_id),
    service: NotificationService = Depends(get_notification_service),
):
    count = await service.generate_sla_alerts(organization_id=org_id, user_id=user_id)
    return APIResponse.ok(data={"alerts_generated": count})
