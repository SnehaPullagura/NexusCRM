import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.deal_desk.models import ApprovalStatus, DealDeskRequest
from app.modules.deal_desk.repository import DealDeskRepository
from app.modules.deal_desk.schemas import (
    DealDeskDecisionRequest,
    DealDeskRequestCreate,
    DealDeskRequestResponse,
)

logger = logging.getLogger("NexusCRM.DealDesk.Service")

SAMPLE_REQUESTS = [
    {
        "opportunity_id": "opp_enterprise_01",
        "opportunity_name": "Global FinTech Tier-1 Expansion ($480,000 ARR)",
        "contract_value": 384000.0,
        "standard_list_price": 480000.0,
        "discount_percentage": 20.0,
        "gross_margin_percentage": 78.5,
        "non_standard_terms": ["Net 60 Payment", "Custom SLA Rider 99.99%"],
        "business_justification": "Strategic logo displacement of incumbent legacy CRM. 3-year committed term.",
        "status": ApprovalStatus.PENDING_APPROVAL,
    },
    {
        "opportunity_id": "opp_health_02",
        "opportunity_name": "Healthcare Provider Network Rollout ($250,000 ARR)",
        "contract_value": 212500.0,
        "standard_list_price": 250000.0,
        "discount_percentage": 15.0,
        "gross_margin_percentage": 82.0,
        "non_standard_terms": ["Annual In Advance", "HIPAA BAA Required"],
        "business_justification": "Standard multi-year volume tier discount approved under standard delegation of authority.",
        "status": ApprovalStatus.APPROVED,
    },
]


class DealDeskService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = DealDeskRepository(session)

    async def list_requests(self, org_id: str, status: Optional[ApprovalStatus] = None) -> List[DealDeskRequestResponse]:
        requests = await self.repo.list_requests(org_id, status=status)
        if not requests:
            for s in SAMPLE_REQUESTS:
                req = DealDeskRequest(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    opportunity_id=s["opportunity_id"],
                    opportunity_name=s["opportunity_name"],
                    requested_by_user_id="rep_enterprise_01",
                    contract_value=s["contract_value"],
                    standard_list_price=s["standard_list_price"],
                    discount_percentage=s["discount_percentage"],
                    gross_margin_percentage=s["gross_margin_percentage"],
                    non_standard_terms=s["non_standard_terms"],
                    business_justification=s["business_justification"],
                    status=s["status"],
                )
                await self.repo.save_request(req)
            requests = await self.repo.list_requests(org_id)

        return [DealDeskRequestResponse.model_validate(r) for r in requests]

    async def create_request(self, org_id: str, user_id: str, payload: DealDeskRequestCreate) -> DealDeskRequestResponse:
        req = DealDeskRequest(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            opportunity_id=payload.opportunity_id,
            opportunity_name=payload.opportunity_name,
            requested_by_user_id=user_id,
            contract_value=payload.contract_value,
            standard_list_price=payload.standard_list_price,
            discount_percentage=payload.discount_percentage,
            gross_margin_percentage=payload.gross_margin_percentage,
            non_standard_terms=payload.non_standard_terms,
            business_justification=payload.business_justification,
            status=ApprovalStatus.PENDING_APPROVAL,
        )
        saved = await self.repo.save_request(req)
        return DealDeskRequestResponse.model_validate(saved)

    async def decide_request(self, org_id: str, user_id: str, req_id: str, payload: DealDeskDecisionRequest) -> DealDeskRequestResponse:
        req = await self.repo.get_request_by_id(org_id, req_id)
        if not req:
            raise EntityNotFoundException("DealDeskRequest", req_id)

        req.status = payload.status
        req.approval_notes = payload.approval_notes
        req.approved_by_user_id = user_id
        req.resolved_at = datetime.now(timezone.utc)

        saved = await self.repo.save_request(req)
        return DealDeskRequestResponse.model_validate(saved)
