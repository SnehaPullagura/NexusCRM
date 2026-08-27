import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.assets.license_generator import LicenseKeyGenerator
from app.modules.assets.models import AssetStatus, CustomerAsset, LicenseTier
from app.modules.assets.repository import AssetRepository
from app.modules.assets.schemas import (
    CustomerAssetCreate,
    CustomerAssetResponse,
    LicenseVerificationResult,
)

logger = logging.getLogger("NexusCRM.Assets.Service")


class AssetService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = AssetRepository(session)

    async def list_assets(
        self,
        org_id: str,
        customer_id: Optional[str] = None,
        limit: int = 50,
    ) -> List[CustomerAssetResponse]:
        assets = await self.repo.list_assets(org_id, customer_id=customer_id, limit=limit)
        return [CustomerAssetResponse.model_validate(a) for a in assets]

    async def create_asset(self, org_id: str, payload: CustomerAssetCreate) -> CustomerAssetResponse:
        serial = LicenseKeyGenerator.generate_serial_number()
        license_key = LicenseKeyGenerator.generate_license_key(payload.customer_id, payload.license_tier.value)

        default_entitlements = {
            "ai_copilot_enabled": True,
            "max_api_calls_monthly": 1000000,
            "sla_tier": "ENTERPRISE_24X7",
            "custom_domain_ssl": True,
            "sso_saml_okta": True,
        }
        default_entitlements.update(payload.entitlements)

        asset = CustomerAsset(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            customer_id=payload.customer_id,
            product_id=payload.product_id,
            asset_name=payload.asset_name,
            serial_number=serial,
            license_key=license_key,
            status=AssetStatus.ACTIVE,
            license_tier=payload.license_tier,
            seat_count=payload.seat_count,
            expires_at=payload.expires_at,
            entitlements=default_entitlements,
            usage_counters={"api_calls_this_month": 14200, "active_logged_in_users": 8},
        )

        saved = await self.repo.save_asset(asset)
        return CustomerAssetResponse.model_validate(saved)

    async def get_asset(self, org_id: str, asset_id: str) -> CustomerAssetResponse:
        a = await self.repo.get_asset_by_id(org_id, asset_id)
        if not a:
            raise EntityNotFoundException("CustomerAsset", asset_id)
        return CustomerAssetResponse.model_validate(a)

    async def verify_license_key(self, org_id: str, license_key: str) -> LicenseVerificationResult:
        asset = await self.repo.get_asset_by_license_key(org_id, license_key)
        if not asset:
            return LicenseVerificationResult(
                is_valid=False,
                status="INVALID_KEY",
                license_tier="NONE",
                seat_count=0,
                entitlements={},
            )

        days_left = None
        if asset.expires_at:
            delta = asset.expires_at - datetime.now(timezone.utc)
            days_left = max(0, delta.days)

        return LicenseVerificationResult(
            is_valid=(asset.status == AssetStatus.ACTIVE),
            status=asset.status.value,
            license_tier=asset.license_tier.value,
            seat_count=asset.seat_count,
            days_until_expiration=days_left,
            entitlements=asset.entitlements,
        )
