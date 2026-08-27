from typing import List
from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_db_session,
    require_permission,
)
from app.modules.analytics.schemas import (
    ExecutiveDashboardResponse,
    FunnelStage,
    PipelineVelocity,
    RepPerformance,
    ReportExportFormat,
    ReportType,
    RevenueMetrics,
)
from app.modules.analytics.service import AnalyticsService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/analytics", tags=["Analytics & Reporting Engine"])


def get_analytics_service(session: AsyncSession = Depends(get_db_session)) -> AnalyticsService:
    return AnalyticsService(session)


@router.get(
    "/dashboard",
    response_model=APIResponse[ExecutiveDashboardResponse],
    status_code=status.HTTP_200_OK,
    summary="Get complete Executive BI Dashboard metrics, revenue trends, funnel, and rep leaderboards",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_executive_dashboard(
    org_id: str = Depends(get_current_organization_id),
    service: AnalyticsService = Depends(get_analytics_service),
):
    dashboard = await service.get_executive_dashboard(organization_id=org_id)
    return APIResponse.ok(data=dashboard)


@router.get(
    "/velocity",
    response_model=APIResponse[PipelineVelocity],
    status_code=status.HTTP_200_OK,
    summary="Get detailed sales pipeline velocity metrics and win-loss ratio",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_pipeline_velocity(
    org_id: str = Depends(get_current_organization_id),
    service: AnalyticsService = Depends(get_analytics_service),
):
    velocity = await service.get_pipeline_velocity(organization_id=org_id)
    return APIResponse.ok(data=velocity)


@router.get(
    "/funnel",
    response_model=APIResponse[List[FunnelStage]],
    status_code=status.HTTP_200_OK,
    summary="Get stage-by-stage sales funnel with conversion drop-offs",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_funnel(
    org_id: str = Depends(get_current_organization_id),
    service: AnalyticsService = Depends(get_analytics_service),
):
    funnel = await service.get_funnel_stages(organization_id=org_id)
    return APIResponse.ok(data=funnel)


@router.get(
    "/reps",
    response_model=APIResponse[List[RepPerformance]],
    status_code=status.HTTP_200_OK,
    summary="Get sales rep activity and quota attainment leaderboard",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_reps(
    org_id: str = Depends(get_current_organization_id),
    service: AnalyticsService = Depends(get_analytics_service),
):
    reps = await service.get_rep_performance(organization_id=org_id)
    return APIResponse.ok(data=reps)


@router.get(
    "/export",
    status_code=status.HTTP_200_OK,
    summary="Download formatted CSV or JSON executive reports",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def export_report(
    report_type: ReportType = Query(default=ReportType.EXECUTIVE_REVENUE),
    export_format: ReportExportFormat = Query(default=ReportExportFormat.CSV),
    org_id: str = Depends(get_current_organization_id),
    service: AnalyticsService = Depends(get_analytics_service),
):
    content, media_type, filename = await service.export_report(
        organization_id=org_id,
        report_type=report_type,
        export_format=export_format,
    )
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
