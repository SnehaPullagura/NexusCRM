import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.referrals.models import AttributionModelType, ReferralLedgerEntry
from app.modules.referrals.repository import ReferralRepository
from app.modules.referrals.schemas import (
    AttributionModelSimulationRequest,
    AttributionModelSimulationResult,
    ReferralLedgerEntryResponse,
)

logger = logging.getLogger("NexusCRM.Referrals.Service")

SAMPLE_ENTRIES = [
    {
        "partner": "Deloitte Digital GSI Alliance",
        "opp_id": "opp_fortune500_01",
        "opp_name": "Fortune 50 Financial Services Cloud Migration",
        "deal_amount": 1200000.0,
        "commission_rate": 15.0,
        "payout": 180000.0,
        "model": AttributionModelType.W_SHAPED,
        "settled": True,
    },
    {
        "partner": "Slalom Consulting Strategic Partner",
        "opp_id": "opp_health_02",
        "opp_name": "Healthcare Provider Network Modernization",
        "deal_amount": 450000.0,
        "commission_rate": 12.0,
        "payout": 54000.0,
        "model": AttributionModelType.W_SHAPED,
        "settled": False,
    },
]


class ReferralService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = ReferralRepository(session)

    async def list_ledger_entries(self, org_id: str) -> List[ReferralLedgerEntryResponse]:
        entries = await self.repo.list_entries(org_id)
        if not entries:
            for s in SAMPLE_ENTRIES:
                e = ReferralLedgerEntry(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    partner_name=s["partner"],
                    opportunity_id=s["opp_id"],
                    opportunity_name=s["opp_name"],
                    deal_amount=s["deal_amount"],
                    commission_rate_percentage=s["commission_rate"],
                    payout_amount=s["payout"],
                    attribution_model=s["model"],
                    is_settled=s["settled"],
                )
                await self.repo.save_entry(e)
            entries = await self.repo.list_entries(org_id)

        return [ReferralLedgerEntryResponse.model_validate(e) for e in entries]

    async def simulate_attribution(self, payload: AttributionModelSimulationRequest) -> AttributionModelSimulationResult:
        val = payload.deal_value

        return AttributionModelSimulationResult(
            first_touch_allocation={"Partner Co-Sell Referral": round(val * 1.0, 2)},
            last_touch_allocation={"Partner Architect Validation": round(val * 1.0, 2)},
            linear_allocation={
                "Partner Co-Sell Referral": round(val * 0.25, 2),
                "Inbound Webinar Demo": round(val * 0.25, 2),
                "Executive Solution Workshop": round(val * 0.25, 2),
                "Partner Architect Validation": round(val * 0.25, 2),
            },
            w_shaped_allocation={
                "Partner Co-Sell Referral (First Touch)": round(val * 0.30, 2),
                "Inbound Lead Creation (Lead Gen)": round(val * 0.30, 2),
                "Executive Workshop (Opp Creation)": round(val * 0.30, 2),
                "Middle Nurture Touchpoints": round(val * 0.10, 2),
            },
        )
