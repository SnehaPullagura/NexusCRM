import pytest
from app.modules.intent_signals.service import IntentSignalsService


def test_calculate_intent_velocity():
    # Baseline 40, recent scores avg 80 -> velocity ratio = 2.0 (SURGING_RAPID)
    res = IntentSignalsService.calculate_intent_velocity(
        recent_scores=[75.0, 80.0, 85.0],
        baseline_score=40.0,
    )
    assert res["velocity_ratio"] == 2.0
    assert res["is_accelerating"] is True
    assert res["trend"] == "SURGING_RAPID"

    # Flat velocity
    res_flat = IntentSignalsService.calculate_intent_velocity(
        recent_scores=[50.0, 50.0],
        baseline_score=50.0,
    )
    assert res_flat["velocity_ratio"] == 1.0
    assert res_flat["is_accelerating"] is False
    assert res_flat["trend"] == "STEADY"


def test_evaluate_surge_qualification():
    # High intent (90), surging velocity (1.8), enterprise size (500 emp), software industry -> Tier 1 Outbound
    qual = IntentSignalsService.evaluate_surge_qualification(
        intent_score=90.0,
        velocity_score=1.8,
        employee_count=500,
        industry="Enterprise Software & Cloud Platforms",
        target_industries=["software", "fintech"],
        min_employees=50,
    )
    assert qual["qualification_tier"] == "TIER_1_INSTANT_OUTBOUND"
    assert qual["dispatch_priority"] == "URGENT"
    assert qual["icp_qualified"] is True
