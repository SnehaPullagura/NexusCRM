from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class LeadScorePrediction(BaseModel):
    lead_id: str
    lead_name: str
    company_name: str
    score: int = Field(..., ge=0, le=100)
    grade: str  # "A" | "B" | "C" | "D"
    conversion_probability: float = Field(..., ge=0.0, le=1.0)
    positive_factors: List[str]
    negative_factors: List[str]
    recommended_action: str

    model_config = ConfigDict(from_attributes=True)


class DealWinProbabilityPrediction(BaseModel):
    deal_id: str
    deal_title: str
    customer_name: str
    amount: float
    win_probability: int = Field(..., ge=0, le=100)
    risk_level: str  # "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
    predicted_close_days: int
    top_drivers: List[str]
    churn_risk_warning: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class MLModelMetadata(BaseModel):
    model_name: str
    version: str
    algorithm: str
    accuracy_auc_roc: float
    precision: float
    recall: float
    brier_score: float
    total_training_samples: int
    last_trained_at: datetime
    feature_importances: Dict[str, float]

    model_config = ConfigDict(from_attributes=True)


class AIIntelligenceHubResponse(BaseModel):
    lead_scoring_model: MLModelMetadata
    deal_win_model: MLModelMetadata
    scored_leads_count: int
    high_probability_deals_value: float
    at_risk_deals_count: int
    recent_lead_predictions: List[LeadScorePrediction]
    recent_deal_predictions: List[DealWinProbabilityPrediction]
