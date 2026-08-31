import pytest
from app.modules.territory_planning.optimizer import TerritoryOptimizer


def test_territory_optimizer_greedy_balancing():
    # 6 accounts of varying sizes: 500k, 400k, 300k, 200k, 100k, 100k (Total 1.6M across 2 reps = 800k target)
    accounts = [
        {"id": "a1", "pipeline_value": 500000.0},
        {"id": "a2", "pipeline_value": 400000.0},
        {"id": "a3", "pipeline_value": 300000.0},
        {"id": "a4", "pipeline_value": 200000.0},
        {"id": "a5", "pipeline_value": 100000.0},
        {"id": "a6", "pipeline_value": 100000.0},
    ]

    res = TerritoryOptimizer.optimize_territories(accounts=accounts, rep_count=2)
    assert res.optimized_gini_index <= res.original_gini_index
    assert len(res.recommended_allocations) == 2

    tot1 = res.recommended_allocations[0]["total_pipeline_value"]
    tot2 = res.recommended_allocations[1]["total_pipeline_value"]
    assert tot1 + tot2 == 1600000.0
    # Both reps should be closely balanced around 800k (e.g. 800k and 800k or 900k and 700k)
    assert abs(tot1 - tot2) <= 200000.0
