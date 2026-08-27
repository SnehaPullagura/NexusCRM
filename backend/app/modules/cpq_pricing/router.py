from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.cpq_pricing.schemas import (
    CalculateCommissionRequest,
    CalculatedPricingResult,
    CalculateQuotePricingRequest,
    CommissionCalculationResult,
    PricingRuleCreate,
    PricingRuleResponse,
)
from app.modules.cpq_pricing.service import CPQPricingService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/cpq-pricing", tags=["Enterprise CPQ Pricing Rules & Multi-Tier Commission Engine"])


def get_cpq_service(session: AsyncSession = Depends(get_db_session)) -> CPQPricingService:
    return CPQPricingService(session)


@router.get(
    "/rules",
    response_model=APIResponse[List[PricingRuleResponse]],
    summary="List active dynamic pricing and discounting rules",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_rules(
    org_id: str = Depends(get_current_organization_id),
    service: CPQPricingService = Depends(get_cpq_service),
):
    rules = await service.list_rules(org_id)
    return APIResponse.ok(data=rules)


@router.post(
    "/rules",
    response_model=APIResponse[PricingRuleResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new pricing or discounting rule",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_rule(
    payload: PricingRuleCreate,
    org_id: str = Depends(get_current_organization_id),
    service: CPQPricingService = Depends(get_cpq_service),
):
    rule = await service.create_rule(org_id, payload)
    return APIResponse.created(data=rule)


@router.delete(
    "/rules/{rule_id}",
    response_model=APIResponse[dict],
    summary="Delete a pricing rule",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_rule(
    rule_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: CPQPricingService = Depends(get_cpq_service),
):
    await service.delete_rule(org_id, rule_id)
    return APIResponse.ok(data={"deleted": True, "rule_id": rule_id})


@router.post(
    "/calculate-quote",
    response_model=APIResponse[CalculatedPricingResult],
    summary="Simulate multi-rule pricing calculations on CPQ quote items",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def calculate_quote_pricing(
    payload: CalculateQuotePricingRequest,
    org_id: str = Depends(get_current_organization_id),
    service: CPQPricingService = Depends(get_cpq_service),
):
    result = await service.calculate_quote_pricing(org_id, payload)
    return APIResponse.ok(data=result)


@router.post(
    "/calculate-commission",
    response_model=APIResponse[CommissionCalculationResult],
    summary="Calculate rep commission payout with tiered quota accelerators",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def calculate_commission(
    payload: CalculateCommissionRequest,
    org_id: str = Depends(get_current_organization_id),
    service: CPQPricingService = Depends(get_cpq_service),
):
    result = await service.calculate_commission(org_id, payload)
    return APIResponse.ok(data=result)
