import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.ai_engine.models import CustomerChurnAlert, PredictiveDealScore, RiskLevel
from app.modules.ai_engine.repository import AIEngineRepository
from app.modules.ai_engine.schemas import (
    CustomerChurnAlertResponse,
    PredictiveDealScoreResponse,
    ScoreDealRequest,
)
from app.modules.ai_engine.scoring_algorithms import PredictiveAIAlgorithms

logger = logging.getLogger("NexusCRM.AIEngine.Service")


class AIEngineService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = AIEngineRepository(session)

    async def score_opportunity(self, org_id: str, payload: ScoreDealRequest) -> PredictiveDealScoreResponse:
        prob, pred_val, pos_factors, neg_factors, rec_action = PredictiveAIAlgorithms.score_deal(payload)

        score = PredictiveDealScore(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            opportunity_id=payload.opportunity_id,
            win_probability=prob,
            predicted_deal_value=pred_val,
            top_positive_factors=pos_factors,
            top_negative_factors=neg_factors,
            recommended_next_action=rec_action,
            scored_at=datetime.now(timezone.utc),
        )

        saved = await self.repo.save_deal_score(score)
        return PredictiveDealScoreResponse.model_validate(saved)

    async def list_churn_alerts(self, org_id: str) -> List[CustomerChurnAlertResponse]:
        alerts = await self.repo.list_churn_alerts(org_id)
        return [CustomerChurnAlertResponse.model_validate(a) for a in alerts]
