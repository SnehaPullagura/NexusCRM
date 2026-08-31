from typing import Any, Dict, List, Tuple
from app.modules.territory_planning.schemas import OptimizeBalancingResult


class TerritoryOptimizer:
    """
    Mathematical Territory Balancing & Gini Index Fairness Optimizer.
    Minimizes quota distortion across sales reps by redistributing tier-1 and tier-2 enterprise accounts.
    """

    @staticmethod
    def calculate_gini(values: List[float]) -> float:
        if not values or len(values) <= 1:
            return 0.0
        sorted_vals = sorted(values)
        n = len(values)
        total = sum(sorted_vals)
        if total == 0:
            return 0.0

        cumulative_sum = 0.0
        weighted_sum = 0.0
        for i, val in enumerate(sorted_vals, 1):
            weighted_sum += i * val

        gini = (2 * weighted_sum) / (n * total) - (n + 1) / n
        return round(max(0.0, min(1.0, gini)), 3)

    @classmethod
    def optimize_territories(
        cls,
        accounts: List[Dict[str, Any]],
        rep_count: int = 5,
    ) -> OptimizeBalancingResult:
        if rep_count <= 0:
            rep_count = 1

        if not accounts:
            return OptimizeBalancingResult(
                original_gini_index=0.0,
                optimized_gini_index=0.0,
                improvement_percentage=0.0,
                recommended_allocations=[
                    {
                        "rep_name": f"Account Executive #{i+1}",
                        "assigned_accounts_count": 0,
                        "total_pipeline_value": 0.0,
                        "annual_quota_target": 0.0,
                        "projected_attainment": 0.0,
                    }
                    for i in range(rep_count)
                ],
            )

        # 1. Baseline Sequential Distribution (unoptimized)
        raw_values = [float(a.get("pipeline_value", 0.0)) for a in accounts]
        chunk_size = max(1, len(accounts) // rep_count)
        baseline_sums = []
        for i in range(rep_count):
            start = i * chunk_size
            end = (i + 1) * chunk_size if i < rep_count - 1 else len(accounts)
            baseline_sums.append(sum(raw_values[start:end]))

        original_gini = cls.calculate_gini(baseline_sums)

        # 2. Greedy LPT (Longest Processing Time first) Balanced Partition
        sorted_accounts = sorted(accounts, key=lambda x: float(x.get("pipeline_value", 0.0)), reverse=True)
        total_pipeline = sum(float(a.get("pipeline_value", 0.0)) for a in sorted_accounts)
        quota_target = round(total_pipeline / rep_count, 2) if rep_count > 0 else 0.0

        buckets: List[Dict[str, Any]] = [
            {"rep_name": f"Account Executive #{i+1}", "accounts": [], "total_pipeline": 0.0}
            for i in range(rep_count)
        ]

        for acc in sorted_accounts:
            val = float(acc.get("pipeline_value", 0.0))
            # Find rep with lowest total pipeline
            min_bucket = min(buckets, key=lambda b: b["total_pipeline"])
            min_bucket["accounts"].append(acc)
            min_bucket["total_pipeline"] += val

        optimized_sums = [b["total_pipeline"] for b in buckets]
        optimized_gini = cls.calculate_gini(optimized_sums)

        improvement = (
            round(((original_gini - optimized_gini) / original_gini) * 100.0, 1)
            if original_gini > 0
            else 0.0
        )

        allocations = []
        for b in buckets:
            tot = round(b["total_pipeline"], 2)
            attainment = round((tot / quota_target * 100.0), 1) if quota_target > 0 else 100.0
            allocations.append(
                {
                    "rep_name": b["rep_name"],
                    "assigned_accounts_count": len(b["accounts"]),
                    "total_pipeline_value": tot,
                    "annual_quota_target": quota_target,
                    "projected_attainment": attainment,
                }
            )

        return OptimizeBalancingResult(
            original_gini_index=original_gini,
            optimized_gini_index=optimized_gini,
            improvement_percentage=max(0.0, improvement),
            recommended_allocations=allocations,
        )
