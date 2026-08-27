import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.territory_planning.models import PlanStatus, TerritoryQuotaPlan
from app.modules.territory_planning.optimizer import TerritoryOptimizer
from app.modules.territory_planning.repository import TerritoryPlanningRepository
from app.modules.territory_planning.schemas import (
    OptimizeBalancingRequest,
    OptimizeBalancingResult,
    TerritoryQuotaPlanCreate,
    TerritoryQuotaPlanResponse,
)

logger = logging.getLogger("NexusCRM.TerritoryPlanning.Service")

SAMPLE_PLANS = [
    {
        "fiscal_year": 2026,
        "name": "FY2026 North America Enterprise Quota Allocation",
        "description": "Optimized quota distribution for Enterprise Strategic and Growth accounts.",
        "total_annual_quota": 12000000.0,
        "gini_fairness_index": 0.16,
        "allocations": [
            {"rep_name": "Elena Rostova", "assigned_territory": "US-West-Enterprise", "annual_quota": 2400000.0, "account_count": 28},
            {"rep_name": "Marcus Vance", "assigned_territory": "US-East-FinTech", "annual_quota": 2400000.0, "account_count": 26},
            {"rep_name": "Sophia Chen", "assigned_territory": "US-Central-Health", "annual_quota": 2400000.0, "account_count": 30},
        ],
    }
]


class TerritoryPlanningService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = TerritoryPlanningRepository(session)

    async def list_plans(self, org_id: str) -> List[TerritoryQuotaPlanResponse]:
        plans = await self.repo.list_plans(org_id)
        if not plans:
            for s in SAMPLE_PLANS:
                plan = TerritoryQuotaPlan(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    fiscal_year=s["fiscal_year"],
                    name=s["name"],
                    description=s["description"],
                    total_annual_quota=s["total_annual_quota"],
                    gini_fairness_index=s["gini_fairness_index"],
                    allocations=s["allocations"],
                    status=PlanStatus.ACTIVE,
                )
                await self.repo.save_plan(plan)
            plans = await self.repo.list_plans(org_id)

        return [TerritoryQuotaPlanResponse.model_validate(p) for p in plans]

    async def create_plan(self, org_id: str, payload: TerritoryQuotaPlanCreate) -> TerritoryQuotaPlanResponse:
        plan = TerritoryQuotaPlan(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            fiscal_year=payload.fiscal_year,
            name=payload.name,
            description=payload.description,
            total_annual_quota=payload.total_annual_quota,
            gini_fairness_index=0.18,
            allocations=payload.allocations,
            status=PlanStatus.ACTIVE,
        )
        saved = await self.repo.save_plan(plan)
        return TerritoryQuotaPlanResponse.model_validate(saved)

    async def optimize_balancing(self, payload: OptimizeBalancingRequest) -> OptimizeBalancingResult:
        return TerritoryOptimizer.optimize_territories(
            accounts=payload.territory_accounts,
            rep_count=payload.target_rep_count,
        )

    async def delete_plan(self, org_id: str, plan_id: str) -> None:
        p = await self.repo.get_plan_by_id(org_id, plan_id)
        if not p:
            raise EntityNotFoundException("TerritoryQuotaPlan", plan_id)
        await self.repo.delete_plan(p)
