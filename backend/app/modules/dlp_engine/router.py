from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.dlp_engine.schemas import (
    DLPRuleCreate,
    DLPRuleResponse,
    TestRedactionRequest,
    TestRedactionResponse,
)
from app.modules.dlp_engine.service import DLPEngineService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/dlp-engine", tags=["Enterprise Data Loss Prevention (DLP) & Anonymization Engine"])


def get_dlp_service(session: AsyncSession = Depends(get_db_session)) -> DLPEngineService:
    return DLPEngineService(session)


@router.get(
    "/rules",
    response_model=APIResponse[List[DLPRuleResponse]],
    summary="List active data loss prevention and PII masking rules",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def list_rules(
    org_id: str = Depends(get_current_organization_id),
    service: DLPEngineService = Depends(get_dlp_service),
):
    rules = await service.list_rules(org_id)
    return APIResponse.ok(data=rules)


@router.post(
    "/rules",
    response_model=APIResponse[DLPRuleResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create custom DLP regex redaction rule",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_rule(
    payload: DLPRuleCreate,
    org_id: str = Depends(get_current_organization_id),
    service: DLPEngineService = Depends(get_dlp_service),
):
    rule = await service.create_rule(org_id, payload)
    return APIResponse.created(data=rule)


@router.post(
    "/test-redaction",
    response_model=APIResponse[TestRedactionResponse],
    summary="Execute real-time text redaction and masking test sandbox",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def test_redaction(
    payload: TestRedactionRequest,
    service: DLPEngineService = Depends(get_dlp_service),
):
    res = await service.test_redaction(payload)
    return APIResponse.ok(data=res)


@router.delete(
    "/rules/{rule_id}",
    response_model=APIResponse[dict],
    summary="Delete DLP rule",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_rule(
    rule_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: DLPEngineService = Depends(get_dlp_service),
):
    await service.delete_rule(org_id, rule_id)
    return APIResponse.ok(data={"deleted": True, "rule_id": rule_id})
