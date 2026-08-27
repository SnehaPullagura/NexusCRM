from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.integrations.models import IntegrationProvider, IntegrationStatus, SyncDirection


class IntegrationConfigBase(BaseModel):
    name: str = Field(..., max_length=255)
    provider: IntegrationProvider
    sync_direction: SyncDirection = SyncDirection.BIDIRECTIONAL
    sync_frequency_minutes: int = Field(default=15, ge=1, le=1440)
    field_mappings: Dict[str, Any] = Field(default_factory=dict)
    settings: Dict[str, Any] = Field(default_factory=dict)


class IntegrationConnectRequest(BaseModel):
    provider: IntegrationProvider
    name: Optional[str] = None
    api_key: Optional[str] = None
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None
    webhook_secret: Optional[str] = None
    instance_url: Optional[str] = None
    sync_direction: SyncDirection = SyncDirection.BIDIRECTIONAL
    settings: Dict[str, Any] = Field(default_factory=dict)
    field_mappings: Dict[str, Any] = Field(default_factory=dict)


class IntegrationUpdateRequest(BaseModel):
    name: Optional[str] = None
    status: Optional[IntegrationStatus] = None
    api_key: Optional[str] = None
    access_token: Optional[str] = None
    instance_url: Optional[str] = None
    sync_direction: Optional[SyncDirection] = None
    sync_frequency_minutes: Optional[int] = None
    field_mappings: Optional[Dict[str, Any]] = None
    settings: Optional[Dict[str, Any]] = None


class IntegrationConfigResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    provider: IntegrationProvider
    name: str
    status: IntegrationStatus
    instance_url: Optional[str] = None
    sync_direction: SyncDirection
    sync_frequency_minutes: int
    field_mappings: Dict[str, Any]
    settings: Dict[str, Any]
    last_synced_at: Optional[datetime] = None
    last_error_message: Optional[str] = None
    total_sync_count: int
    created_at: datetime
    updated_at: datetime


class IntegrationSyncLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    config_id: str
    organization_id: str
    provider: IntegrationProvider
    sync_type: str
    records_synced: int
    records_failed: int
    duration_ms: int
    status: str
    error_summary: Optional[str] = None
    details: Dict[str, Any]
    created_at: datetime


class TriggerSyncRequest(BaseModel):
    entity_types: Optional[List[str]] = None
    dry_run: bool = False
    full_resync: bool = False


class TriggerSyncResponse(BaseModel):
    sync_id: str
    provider: IntegrationProvider
    status: str
    records_processed: int
    duration_ms: int
    details: Dict[str, Any]


class IntegrationDirectoryItem(BaseModel):
    provider: IntegrationProvider
    name: str
    category: str
    description: str
    icon_name: str
    is_connected: bool
    status: IntegrationStatus
    config_id: Optional[str] = None
    last_synced_at: Optional[datetime] = None
    supported_sync_directions: List[SyncDirection]
    features: List[str]
    setup_guide_url: str
