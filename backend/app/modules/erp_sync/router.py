from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.erp_sync.schemas import (
    ErpJournalEntryResponse,
    TriggerErpSyncRequest,
)
from app.modules.erp_sync.service import ErpSyncService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/erp-sync", tags=["Enterprise Quote-to-Cash & NetSuite ERP General Ledger Sync"])


def get_erp_service(session: AsyncSession = Depends(get_db_session)) -> ErpSyncService:
    return ErpSyncService(session)


@router.get(
    "/journals",
    response_model=APIResponse[List[ErpJournalEntryResponse]],
    summary="List general ledger revenue recognition journal entries posted to NetSuite/SAP",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def list_journals(
    org_id: str = Depends(get_current_organization_id),
    service: ErpSyncService = Depends(get_erp_service),
):
    entries = await service.list_entries(org_id)
    return APIResponse.ok(data=entries)


@router.post(
    "/post-journal",
    response_model=APIResponse[ErpJournalEntryResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Trigger automated Quote-to-Cash journal post to ERP general ledger",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def trigger_sync(
    payload: TriggerErpSyncRequest,
    org_id: str = Depends(get_current_organization_id),
    service: ErpSyncService = Depends(get_erp_service),
):
    entry = await service.trigger_sync(org_id, payload)
    return APIResponse.created(data=entry)
