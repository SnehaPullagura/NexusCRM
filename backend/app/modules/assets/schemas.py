from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.assets.models import AssetStatus, LicenseTier


class CustomerAssetCreate(BaseModel):
    customer_id: str
    product_id: str
    asset_name: str = Field(..., max_length=255)
    license_tier: LicenseTier = LicenseTier.ENTERPRISE_PLATINUM
    seat_count: int = Field(default=10, ge=1)
    expires_at: Optional[datetime] = None
    entitlements: Dict[str, Any] = Field(default_factory=dict)


class CustomerAssetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    customer_id: str
    product_id: str
    asset_name: str
    serial_number: str
    license_key: str
    status: AssetStatus
    license_tier: LicenseTier
    seat_count: int
    provisioned_at: datetime
    expires_at: Optional[datetime] = None
    entitlements: Dict[str, Any]
    usage_counters: Dict[str, int]
    created_at: datetime
    updated_at: datetime


class LicenseVerificationResult(BaseModel):
    is_valid: bool
    status: str
    license_tier: str
    seat_count: int
    days_until_expiration: Optional[int] = None
    entitlements: Dict[str, Any]
