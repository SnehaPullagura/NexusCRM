from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.data_retention.schemas import (
    ArchiveJobResult,
    RetentionPolicyCreate,
    RetentionPolicyResponse,
)
from app.modules.data_retention.service import DataRetentionService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/data-retention", tags=["Enterprise Automated Data Retention & Cold Storage Archiving"])


def get_retention_service(session: AsyncSession = Depends(get_db_session)) -> DataRetentionService:
    return DataRetentionService(session)


@router.get(
    "/policies",
    response_model=APIResponse[List[RetentionPolicyResponse]],
    summary="List automated compliance data retention and cold storage rules",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def list_policies(
    org_id: str = Depends(get_current_organization_id),
    service: DataRetentionService = Depends(get_retention_service),
):
    policies = await service.list_policies(org_id)
    return APIResponse.ok(data=policies)


@router.post(
    "/policies",
    response_model=APIResponse[RetentionPolicyResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Configure new compliance retention schedule",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_policy(
    payload: RetentionPolicyCreate,
    org_id: str = Depends(get_current_organization_id),
    service: DataRetentionService = Depends(get_retention_service),
):
    pol = await service.create_policy(org_id, payload)
    return APIResponse.created(data=pol)


@router.post(
    "/policies/{pol_id}/run-archive",
    response_model=APIResponse[ArchiveJobResult],
    summary="Trigger immediate cold storage archival job",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def trigger_archive(
    pol_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: DataRetentionService = Depends(get_retention_service),
):
    result = await service.trigger_archive_job(org_id, pol_id)
    return APIResponse.ok(data=result)
