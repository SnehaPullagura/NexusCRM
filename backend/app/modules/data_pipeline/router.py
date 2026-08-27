from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user_id,
    get_db_session,
    require_permission,
)
from app.modules.data_pipeline.schemas import (
    ImportDryRunRequest,
    ImportDryRunResponse,
    ImportExecuteRequest,
    ImportJobResponse,
    WebhookDeliveryResponse,
    WebhookSubscriptionCreate,
    WebhookSubscriptionResponse,
    WebhookTestPayloadRequest,
)
from app.modules.data_pipeline.service import DataPipelineService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/data-pipeline", tags=["Data Import / Export & Webhook Pipeline"])


def get_data_pipeline_service(session: AsyncSession = Depends(get_db_session)) -> DataPipelineService:
    return DataPipelineService(session)


@router.post(
    "/import/dry-run",
    response_model=APIResponse[ImportDryRunResponse],
    status_code=status.HTTP_200_OK,
    summary="Preview and validate CSV data import without writing to database",
    dependencies=[Depends(require_permission("customer:create"))],
)
async def dry_run_import(
    payload: ImportDryRunRequest,
    service: DataPipelineService = Depends(get_data_pipeline_service),
):
    res = await service.dry_run_import(
        entity_type=payload.entity_type,
        csv_content=payload.csv_content,
        field_mapping=payload.field_mapping,
    )
    return APIResponse.ok(data=res)


@router.post(
    "/import/execute",
    response_model=APIResponse[ImportJobResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Execute bulk batch CSV data import into database",
    dependencies=[Depends(require_permission("customer:create"))],
)
async def execute_import(
    payload: ImportExecuteRequest,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: DataPipelineService = Depends(get_data_pipeline_service),
):
    job = await service.execute_import(
        entity_type=payload.entity_type,
        csv_content=payload.csv_content,
        filename=payload.filename,
        organization_id=org_id,
        user_id=user_id,
        field_mapping=payload.field_mapping,
    )
    return APIResponse.ok(data=ImportJobResponse.model_validate(job))


@router.get(
    "/import/jobs",
    response_model=APIResponse[List[ImportJobResponse]],
    status_code=status.HTTP_200_OK,
    summary="List audit history of all data ingestion jobs for the current tenant",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_import_jobs(
    org_id: str = Depends(get_current_organization_id),
    service: DataPipelineService = Depends(get_data_pipeline_service),
):
    jobs = await service.list_import_jobs(organization_id=org_id)
    return APIResponse.ok(data=[ImportJobResponse.model_validate(j) for j in jobs])


@router.get(
    "/webhooks",
    response_model=APIResponse[List[WebhookSubscriptionResponse]],
    status_code=status.HTTP_200_OK,
    summary="List all registered outbound webhook subscriptions",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_webhooks(
    org_id: str = Depends(get_current_organization_id),
    service: DataPipelineService = Depends(get_data_pipeline_service),
):
    subs = await service.list_webhooks(organization_id=org_id)
    return APIResponse.ok(data=[WebhookSubscriptionResponse.model_validate(s) for s in subs])


@router.post(
    "/webhooks",
    response_model=APIResponse[WebhookSubscriptionResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Register a new outbound webhook endpoint with HMAC SHA-256 secret",
    dependencies=[Depends(require_permission("organization:update"))],
)
async def create_webhook(
    payload: WebhookSubscriptionCreate,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: DataPipelineService = Depends(get_data_pipeline_service),
):
    sub = await service.create_webhook(
        payload=payload,
        organization_id=org_id,
        user_id=user_id,
    )
    return APIResponse.ok(data=WebhookSubscriptionResponse.model_validate(sub))


@router.delete(
    "/webhooks/{id}",
    response_model=APIResponse[Dict[str, Any]],
    status_code=status.HTTP_200_OK,
    summary="Delete a webhook subscription endpoint",
    dependencies=[Depends(require_permission("organization:update"))],
)
async def delete_webhook(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: DataPipelineService = Depends(get_data_pipeline_service),
):
    success = await service.delete_webhook(subscription_id=id, organization_id=org_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Webhook subscription not found")
    return APIResponse.ok(data={"deleted": True, "id": id})


@router.post(
    "/webhooks/test",
    response_model=APIResponse[List[WebhookDeliveryResponse]],
    status_code=status.HTTP_200_OK,
    summary="Dispatch simulated test webhook payload to verify HMAC signatures and endpoint connectivity",
    dependencies=[Depends(require_permission("organization:update"))],
)
async def test_webhook_dispatch(
    payload: WebhookTestPayloadRequest,
    org_id: str = Depends(get_current_organization_id),
    service: DataPipelineService = Depends(get_data_pipeline_service),
):
    sample = payload.sample_data or {"message": "Test webhook delivery from NexusCRM", "entity_id": "test-123"}
    deliveries = await service.dispatch_webhook(
        event_name=payload.event_name,
        payload=sample,
        organization_id=org_id,
    )
    return APIResponse.ok(data=[WebhookDeliveryResponse.model_validate(d) for d in deliveries])
