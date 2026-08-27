from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, Query, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.audit.models import AuditActionType
from app.modules.audit.schemas import (
    AuditLogFilterParams,
    AuditLogResponse,
    DataAnonymizationRequest,
    DataAnonymizationResponse,
    SecurityComplianceSummary,
)
from app.modules.audit.service import AuditService
from app.modules.identity.models import User
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams

router = APIRouter(prefix="/audit", tags=["Audit Logging & Security Compliance"])


def get_audit_service(session: AsyncSession = Depends(get_db_session)) -> AuditService:
    return AuditService(session)


@router.get(
    "/logs",
    response_model=PaginatedResponse[AuditLogResponse],
    status_code=status.HTTP_200_OK,
    summary="List immutable audit logs with before/after diffs and user attribution",
    dependencies=[Depends(require_permission("user:read"))],
)
async def list_audit_logs(
    action: Optional[AuditActionType] = None,
    entity_type: Optional[str] = None,
    entity_id: Optional[str] = None,
    user_id: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: AuditService = Depends(get_audit_service),
):
    offset = (page - 1) * page_size
    filter_params = AuditLogFilterParams(
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        user_id=user_id,
        limit=page_size,
        offset=offset,
    )
    items, total = await service.list_audit_logs(organization_id=org_id, params=filter_params)
    pagination = PaginationParams(page=page, page_size=page_size)
    return PaginatedResponse.create(items=items, total=total, params=pagination)


@router.get(
    "/entity/{entity_type}/{entity_id}",
    response_model=APIResponse[List[AuditLogResponse]],
    status_code=status.HTTP_200_OK,
    summary="Get chronological change diff timeline for a specific entity",
    dependencies=[Depends(require_permission("user:read"))],
)
async def get_entity_change_timeline(
    entity_type: str,
    entity_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: AuditService = Depends(get_audit_service),
):
    history = await service.get_entity_history(
        organization_id=org_id,
        entity_type=entity_type,
        entity_id=entity_id,
    )
    return APIResponse.ok(data=history)


@router.get(
    "/security-summary",
    response_model=APIResponse[SecurityComplianceSummary],
    status_code=status.HTTP_200_OK,
    summary="Get tenant security compliance, rate-limiting, and GDPR Article 17 status",
    dependencies=[Depends(require_permission("user:read"))],
)
async def get_security_summary(
    org_id: str = Depends(get_current_organization_id),
    service: AuditService = Depends(get_audit_service),
):
    summary = await service.get_security_summary(organization_id=org_id)
    return APIResponse.ok(data=summary)


@router.post(
    "/anonymize",
    response_model=APIResponse[DataAnonymizationResponse],
    status_code=status.HTTP_200_OK,
    summary="GDPR Article 17 Right-to-be-Forgotten PII redaction pipeline",
    dependencies=[Depends(require_permission("customer:delete"))],
)
async def anonymize_customer_data(
    payload: DataAnonymizationRequest,
    request: Request,
    user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: AuditService = Depends(get_audit_service),
):
    ip = request.client.host if request.client else "127.0.0.1"
    ua = request.headers.get("user-agent", "NexusCRM Client")
    result = await service.anonymize_customer_data(
        organization_id=org_id,
        user_id=user.id,
        user_email=user.email,
        request=payload,
        ip_address=ip,
        user_agent=ua,
    )
    return APIResponse.ok(data=result)


@router.get(
    "/export",
    status_code=status.HTTP_200_OK,
    summary="Export compliance audit ledger as CSV",
    dependencies=[Depends(require_permission("user:read"))],
)
async def export_audit_logs(
    org_id: str = Depends(get_current_organization_id),
    service: AuditService = Depends(get_audit_service),
):
    csv_data = await service.export_audit_csv(organization_id=org_id)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="nexuscrm_audit_ledger.csv"'},
    )
