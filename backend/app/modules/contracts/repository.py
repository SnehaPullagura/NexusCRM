from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.contracts.models import Contract, ContractStatus


class ContractRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(self, org_id: str, contract_id: str) -> Optional[Contract]:
        stmt = select(Contract).where(
            Contract.organization_id == org_id,
            Contract.id == contract_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def get_by_number(self, org_id: str, contract_number: str) -> Optional[Contract]:
        stmt = select(Contract).where(
            Contract.organization_id == org_id,
            Contract.contract_number == contract_number,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def list_contracts(
        self,
        org_id: str,
        customer_id: Optional[str] = None,
        status: Optional[ContractStatus] = None,
        limit: int = 50,
    ) -> List[Contract]:
        stmt = select(Contract).where(Contract.organization_id == org_id)
        if customer_id:
            stmt = stmt.where(Contract.customer_id == customer_id)
        if status:
            stmt = stmt.where(Contract.status == status)
        stmt = stmt.order_by(desc(Contract.created_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_contract(self, contract: Contract) -> Contract:
        self.session.add(contract)
        await self.session.commit()
        await self.session.refresh(contract)
        return contract

    async def delete_contract(self, contract: Contract) -> None:
        await self.session.delete(contract)
        await self.session.commit()
