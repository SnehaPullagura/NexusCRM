from typing import List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.webhooks.schemas import (
    TestWebhookDispatch,
    WebhookDeliveryLogResponse,
    WebhookSubscriptionCreate,
    WebhookSubscriptionResponse,
)
from app.modules.webhooks.service import WebhookService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/webhooks", tags=["Enterprise Outbound Webhook Subscriptions & Event Dispatcher"])


def get_webhook_service(session: AsyncSession = Depends(get_db_session)) -> WebhookService:
    return WebhookService(session)


@router.get(
    "/subscriptions",
    response_model=APIResponse[List[WebhookSubscriptionResponse]],
    summary="List registered outbound webhook endpoints",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_subscriptions(
    org_id: str = Depends(get_current_organization_id),
    service: WebhookService = Depends(get_webhook_service),
):
    subs = await service.list_subscriptions(org_id)
    return APIResponse.ok(data=subs)


@router.post(
    "/subscriptions",
    response_model=APIResponse[WebhookSubscriptionResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Register new outbound webhook subscription",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_subscription(
    payload: WebhookSubscriptionCreate,
    org_id: str = Depends(get_current_organization_id),
    service: WebhookService = Depends(get_webhook_service),
):
    sub = await service.create_subscription(org_id, payload)
    return APIResponse.created(data=sub)


@router.delete(
    "/subscriptions/{sub_id}",
    response_model=APIResponse[dict],
    summary="Delete webhook subscription",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_subscription(
    sub_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: WebhookService = Depends(get_webhook_service),
):
    await service.delete_subscription(org_id, sub_id)
    return APIResponse.ok(data={"deleted": True, "subscription_id": sub_id})


@router.post(
    "/test-dispatch",
    response_model=APIResponse[WebhookDeliveryLogResponse],
    summary="Simulate and test dispatching signed webhook payload",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def test_dispatch(
    payload: TestWebhookDispatch,
    org_id: str = Depends(get_current_organization_id),
    service: WebhookService = Depends(get_webhook_service),
):
    log = await service.dispatch_test_event(org_id, payload)
    return APIResponse.ok(data=log)


@router.get(
    "/deliveries",
    response_model=APIResponse[List[WebhookDeliveryLogResponse]],
    summary="List recent webhook delivery attempt logs",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_deliveries(
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: WebhookService = Depends(get_webhook_service),
):
    logs = await service.list_deliveries(org_id, limit=limit)
    return APIResponse.ok(data=logs)
