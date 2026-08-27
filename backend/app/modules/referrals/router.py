from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.referrals.schemas import (
    AttributionModelSimulationRequest,
    AttributionModelSimulationResult,
    ReferralLedgerEntryResponse,
)
from app.modules.referrals.service import ReferralService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/referrals", tags=["Enterprise Channel Partner Attribution & Commission Ledger"])


def get_referral_service(session: AsyncSession = Depends(get_db_session)) -> ReferralService:
    return ReferralService(session)


@router.get(
    "/ledger",
    response_model=APIResponse[List[ReferralLedgerEntryResponse]],
    summary="List partner referral commission payouts and settlement statuses",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_ledger_entries(
    org_id: str = Depends(get_current_organization_id),
    service: ReferralService = Depends(get_referral_service),
):
    entries = await service.list_ledger_entries(org_id)
    return APIResponse.ok(data=entries)


@router.post(
    "/simulate-attribution",
    response_model=APIResponse[AttributionModelSimulationResult],
    summary="Simulate multi-touch attribution weighting (First-touch vs W-shaped vs Linear)",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def simulate_attribution(
    payload: AttributionModelSimulationRequest,
    service: ReferralService = Depends(get_referral_service),
):
    result = await service.simulate_attribution(payload)
    return APIResponse.ok(data=result)
