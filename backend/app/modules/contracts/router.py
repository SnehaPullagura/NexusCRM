from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.contracts.models import ContractStatus
from app.modules.contracts.schemas import (
    ContractCreate,
    ContractResponse,
    ContractSignRequest,
    ContractUpdate,
    CurrencyRateItem,
)
from app.modules.contracts.service import ContractService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/contracts", tags=["Enterprise Contract Management, E-Sign & Multi-Currency Engine"])


def get_contract_service(session: AsyncSession = Depends(get_db_session)) -> ContractService:
    return ContractService(session)


@router.get(
    "/clauses",
    response_model=APIResponse[List[Dict[str, Any]]],
    summary="List standard legal clause library templates",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_clause_library(
    service: ContractService = Depends(get_contract_service),
):
    clauses = await service.get_clause_library()
    return APIResponse.ok(data=clauses)


@router.get(
    "/currencies",
    response_model=APIResponse[List[CurrencyRateItem]],
    summary="List supported world currencies and FX rates to USD",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_currencies(
    service: ContractService = Depends(get_contract_service),
):
    currencies = await service.get_currencies()
    return APIResponse.ok(data=currencies)


@router.get(
    "",
    response_model=APIResponse[List[ContractResponse]],
    summary="List enterprise contracts with status and customer filters",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_contracts(
    customer_id: Optional[str] = Query(default=None),
    status: Optional[ContractStatus] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: ContractService = Depends(get_contract_service),
):
    contracts = await service.list_contracts(org_id, customer_id=customer_id, status=status, limit=limit)
    return APIResponse.ok(data=contracts)


@router.post(
    "",
    response_model=APIResponse[ContractResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Draft a new enterprise contract agreement",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_contract(
    payload: ContractCreate,
    org_id: str = Depends(get_current_organization_id),
    service: ContractService = Depends(get_contract_service),
):
    contract = await service.create_contract(org_id, payload)
    return APIResponse.created(data=contract)


@router.get(
    "/{contract_id}",
    response_model=APIResponse[ContractResponse],
    summary="Get single contract agreement by ID",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_contract(
    contract_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: ContractService = Depends(get_contract_service),
):
    contract = await service.get_contract(org_id, contract_id)
    return APIResponse.ok(data=contract)


@router.put(
    "/{contract_id}",
    response_model=APIResponse[ContractResponse],
    summary="Update contract agreement details, clauses, or signers",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def update_contract(
    contract_id: str,
    payload: ContractUpdate,
    org_id: str = Depends(get_current_organization_id),
    service: ContractService = Depends(get_contract_service),
):
    contract = await service.update_contract(org_id, contract_id, payload)
    return APIResponse.ok(data=contract)


@router.delete(
    "/{contract_id}",
    response_model=APIResponse[dict],
    summary="Delete a draft contract agreement",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_contract(
    contract_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: ContractService = Depends(get_contract_service),
):
    await service.delete_contract(org_id, contract_id)
    return APIResponse.ok(data={"deleted": True, "contract_id": contract_id})


@router.post(
    "/{contract_id}/sign",
    response_model=APIResponse[ContractResponse],
    summary="Record electronic signature execution with audit trail",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def record_signature(
    contract_id: str,
    payload: ContractSignRequest,
    org_id: str = Depends(get_current_organization_id),
    service: ContractService = Depends(get_contract_service),
):
    contract = await service.record_signature(org_id, contract_id, payload)
    return APIResponse.ok(data=contract)
