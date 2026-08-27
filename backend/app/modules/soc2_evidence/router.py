from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.soc2_evidence.schemas import (
    SOC2AuditSummary,
    SOC2ControlEvidenceResponse,
)
from app.modules.soc2_evidence.service import SOC2EvidenceService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/soc2-evidence", tags=["Enterprise SOC 2 Type II Continuous Evidence Collector"])


def get_soc2_service(session: AsyncSession = Depends(get_db_session)) -> SOC2EvidenceService:
    return SOC2EvidenceService(session)


@router.get(
    "/summary",
    response_model=APIResponse[SOC2AuditSummary],
    summary="Get SOC 2 Type II trust criteria continuous compliance score",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_summary(
    org_id: str = Depends(get_current_organization_id),
    service: SOC2EvidenceService = Depends(get_soc2_service),
):
    summary = await service.get_summary(org_id)
    return APIResponse.ok(data=summary)


@router.get(
    "/controls",
    response_model=APIResponse[List[SOC2ControlEvidenceResponse]],
    summary="List SOC 2 controls, evidence payloads, and compliance statuses",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_controls(
    org_id: str = Depends(get_current_organization_id),
    service: SOC2EvidenceService = Depends(get_soc2_service),
):
    controls = await service.list_controls(org_id)
    return APIResponse.ok(data=controls)
