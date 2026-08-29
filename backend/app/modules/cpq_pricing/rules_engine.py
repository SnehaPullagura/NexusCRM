from typing import Any, Dict, List, Tuple
from app.modules.cpq_pricing.models import PricingRule, PricingRuleType
from app.modules.cpq_pricing.schemas import CalculatedPricingResult


class CPQPricingEngine:
    """
    CPQ Multi-Tier Dynamic Discounting and Bundle Evaluation Engine.
    Executes rule chains prioritized by precedence (Volume -> Customer Tier -> Multi-Year Prepay -> Bundle).
    """

    def __init__(self, rules: List[PricingRule]):
        # Sort rules by priority (ascending: 1 has highest priority)
        self.rules = sorted([r for r in rules if r.is_active], key=lambda x: x.priority)

    def calculate_pricing(
        self,
        items: List[Dict[str, Any]],
        customer_tier: str = "STANDARD",
        contract_years: int = 1,
        is_prepaid: bool = False,
    ) -> CalculatedPricingResult:
        subtotal = 0.0
        applied_rules = []
        total_discount = 0.0

        for item in items:
            qty = item.get("quantity", 1)
            unit_price = item.get("unit_price", 0.0)
            item_subtotal = qty * unit_price
            subtotal += item_subtotal

            # 1. Volume Tier Discounts
            for rule in self.rules:
                if rule.rule_type == PricingRuleType.VOLUME_TIERED:
                    if qty >= rule.min_quantity and (rule.max_quantity is None or qty <= rule.max_quantity):
                        disc = (item_subtotal * (rule.discount_percentage / 100.0)) + rule.discount_amount
                        total_discount += disc
                        applied_rules.append(
                            {
                                "rule_id": rule.id,
                                "rule_name": rule.name,
                                "type": rule.rule_type.value,
                                "discount_amount": round(disc, 2),
                                "target": f"Item {item.get('product_id', 'custom')} (Qty: {qty})",
                            }
                        )

        # 2. Product Bundle Discounts
        cart_product_ids = {str(item.get("product_id")) for item in items if item.get("product_id")}
        for rule in self.rules:
            if rule.rule_type == PricingRuleType.BUNDLE_DISCOUNT and rule.target_product_ids:
                required_bundle = set(rule.target_product_ids)
                if required_bundle.issubset(cart_product_ids):
                    bundle_disc = (subtotal * (rule.discount_percentage / 100.0)) + rule.discount_amount
                    total_discount += bundle_disc
                    applied_rules.append(
                        {
                            "rule_id": rule.id,
                            "rule_name": rule.name,
                            "type": rule.rule_type.value,
                            "discount_amount": round(bundle_disc, 2),
                            "target": f"Bundle: {', '.join(rule.target_product_ids)}",
                        }
                    )

        # 2. Customer Tier Pricing Overrides
        tier_multipliers = {
            "ENTERPRISE": 12.0,
            "GROWTH": 7.5,
            "MID_MARKET": 5.0,
            "STANDARD": 0.0,
        }
        tier_discount_pct = tier_multipliers.get(customer_tier.upper(), 0.0)
        if tier_discount_pct > 0:
            tier_disc = (subtotal - total_discount) * (tier_discount_pct / 100.0)
            total_discount += tier_disc
            applied_rules.append(
                {
                    "rule_id": "tier_discount",
                    "rule_name": f"{customer_tier.capitalize()} Strategic Account Discount",
                    "type": PricingRuleType.CUSTOMER_TIER_DISCOUNT.value,
                    "discount_amount": round(tier_disc, 2),
                    "target": f"Account Tier: {customer_tier}",
                }
            )

        # 3. Multi-Year Prepay Incentive (5% per year beyond 1, +5% for full upfront prepay)
        multi_year_pct = max(0, (contract_years - 1) * 5.0)
        if is_prepaid and contract_years >= 2:
            multi_year_pct += 5.0

        if multi_year_pct > 0:
            my_disc = (subtotal - total_discount) * (multi_year_pct / 100.0)
            total_discount += my_disc
            applied_rules.append(
                {
                    "rule_id": "multi_year_incentive",
                    "rule_name": f"{contract_years}-Year Term Commitment Discount",
                    "type": PricingRuleType.MULTI_YEAR_PREPAY.value,
                    "discount_amount": round(my_disc, 2),
                    "target": f"Term: {contract_years} Years (Prepaid: {is_prepaid})",
                }
            )

        net_total = max(0.0, subtotal - total_discount)
        effective_pct = (total_discount / subtotal * 100.0) if subtotal > 0 else 0.0
        annual_recurring = net_total / contract_years if contract_years > 0 else net_total

        return CalculatedPricingResult(
            subtotal=round(subtotal, 2),
            total_discount_amount=round(total_discount, 2),
            applied_rules=applied_rules,
            net_total=round(net_total, 2),
            effective_discount_percentage=round(effective_pct, 2),
            annual_recurring_total=round(annual_recurring, 2),
        )
