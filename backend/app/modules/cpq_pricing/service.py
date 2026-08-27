import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.cpq_pricing.commissions import CommissionCalculator
from app.modules.cpq_pricing.models import (
    CommissionModelType,
    PricingRule,
    PricingRuleType,
    SalesCommissionPlan,
)
from app.modules.cpq_pricing.repository import CPQPricingRepository
from app.modules.cpq_pricing.rules_engine import CPQPricingEngine
from app.modules.cpq_pricing.schemas import (
    CalculateCommissionRequest,
    CalculatedPricingResult,
    CalculateQuotePricingRequest,
    CommissionCalculationResult,
    CommissionPlanCreate,
    CommissionPlanResponse,
    PricingRuleCreate,
    PricingRuleResponse,
)

logger = logging.getLogger("NexusCRM.CPQ.Service")

SAMPLE_PRICING_RULES: List[Dict[str, Any]] = [
    {
        "name": "Enterprise Volume Seat Discount (50+ Seats)",
        "description": "Applies 15% discount for orders containing 50 or more software subscription seats.",
        "rule_type": PricingRuleType.VOLUME_TIERED,
        "priority": 5,
        "min_quantity": 50,
        "discount_percentage": 15.0,
    },
    {
        "name": "Mid-Market Growth Bundle Discount (20-49 Seats)",
        "description": "Applies 10% volume discount for orders between 20 and 49 user seats.",
        "rule_type": PricingRuleType.VOLUME_TIERED,
        "priority": 10,
        "min_quantity": 20,
        "max_quantity": 49,
        "discount_percentage": 10.0,
    },
]


class CPQPricingService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = CPQPricingRepository(session)

    async def list_rules(self, org_id: str) -> List[PricingRuleResponse]:
        rules = await self.repo.list_rules(org_id)
        if not rules:
            for r in SAMPLE_PRICING_RULES:
                rule = PricingRule(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    name=r["name"],
                    description=r["description"],
                    rule_type=r["rule_type"],
                    priority=r["priority"],
                    min_quantity=r["min_quantity"],
                    max_quantity=r.get("max_quantity"),
                    discount_percentage=r["discount_percentage"],
                )
                await self.repo.save_rule(rule)
            rules = await self.repo.list_rules(org_id)

        return [PricingRuleResponse.model_validate(r) for r in rules]

    async def create_rule(self, org_id: str, payload: PricingRuleCreate) -> PricingRuleResponse:
        rule = PricingRule(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            name=payload.name,
            description=payload.description,
            rule_type=payload.rule_type,
            priority=payload.priority,
            target_product_ids=payload.target_product_ids,
            min_quantity=payload.min_quantity,
            max_quantity=payload.max_quantity,
            discount_percentage=payload.discount_percentage,
            discount_amount=payload.discount_amount,
            conditions=payload.conditions,
            valid_from=payload.valid_from,
            valid_until=payload.valid_until,
            is_active=payload.is_active,
        )
        saved = await self.repo.save_rule(rule)
        return PricingRuleResponse.model_validate(saved)

    async def delete_rule(self, org_id: str, rule_id: str) -> None:
        rule = await self.repo.get_rule_by_id(org_id, rule_id)
        if not rule:
            raise EntityNotFoundException("PricingRule", rule_id)
        await self.repo.delete_rule(rule)

    async def calculate_quote_pricing(self, org_id: str, payload: CalculateQuotePricingRequest) -> CalculatedPricingResult:
        rules = await self.repo.list_rules(org_id)
        engine = CPQPricingEngine(rules)
        return engine.calculate_pricing(
            items=payload.items,
            customer_tier=payload.customer_tier or "STANDARD",
            contract_years=payload.contract_years,
            is_prepaid=payload.is_prepaid,
        )

    async def calculate_commission(self, org_id: str, payload: CalculateCommissionRequest) -> CommissionCalculationResult:
        plan = await self.repo.get_commission_plan_by_rep(org_id, payload.rep_user_id)
        if not plan:
            # Default enterprise sales commission plan
            plan = SalesCommissionPlan(
                id=str(uuid.uuid4()),
                organization_id=org_id,
                rep_user_id=payload.rep_user_id,
                name="Standard Enterprise AE Plan (10% Base, 15% Accelerator > 100%)",
                plan_type=CommissionModelType.TIERED_ACCELERATOR,
                base_rate_percentage=10.0,
                accelerator_threshold_percentage=100.0,
                accelerator_rate_percentage=15.0,
                annual_quota=1000000.0,
                spiff_bonus_amount=2500.0,
            )

        return CommissionCalculator.calculate_commission(
            plan=plan,
            deal_amount=payload.closed_deal_amount,
            current_attainment=payload.current_attainment_arr,
        )
