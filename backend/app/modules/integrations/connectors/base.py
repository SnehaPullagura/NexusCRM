from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional
from app.modules.integrations.models import IntegrationConfig, IntegrationProvider, SyncDirection


class BaseConnector(ABC):
    """Abstract base class for all enterprise third-party SaaS connectors."""

    def __init__(self, config: IntegrationConfig):
        self.config = config
        self.provider = config.provider
        self.settings = config.settings or {}
        self.field_mappings = config.field_mappings or {}

    @abstractmethod
    async def test_connection(self) -> Dict[str, Any]:
        """Validate API credentials and ping remote service."""
        pass

    @abstractmethod
    async def sync_inbound(self, entity_types: Optional[List[str]] = None) -> Dict[str, Any]:
        """Pull remote records into NexusCRM format."""
        pass

    @abstractmethod
    async def sync_outbound(self, entity_types: Optional[List[str]] = None) -> Dict[str, Any]:
        """Push NexusCRM updates to remote provider."""
        pass

    @abstractmethod
    async def handle_webhook(self, event_type: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Process inbound webhook callbacks."""
        pass

    def map_remote_to_local(self, remote_record: Dict[str, Any], entity_type: str) -> Dict[str, Any]:
        """Transform remote provider payload using configured field mappings."""
        local_record: Dict[str, Any] = {}
        mapping = self.field_mappings.get(entity_type, {})
        for local_field, remote_field in mapping.items():
            if remote_field in remote_record:
                local_record[local_field] = remote_record[remote_field]
        return local_record

    def map_local_to_remote(self, local_record: Dict[str, Any], entity_type: str) -> Dict[str, Any]:
        """Transform NexusCRM entity payload into remote schema."""
        remote_record: Dict[str, Any] = {}
        mapping = self.field_mappings.get(entity_type, {})
        for local_field, remote_field in mapping.items():
            if local_field in local_record:
                remote_record[remote_field] = local_record[local_field]
        return remote_record
