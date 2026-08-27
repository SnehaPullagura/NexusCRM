from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.assets.models import CustomerAsset


class AssetRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_assets(
        self,
        org_id: str,
        customer_id: Optional[str] = None,
        limit: int = 50,
    ) -> List[CustomerAsset]:
        stmt = select(CustomerAsset).where(CustomerAsset.organization_id == org_id)
        if customer_id:
            stmt = stmt.where(CustomerAsset.customer_id == customer_id)
        stmt = stmt.order_by(desc(CustomerAsset.created_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_asset_by_id(self, org_id: str, asset_id: str) -> Optional[CustomerAsset]:
        stmt = select(CustomerAsset).where(
            CustomerAsset.organization_id == org_id,
            CustomerAsset.id == asset_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def get_asset_by_license_key(self, org_id: str, key: str) -> Optional[CustomerAsset]:
        stmt = select(CustomerAsset).where(
            CustomerAsset.organization_id == org_id,
            CustomerAsset.license_key == key,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_asset(self, asset: CustomerAsset) -> CustomerAsset:
        self.session.add(asset)
        await self.session.commit()
        await self.session.refresh(asset)
        return asset

    async def delete_asset(self, asset: CustomerAsset) -> None:
        await self.session.delete(asset)
        await self.session.commit()
