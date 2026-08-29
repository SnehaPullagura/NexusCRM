import pytest
from app.modules.customer_health.service import CustomerHealthService


def test_predict_churn_probability():
    # Healthy account (score 95) with 180 days to renewal -> very low churn probability
    healthy_pred = CustomerHealthService.predict_churn_probability(
        health_score=95.0,
        days_to_renewal=180,
        annual_contract_value=100000.0,
    )
    assert healthy_pred["churn_probability_percentage"] < 5.0
    assert healthy_pred["requires_executive_intervention"] is False

    # At-risk account (score 35) with 45 days to renewal -> high churn risk & executive escalation
    at_risk_pred = CustomerHealthService.predict_churn_probability(
        health_score=35.0,
        days_to_renewal=45,
        annual_contract_value=100000.0,
    )
    assert at_risk_pred["churn_probability_percentage"] > 50.0
    assert at_risk_pred["requires_executive_intervention"] is True
    assert at_risk_pred["weighted_arr_at_risk"] > 50000.0


def test_generate_retention_playbook():
    risks = ["Low seat utilization (<40%)", "Open P1 database bug"]
    playbook = CustomerHealthService.generate_retention_playbook(health_score=40.0, risk_factors=risks)
    assert playbook["remediation_sla_hours"] == 24
    assert len(playbook["remediation_steps"]) == 2
    actions = [s["action"] for s in playbook["remediation_steps"]]
    assert any("Product Specialist" in a for a in actions)
    assert any("Engineering Lead" in a for a in actions)
