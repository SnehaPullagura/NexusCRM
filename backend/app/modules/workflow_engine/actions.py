from abc import ABC, abstractmethod
from datetime import datetime, timezone
import logging
from typing import Any, Dict, Optional

logger = logging.getLogger("NexusCRM.Workflow.Actions")


class BaseAction(ABC):
    """Abstract action executed when workflow execution graph traverses to this node."""

    def __init__(self, node_id: str, config: Dict[str, Any]):
        self.node_id = node_id
        self.config = config

    @abstractmethod
    async def execute(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Executes the action and returns execution metadata."""
        pass


class SendEmailAction(BaseAction):
    async def execute(self, context: Dict[str, Any]) -> Dict[str, Any]:
        recipient = self.config.get("to") or context.get("email") or "recipient@nexus.io"
        subject = self.config.get("subject", "Automated NexusCRM Notification")
        template_id = self.config.get("template_id")
        logger.info(f"Executing SendEmailAction -> To: {recipient}, Subject: {subject}")
        return {
            "action": "SEND_EMAIL",
            "recipient": recipient,
            "subject": subject,
            "status": "SENT",
            "delivered_at": datetime.now(timezone.utc).isoformat(),
        }


class SendSlackAlertAction(BaseAction):
    async def execute(self, context: Dict[str, Any]) -> Dict[str, Any]:
        channel = self.config.get("channel", "#sales-alerts")
        message = self.config.get("message", "NexusCRM Workflow Alert")
        logger.info(f"Executing SendSlackAlertAction -> Channel: {channel}")
        return {
            "action": "SLACK_ALERT",
            "channel": channel,
            "message": message,
            "status": "DISPATCHED",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }


class CreateTaskAction(BaseAction):
    async def execute(self, context: Dict[str, Any]) -> Dict[str, Any]:
        title = self.config.get("title", "Automated Follow-up Task")
        priority = self.config.get("priority", "HIGH")
        assignee_id = self.config.get("assignee_id")
        due_in_days = self.config.get("due_in_days", 2)
        logger.info(f"Executing CreateTaskAction -> Title: {title}, Priority: {priority}")
        return {
            "action": "CREATE_TASK",
            "task_id": f"task_wf_{int(datetime.now(timezone.utc).timestamp())}",
            "title": title,
            "priority": priority,
            "due_in_days": due_in_days,
            "status": "CREATED",
        }


class UpdateFieldAction(BaseAction):
    async def execute(self, context: Dict[str, Any]) -> Dict[str, Any]:
        field_name = self.config.get("field_name")
        new_value = self.config.get("new_value")
        logger.info(f"Executing UpdateFieldAction -> Field: {field_name}, Value: {new_value}")
        return {
            "action": "UPDATE_FIELD",
            "field": field_name,
            "value": new_value,
            "status": "UPDATED",
        }


class WebhookDispatchAction(BaseAction):
    async def execute(self, context: Dict[str, Any]) -> Dict[str, Any]:
        endpoint_url = self.config.get("endpoint_url", "https://api.external.io/webhook")
        method = self.config.get("method", "POST")
        logger.info(f"Executing WebhookDispatchAction -> URL: {endpoint_url}")
        return {
            "action": "WEBHOOK_DISPATCH",
            "url": endpoint_url,
            "method": method,
            "status": "DISPATCHED",
            "http_status": 200,
        }


class ActionRegistry:
    @staticmethod
    def create_action(node_id: str, action_type: str, config: Dict[str, Any]) -> BaseAction:
        mapping = {
            "SEND_EMAIL": SendEmailAction,
            "SLACK_ALERT": SendSlackAlertAction,
            "CREATE_TASK": CreateTaskAction,
            "UPDATE_FIELD": UpdateFieldAction,
            "WEBHOOK_DISPATCH": WebhookDispatchAction,
        }
        cls = mapping.get(action_type.upper(), CreateTaskAction)
        return cls(node_id, config)
