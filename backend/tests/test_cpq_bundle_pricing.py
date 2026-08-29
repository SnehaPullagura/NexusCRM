import pytest
from app.modules.cpq_pricing.models import PricingRule, PricingRuleType
from app.modules.cpq_pricing.rules_engine import CPQPricingEngine


def test_cpq_bundle_discount_evaluation():
    bundle_rule = PricingRule(
        id="bundle_1",
        organization_id="org_1",
        name="CRM Core + AI Copilot Suite Bundle",
        rule_type=PricingRuleType.BUNDLE_DISCOUNT,
        is_active=True,
        priority=2,
        target_product_ids=["prod_core", "prod_ai"],
        discount_percentage=15.0,  # 15% discount
        discount_amount=0.0,
    )
    engine = CPQPricingEngine(rules=[bundle_rule])

    # 1. Cart contains both bundled products
    cart_with_bundle = [
        {"product_id": "prod_core", "quantity": 10, "unit_price": 100.0},  # 1000
        {"product_id": "prod_ai", "quantity": 10, "unit_price": 50.0},     # 500
    ]
    res = engine.calculate_pricing(items=cart_with_bundle, customer_tier="STANDARD")
    assert res.subtotal == 1500.0
    assert res.total_discount_amount == 225.0  # 15% of 1500
    assert res.net_total == 1275.0
    assert any("Bundle" in r["target"] for r in res.applied_rules)

    # 2. Cart missing one of the bundle components -> no bundle discount
    cart_partial = [
        {"product_id": "prod_core", "quantity": 10, "unit_price": 100.0},
    ]
    res_partial = engine.calculate_pricing(items=cart_partial, customer_tier="STANDARD")
    assert res_partial.subtotal == 1000.0
    assert res_partial.total_discount_amount == 0.0
    assert res_partial.net_total == 1000.0
