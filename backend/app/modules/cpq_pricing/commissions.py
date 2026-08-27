from app.modules.cpq_pricing.models import CommissionModelType, SalesCommissionPlan
from app.modules.cpq_pricing.schemas import CommissionCalculationResult


class CommissionCalculator:
    """
    Sales Commission and Quota Attainment Payout Calculation Engine.
    Handles tiered accelerators, threshold cliff gates, and SPIFF bonuses.
    """

    @staticmethod
    def calculate_commission(
        plan: SalesCommissionPlan,
        deal_amount: float,
        current_attainment: float,
    ) -> CommissionCalculationResult:
        quota = plan.annual_quota if plan.annual_quota > 0 else 1000000.0
        new_attainment = current_attainment + deal_amount
        attainment_pct = round((new_attainment / quota) * 100.0, 2)

        base_rate = plan.base_rate_percentage / 100.0
        accelerator_rate = plan.accelerator_rate_percentage / 100.0
        threshold_amount = quota * (plan.accelerator_threshold_percentage / 100.0)

        base_commission = 0.0
        accelerated_commission = 0.0

        if current_attainment >= threshold_amount:
            # Entire deal is above accelerator threshold
            accelerated_commission = deal_amount * accelerator_rate
        elif new_attainment > threshold_amount:
            # Deal crosses the accelerator threshold
            amount_under = threshold_amount - current_attainment
            amount_over = new_attainment - threshold_amount
            base_commission = amount_under * base_rate
            accelerated_commission = amount_over * accelerator_rate
        else:
            # Entire deal is below threshold
            base_commission = deal_amount * base_rate

        spiff = plan.spiff_bonus_amount if deal_amount >= 50000.0 else 0.0
        total_payout = base_commission + accelerated_commission + spiff
        effective_rate = round((total_payout / deal_amount * 100.0), 2) if deal_amount > 0 else 0.0

        return CommissionCalculationResult(
            deal_amount=round(deal_amount, 2),
            current_attainment=round(current_attainment, 2),
            new_attainment=round(new_attainment, 2),
            quota=round(quota, 2),
            attainment_percentage=attainment_pct,
            base_commission=round(base_commission, 2),
            accelerated_commission=round(accelerated_commission, 2),
            spiff_bonus=round(spiff, 2),
            total_payout=round(total_payout, 2),
            effective_rate_percentage=effective_rate,
        )
