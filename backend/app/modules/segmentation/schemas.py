import enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CustomerSegmentType(str, enum.Enum):
    CHAMPIONS = "CHAMPIONS"
    LOYAL_GROWTH = "LOYAL_GROWTH"
    POTENTIAL_HIGH_VALUE = "POTENTIAL_HIGH_VALUE"
    AT_RISK_CHURN = "AT_RISK_CHURN"
    DORMANT = "DORMANT"


class CustomerSegmentItem(BaseModel):
    customer_id: str
    customer_name: str
    industry: Optional[str] = None
    annual_revenue: float
    recency_days: int
    frequency_score: int
    monetary_score: float
    segment: CustomerSegmentType
    health_score: int

    model_config = ConfigDict(from_attributes=True)


class SegmentSummary(BaseModel):
    segment: CustomerSegmentType
    label: str
    description: str
    customer_count: int
    total_revenue: float
    avg_health_score: float
    recommended_strategy: str


class NextBestAction(BaseModel):
    id: str
    customer_id: str
    customer_name: str
    action_type: str  # "SCHEDULE_QBR" | "EXECUTIVE_CHECKIN" | "RENEWAL_OFFER" | "CROSS_SELL_EXPANSION" | "CHURN_INTERVENTION"
    title: str
    reasoning: str
    confidence_score: int = Field(..., ge=0, le=100)
    priority: str  # "URGENT" | "HIGH" | "MEDIUM"
    impact_revenue: float
    is_completed: bool = False


class NLPSentimentAnalysis(BaseModel):
    text: str
    sentiment: str  # "POSITIVE" | "NEUTRAL" | "NEGATIVE" | "URGENT"
    confidence: float
    extracted_entities: List[Dict[str, str]]
    key_insights: List[str]


class NLPAnalyzeRequest(BaseModel):
    text: str


class SegmentationHubResponse(BaseModel):
    segments: List[SegmentSummary]
    top_next_best_actions: List[NextBestAction]
    customers: List[CustomerSegmentItem]
