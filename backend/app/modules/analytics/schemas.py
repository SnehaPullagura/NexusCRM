from datetime import datetime
import enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class ReportType(str, enum.Enum):
    EXECUTIVE_REVENUE = "EXECUTIVE_REVENUE"
    SALES_PIPELINE = "SALES_PIPELINE"
    REP_PERFORMANCE = "REP_PERFORMANCE"
    CUSTOMER_ACCOUNTS = "CUSTOMER_ACCOUNTS"


class ReportExportFormat(str, enum.Enum):
    CSV = "CSV"
    JSON = "JSON"


class RevenueMetrics(BaseModel):
    mrr: float
    arr: float
    total_revenue: float
    collected_cash: float
    outstanding_receivables: float
    expansion_revenue: float
    churn_rate_pct: float
    net_retention_rate_pct: float


class PipelineVelocity(BaseModel):
    velocity_score: float  # Estimated daily revenue velocity ($/day)
    open_deals_count: int
    win_rate_pct: float
    avg_deal_size: float
    avg_cycle_length_days: float
    total_pipeline_value: float
    weighted_pipeline_value: float


class FunnelStage(BaseModel):
    stage_id: str
    stage_name: str
    order_index: int
    deals_count: int
    total_value: float
    conversion_from_prev_pct: float
    drop_off_pct: float


class RepPerformance(BaseModel):
    user_id: str
    rep_name: str
    activities_count: int
    deals_won_count: int
    deals_open_count: int
    revenue_generated: float
    quota_target: float
    quota_attainment_pct: float


class MonthlyTrend(BaseModel):
    month_label: str
    revenue: float
    deals_won: int
    new_customers: int


class ExecutiveDashboardResponse(BaseModel):
    revenue: RevenueMetrics
    velocity: PipelineVelocity
    funnel: List[FunnelStage]
    top_reps: List[RepPerformance]
    monthly_trends: List[MonthlyTrend]
    top_lead_sources: List[Dict[str, Any]]
