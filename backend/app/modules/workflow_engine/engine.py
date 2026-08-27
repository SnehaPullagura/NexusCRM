import time
import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from app.modules.workflow_engine.actions import ActionRegistry
from app.modules.workflow_engine.evaluators import ConditionEvaluator
from app.modules.workflow_engine.models import (
    WorkflowDefinition,
    WorkflowExecution,
    WorkflowExecutionStatus,
    WorkflowStatus,
)
from app.modules.workflow_engine.triggers import TriggerRegistry

logger = logging.getLogger("NexusCRM.Workflow.Engine")


class WorkflowExecutionEngine:
    """
    Visual Directed Acyclic Graph (DAG) Execution Engine for NexusCRM Workflows.
    Performs topological node traversal, conditional branching, and action dispatching.
    """

    def __init__(self, workflow: WorkflowDefinition):
        self.workflow = workflow
        self.nodes = {n["id"]: n for n in (workflow.nodes or [])}
        self.edges = workflow.edges or []
        self._adjacency_map = self._build_adjacency()

    def _build_adjacency(self) -> Dict[str, List[Dict[str, Any]]]:
        adj: Dict[str, List[Dict[str, Any]]] = {}
        for edge in self.edges:
            src = edge.get("source")
            tgt = edge.get("target")
            label = edge.get("label", "default")
            if src not in adj:
                adj[src] = []
            adj[src].append({"target": tgt, "label": label})
        return adj

    def find_trigger_node(self) -> Optional[Dict[str, Any]]:
        for n in self.nodes.values():
            data = n.get("data", {})
            if data.get("node_type", "").upper() == "TRIGGER" or n.get("type", "").upper() == "TRIGGER":
                return n
        return next(iter(self.nodes.values()), None) if self.nodes else None

    async def execute(self, event_type: str, payload: Dict[str, Any], dry_run: bool = False) -> WorkflowExecution:
        t0 = time.time()
        execution_id = str(uuid.uuid4())
        logs: List[Dict[str, Any]] = []
        steps_completed = 0

        execution = WorkflowExecution(
            id=execution_id,
            workflow_id=self.workflow.id,
            organization_id=self.workflow.organization_id,
            status=WorkflowExecutionStatus.RUNNING,
            trigger_event=event_type,
            trigger_payload=payload,
            execution_log=[],
            total_steps=len(self.nodes),
        )

        # 1. Trigger Check
        trigger = TriggerRegistry.create_trigger(self.workflow.trigger_type, self.workflow.trigger_config or {})
        if not trigger.evaluate(event_type, payload):
            execution.status = WorkflowExecutionStatus.COMPLETED
            execution.error_message = "Trigger criteria not satisfied for this runtime event."
            execution.duration_ms = int((time.time() - t0) * 1000)
            execution.completed_at = datetime.now(timezone.utc)
            return execution

        # 2. Graph Traversal
        start_node = self.find_trigger_node()
        if not start_node:
            execution.status = WorkflowExecutionStatus.COMPLETED
            execution.error_message = "No trigger entry node discovered in workflow graph."
            return execution

        current_nodes = [start_node["id"]]
        visited = set()
        context = dict(payload)

        while current_nodes:
            next_nodes = []
            for node_id in current_nodes:
                if node_id in visited or node_id not in self.nodes:
                    continue
                visited.add(node_id)

                node = self.nodes[node_id]
                node_data = node.get("data", {})
                node_type = node_data.get("node_type", "ACTION").upper()
                node_label = node_data.get("label", node_id)
                node_config = node_data.get("config", {})

                step_log: Dict[str, Any] = {
                    "node_id": node_id,
                    "label": node_label,
                    "node_type": node_type,
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }

                if node_type == "TRIGGER":
                    step_log["status"] = "PASSED"
                    step_log["details"] = "Trigger node evaluated positive."
                    steps_completed += 1
                    # Enqueue child nodes
                    for edge_target in self._adjacency_map.get(node_id, []):
                        next_nodes.append(edge_target["target"])

                elif node_type == "CONDITION":
                    is_met = ConditionEvaluator.evaluate_node_conditions(node_config, context)
                    step_log["status"] = "BRANCH_TRUE" if is_met else "BRANCH_FALSE"
                    step_log["condition_met"] = is_met
                    steps_completed += 1

                    # Follow true/false edge branches
                    target_handle = "true" if is_met else "false"
                    for edge_target in self._adjacency_map.get(node_id, []):
                        edge_label = str(edge_target.get("label", "")).lower()
                        if edge_label == target_handle or (not edge_label and is_met):
                            next_nodes.append(edge_target["target"])

                elif node_type == "ACTION":
                    action_type = node_config.get("action_type", "CREATE_TASK")
                    action = ActionRegistry.create_action(node_id, action_type, node_config)
                    if not dry_run:
                        action_res = await action.execute(context)
                    else:
                        action_res = {"dry_run": True, "action": action_type, "status": "SIMULATED"}

                    step_log["status"] = "EXECUTED"
                    step_log["result"] = action_res
                    steps_completed += 1

                    # Propagate to downstream actions
                    for edge_target in self._adjacency_map.get(node_id, []):
                        next_nodes.append(edge_target["target"])

                elif node_type == "DELAY":
                    delay_minutes = node_config.get("delay_minutes", 15)
                    step_log["status"] = "SCHEDULED"
                    step_log["delay_minutes"] = delay_minutes
                    steps_completed += 1
                    for edge_target in self._adjacency_map.get(node_id, []):
                        next_nodes.append(edge_target["target"])

                logs.append(step_log)

            current_nodes = next_nodes

        execution.status = WorkflowExecutionStatus.COMPLETED
        execution.steps_completed = steps_completed
        execution.execution_log = logs
        execution.duration_ms = int((time.time() - t0) * 1000)
        execution.completed_at = datetime.now(timezone.utc)
        return execution
