from abc import ABC, abstractmethod
from datetime import datetime, timezone
import logging
from typing import Any, Dict, Optional
from app.modules.workflow_engine.models import WorkflowTriggerType

logger = logging.getLogger("NexusCRM.Workflow.Triggers")


class BaseTrigger(ABC):
    """Abstract base trigger definition for visual workflow orchestrator."""

    def __init__(self, trigger_type: WorkflowTriggerType, config: Dict[str, Any]):
        self.trigger_type = trigger_type
        self.config = config

    @abstractmethod
    def evaluate(self, event_type: str, event_data: Dict[str, Any]) -> bool:
        """Determines if the inbound runtime event matches this trigger's configured conditions."""
        pass


class EntityCreatedTrigger(BaseTrigger):
    def evaluate(self, event_type: str, event_data: Dict[str, Any]) -> bool:
        target_entity = self.config.get("entity_type")
        if not target_entity:
            return True
        incoming_entity = event_data.get("entity_type", "").upper()
        return incoming_entity == target_entity.upper()


class StageChangedTrigger(BaseTrigger):
    def evaluate(self, event_type: str, event_data: Dict[str, Any]) -> bool:
        from_stage = self.config.get("from_stage")
        to_stage = self.config.get("to_stage")

        current_from = event_data.get("previous_stage")
        current_to = event_data.get("new_stage")

        if from_stage and from_stage != current_from:
            return False
        if to_stage and to_stage != current_to:
            return False
        return True


class SLABreachTrigger(BaseTrigger):
    def evaluate(self, event_type: str, event_data: Dict[str, Any]) -> bool:
        threshold_hours = self.config.get("threshold_hours", 24)
        hours_overdue = event_data.get("hours_overdue", 0)
        return hours_overdue >= threshold_hours


class HealthScoreDroppedTrigger(BaseTrigger):
    def evaluate(self, event_type: str, event_data: Dict[str, Any]) -> bool:
        critical_threshold = self.config.get("critical_score", 50)
        score = event_data.get("health_score", 100)
        return score <= critical_threshold


class WebhookReceivedTrigger(BaseTrigger):
    def evaluate(self, event_type: str, event_data: Dict[str, Any]) -> bool:
        expected_topic = self.config.get("topic")
        if not expected_topic:
            return True
        return event_data.get("topic") == expected_topic


class TriggerRegistry:
    @staticmethod
    def create_trigger(trigger_type: WorkflowTriggerType, config: Dict[str, Any]) -> BaseTrigger:
        mapping = {
            WorkflowTriggerType.ENTITY_CREATED: EntityCreatedTrigger,
            WorkflowTriggerType.ENTITY_UPDATED: EntityCreatedTrigger,
            WorkflowTriggerType.STAGE_CHANGED: StageChangedTrigger,
            WorkflowTriggerType.SLA_BREACH: SLABreachTrigger,
            WorkflowTriggerType.HEALTH_SCORE_DROPPED: HealthScoreDroppedTrigger,
            WorkflowTriggerType.WEBHOOK_RECEIVED: WebhookReceivedTrigger,
            WorkflowTriggerType.MANUAL_TRIGGER: EntityCreatedTrigger,
            WorkflowTriggerType.SCHEDULED_CRON: EntityCreatedTrigger,
        }
        cls = mapping.get(trigger_type, EntityCreatedTrigger)
        return cls(trigger_type, config)
