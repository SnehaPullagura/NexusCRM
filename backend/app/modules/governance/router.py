from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.governance.models import ComplianceStandard
from app.modules.governance.schemas import (
    ComplianceScanResponse,
    DataResidencyConfig,
    RetentionPolicyCreate,
    RetentionPolicyResponse,
)
from app.modules.governance.service import GovernanceService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/governance", tags=["Enterprise Data Governance, Compliance & Privacy Masking"])


def get_governance_service(session: AsyncSession = Depends(get_db_session)) -> GovernanceService:
    return GovernanceService(session)


@router.get(
    "/policies",
    response_model=APIResponse[List[RetentionPolicyResponse]],
    summary="List data retention and lifecycle policies",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def list_policies(
    org_id: str = Depends(get_current_organization_id),
    service: GovernanceService = Depends(get_governance_service),
):
    policies = await service.list_policies(org_id)
    return APIResponse.ok(data=policies)


@router.post(
    "/policies",
    response_model=APIResponse[RetentionPolicyResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Define new data retention and lifecycle policy",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_policy(
    payload: RetentionPolicyCreate,
    org_id: str = Depends(get_current_organization_id),
    service: GovernanceService = Depends(get_governance_service),
):
    pol = await service.create_policy(org_id, payload)
    return APIResponse.created(data=pol)


@router.delete(
    "/policies/{policy_id}",
    response_model=APIResponse[dict],
    summary="Delete data retention policy",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_policy(
    policy_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: GovernanceService = Depends(get_governance_service),
):
    await service.delete_policy(org_id, policy_id)
    return APIResponse.ok(data={"deleted": True, "policy_id": policy_id})


@router.post(
    "/scan/{standard}",
    response_model=APIResponse[ComplianceScanResponse],
    summary="Trigger regulatory compliance posture audit scan",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def trigger_compliance_scan(
    standard: ComplianceStandard,
    org_id: str = Depends(get_current_organization_id),
    service: GovernanceService = Depends(get_governance_service),
):
    scan = await service.trigger_compliance_scan(org_id, standard)
    return APIResponse.ok(data=scan)


@router.get(
    "/scans",
    response_model=APIResponse[List[ComplianceScanResponse]],
    summary="List recent compliance and security posture scans",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def list_recent_scans(
    org_id: str = Depends(get_current_organization_id),
    service: GovernanceService = Depends(get_governance_service),
):
    scans = await service.list_recent_scans(org_id)
    return APIResponse.ok(data=scans)


@router.get(
    "/residency",
    response_model=APIResponse[DataResidencyConfig],
    summary="Get multi-region data residency and cryptographic settings",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_residency_config(
    service: GovernanceService = Depends(get_governance_service),
):
    cfg = await service.get_residency_config()
    return APIResponse.ok(data=cfg)
