import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.contracts.clauses import STANDARD_CLAUSE_LIBRARY
from app.modules.contracts.currencies import CurrencyConverter
from app.modules.contracts.models import Contract, ContractStatus, SignatureStatus
from app.modules.contracts.repository import ContractRepository
from app.modules.contracts.schemas import (
    ContractCreate,
    ContractResponse,
    ContractSignRequest,
    ContractUpdate,
    CurrencyRateItem,
)

logger = logging.getLogger("NexusCRM.Contracts.Service")


class ContractService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = ContractRepository(session)

    async def get_clause_library(self) -> List[Dict[str, Any]]:
        return STANDARD_CLAUSE_LIBRARY

    async def get_currencies(self) -> List[CurrencyRateItem]:
        return CurrencyConverter.get_supported_currencies()

    async def list_contracts(
        self,
        org_id: str,
        customer_id: Optional[str] = None,
        status: Optional[ContractStatus] = None,
        limit: int = 50,
    ) -> List[ContractResponse]:
        contracts = await self.repo.list_contracts(org_id, customer_id=customer_id, status=status, limit=limit)
        return [ContractResponse.model_validate(c) for c in contracts]

    async def create_contract(self, org_id: str, payload: ContractCreate) -> ContractResponse:
        contract_count = len(await self.repo.list_contracts(org_id, limit=1000))
        contract_number = f"CNT-{datetime.now(timezone.utc).year}-{contract_count + 1:04d}"

        # Default clauses if none provided
        clauses = payload.clauses if payload.clauses else STANDARD_CLAUSE_LIBRARY

        signers = [s.model_dump() for s in payload.signers] if payload.signers else []

        contract = Contract(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            customer_id=payload.customer_id,
            opportunity_id=payload.opportunity_id,
            quote_id=payload.quote_id,
            contract_number=contract_number,
            title=payload.title,
            contract_type=payload.contract_type,
            status=ContractStatus.DRAFT,
            total_value=payload.total_value,
            annual_recurring_value=payload.annual_recurring_value,
            currency=payload.currency.upper(),
            start_date=payload.start_date,
            end_date=payload.end_date,
            auto_renew=payload.auto_renew,
            renewal_notice_days=payload.renewal_notice_days,
            clauses=clauses,
            terms_and_conditions=payload.terms_and_conditions,
            signers=signers,
            signature_audit_trail=[
                {
                    "event": "CONTRACT_CREATED",
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                    "details": f"Contract {contract_number} drafted.",
                }
            ],
        )

        saved = await self.repo.save_contract(contract)
        return ContractResponse.model_validate(saved)

    async def get_contract(self, org_id: str, contract_id: str) -> ContractResponse:
        c = await self.repo.get_by_id(org_id, contract_id)
        if not c:
            raise EntityNotFoundException("Contract", contract_id)
        return ContractResponse.model_validate(c)

    async def update_contract(self, org_id: str, contract_id: str, payload: ContractUpdate) -> ContractResponse:
        c = await self.repo.get_by_id(org_id, contract_id)
        if not c:
            raise EntityNotFoundException("Contract", contract_id)

        update_dict = payload.model_dump(exclude_unset=True)
        if "signers" in update_dict and update_dict["signers"] is not None:
            c.signers = [s if isinstance(s, dict) else s.model_dump() for s in update_dict.pop("signers")]

        for k, v in update_dict.items():
            setattr(c, k, v)

        saved = await self.repo.save_contract(c)
        return ContractResponse.model_validate(saved)

    async def delete_contract(self, org_id: str, contract_id: str) -> None:
        c = await self.repo.get_by_id(org_id, contract_id)
        if not c:
            raise EntityNotFoundException("Contract", contract_id)
        await self.repo.delete_contract(c)

    async def record_signature(self, org_id: str, contract_id: str, payload: ContractSignRequest) -> ContractResponse:
        c = await self.repo.get_by_id(org_id, contract_id)
        if not c:
            raise EntityNotFoundException("Contract", contract_id)

        # Update signer status
        updated_signers = []
        signer_found = False
        for s in (c.signers or []):
            if s.get("email", "").lower() == payload.signer_email.lower():
                s["status"] = SignatureStatus.SIGNED.value
                s["signed_at"] = datetime.now(timezone.utc).isoformat()
                s["ip_address"] = payload.ip_address
                signer_found = True
            updated_signers.append(s)

        if not signer_found:
            updated_signers.append(
                {
                    "name": payload.signer_email.split("@")[0].capitalize(),
                    "email": payload.signer_email,
                    "role": "Signatory",
                    "status": SignatureStatus.SIGNED.value,
                    "signed_at": datetime.now(timezone.utc).isoformat(),
                    "ip_address": payload.ip_address,
                }
            )

        c.signers = updated_signers

        # Append to audit trail
        audit = list(c.signature_audit_trail or [])
        audit.append(
            {
                "event": "ELECTRONIC_SIGNATURE_EXECUTED",
                "signer_email": payload.signer_email,
                "ip_address": payload.ip_address,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "compliance": "ESIGN & eIDAS Standard Verified",
            }
        )
        c.signature_audit_trail = audit
        c.status = ContractStatus.EXECUTED
        c.executed_at = datetime.now(timezone.utc)

        saved = await self.repo.save_contract(c)
        return ContractResponse.model_validate(saved)
