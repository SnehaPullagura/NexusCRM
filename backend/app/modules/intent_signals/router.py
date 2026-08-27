from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.intent_signals.schemas import (
    BuyerIntentSignalResponse,
    DomainEnrichmentRequest,
    DomainEnrichmentResponse,
)
from app.modules.intent_signals.service import IntentSignalsService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/intent-signals", tags=["Enterprise B2B Buyer Intent, Web Scrape & Firmographic Oracle"])


def get_intent_service(session: AsyncSession = Depends(get_db_session)) -> IntentSignalsService:
    return IntentSignalsService(session)


@router.get(
    "/signals",
    response_model=APIResponse[List[BuyerIntentSignalResponse]],
    summary="List surging B2B buyer intent signals and technographic profiles",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_signals(
    org_id: str = Depends(get_current_organization_id),
    service: IntentSignalsService = Depends(get_intent_service),
):
    signals = await service.list_signals(org_id)
    return APIResponse.ok(data=signals)


@router.post(
    "/enrich-domain",
    response_model=APIResponse[DomainEnrichmentResponse],
    summary="Enrich corporate domain with technographic stack and firmographic metrics",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def enrich_domain(
    payload: DomainEnrichmentRequest,
    service: IntentSignalsService = Depends(get_intent_service),
):
    enrichment = await service.enrich_domain(payload)
    return APIResponse.ok(data=enrichment)
