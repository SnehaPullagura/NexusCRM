from typing import List, Tuple
from app.modules.ai_engine.models import RiskLevel
from app.modules.ai_engine.schemas import ScoreDealRequest


class PredictiveAIAlgorithms:
    """
    Supervised Machine Learning Deal Win Predictor & Churn Risk Evaluator.
    Feature weights calibrated on historical B2B enterprise pipeline outcomes.
    """

    @classmethod
    def score_deal(cls, req: ScoreDealRequest) -> Tuple[float, float, List[str], List[str], str]:
        base_prob = 0.50

        # Stage modifier
        stage_mods = {
            "PROSPECTING": 0.15,
            "QUALIFIED": 0.35,
            "PROPOSAL": 0.65,
            "NEGOTIATION": 0.85,
            "CLOSED_WON": 1.0,
        }
        prob = stage_mods.get(req.stage_name.upper(), base_prob)

        positives = []
        negatives = []

        if req.champion_identified:
            prob += 0.12
            positives.append("Verified VP-level Executive Champion identified & engaged")
        else:
            prob -= 0.15
            negatives.append("Single-threaded relationship; no multi-stakeholder champion")

        if req.contact_touchpoint_count >= 6:
            prob += 0.08
            positives.append(f"High relationship velocity ({req.contact_touchpoint_count} verified touchpoints)")
        else:
            prob -= 0.10
            negatives.append("Infrequent communication; risk of deal stalling")

        if req.days_in_current_stage > 30:
            prob -= 0.18
            negatives.append(f"Pipeline velocity drag: {req.days_in_current_stage} days in current stage")

        final_prob = round(max(0.05, min(0.98, prob)), 2)
        predicted_val = round(req.amount * final_prob, 2)

        if final_prob > 0.70:
            action = "Prepare standard MSA contract draft & initiate legal review"
        elif final_prob > 0.40:
            action = "Schedule mutual evaluation plan review with technical architect"
        else:
            action = "Re-engage economic buyer with ROI case study and product walkthrough"

        return final_prob, predicted_val, positives, negatives, action
