from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class MonteCarloDistributionBin(BaseModel):
    bin_label: str
    min_amount: float
    max_amount: float
    frequency: int
    probability_pct: float


class MonteCarloForecast(BaseModel):
    iterations: int = 1000
    conservative_p10: float
    expected_p50: float
    optimistic_p90: float
    weighted_pipeline: float
    total_open_pipeline: float
    closed_won_revenue: float
    distribution: List[MonteCarloDistributionBin]

    model_config = ConfigDict(from_attributes=True)


class ScenarioSimulationRequest(BaseModel):
    win_rate_modifier_pct: float = Field(default=0.0, ge=-50.0, le=50.0)
    deal_size_modifier_pct: float = Field(default=0.0, ge=-50.0, le=50.0)
    cycle_days_modifier_pct: float = Field(default=0.0, ge=-50.0, le=50.0)


class ScenarioSimulationResult(BaseModel):
    baseline_forecast: float
    simulated_forecast: float
    forecast_delta: float
    forecast_delta_pct: float
    projected_won_deals_count: int
    velocity_score: float
    insights: List[str]


class PipelineAnomaly(BaseModel):
    id: str
    anomaly_type: str  # "STALLED_MEGA_DEAL" | "STAGE_VELOCITY_DROP" | "UNUSUAL_DISCOUNT" | "ZERO_ACTIVITY_COMMIT"
    severity: str  # "CRITICAL" | "WARNING" | "INFO"
    entity_title: str
    entity_type: str  # "DEAL" | "QUOTE" | "CUSTOMER"
    description: str
    detected_at: str
    recommended_remediation: str


class ExecutiveAIInsight(BaseModel):
    category: str  # "COVERAGE" | "RISK" | "EXPANSION"
    headline: str
    details: str
    impact_level: str  # "HIGH" | "MEDIUM"


class ForecastingStudioResponse(BaseModel):
    monte_carlo: MonteCarloForecast
    anomalies: List[PipelineAnomaly]
    executive_insights: List[ExecutiveAIInsight]
    forecast_categories: Dict[str, float]  # COMMIT, BEST_CASE, PIPELINE, CLOSED_WON
