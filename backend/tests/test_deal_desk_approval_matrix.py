import pytest
from app.modules.deal_desk.service import DealDeskService


def test_evaluate_approval_routing():
    # 1. Standard low discount (5%) -> Auto Approved
    auto = DealDeskService.evaluate_approval_routing(
        discount_percentage=5.0,
        contract_value=50000.0,
        gross_margin_percentage=85.0,
        has_non_standard_terms=False,
    )
    assert auto["delegation_tier"] == "AUTO_APPROVED"
    assert auto["auto_approved"] is True

    # 2. Moderate discount (18%) -> Tier 1 Sales Director
    tier1 = DealDeskService.evaluate_approval_routing(
        discount_percentage=18.0,
        contract_value=120000.0,
        gross_margin_percentage=76.0,
    )
    assert tier1["delegation_tier"] == "TIER_1_SALES_DIRECTOR"
    assert "Regional Sales Director" in tier1["required_approvers"]

    # 3. High discount (40%) or Large Contract ($1.2M) -> Tier 3 CFO/CEO
    tier3 = DealDeskService.evaluate_approval_routing(
        discount_percentage=40.0,
        contract_value=1200000.0,
        gross_margin_percentage=50.0,
    )
    assert tier3["delegation_tier"] == "TIER_3_EXECUTIVE_CFO_CEO"
    assert any("CFO" in a for a in tier3["required_approvers"])


def test_calculate_margin_impact():
    # List $100k, 20% discount ($80k net), delivery cost $20k -> $60k profit (75% margin)
    margin = DealDeskService.calculate_margin_impact(
        standard_list_price=100000.0,
        proposed_discount_percentage=20.0,
        annual_delivery_cost=20000.0,
    )
    assert margin["discount_amount"] == 20000.0
    assert margin["net_contract_value"] == 80000.0
    assert margin["gross_profit_dollars"] == 60000.0
    assert margin["gross_margin_percentage"] == 75.0
    assert margin["is_profitable"] is True
