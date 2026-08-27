import re
from typing import Any, Dict, List, Optional


class ConditionEvaluator:
    """
    Evaluates rule criteria on visual condition nodes within the workflow execution pipeline.
    Supports equality, numerical comparisons, regex, containment, and logical conjunctions.
    """

    @staticmethod
    def evaluate_rule(field_value: Any, operator: str, target_value: Any) -> bool:
        op = operator.upper()

        if op in ("EQUALS", "==", "IS"):
            return str(field_value).strip().lower() == str(target_value).strip().lower()

        if op in ("NOT_EQUALS", "!=", "IS_NOT"):
            return str(field_value).strip().lower() != str(target_value).strip().lower()

        if op in ("GREATER_THAN", ">", "GT"):
            try:
                return float(field_value) > float(target_value)
            except (ValueError, TypeError):
                return False

        if op in ("GREATER_THAN_OR_EQUAL", ">=", "GTE"):
            try:
                return float(field_value) >= float(target_value)
            except (ValueError, TypeError):
                return False

        if op in ("LESS_THAN", "<", "LT"):
            try:
                return float(field_value) < float(target_value)
            except (ValueError, TypeError):
                return False

        if op in ("LESS_THAN_OR_EQUAL", "<=", "LTE"):
            try:
                return float(field_value) <= float(target_value)
            except (ValueError, TypeError):
                return False

        if op in ("CONTAINS", "INCLUDES"):
            return str(target_value).lower() in str(field_value).lower()

        if op in ("NOT_CONTAINS", "EXCLUDES"):
            return str(target_value).lower() not in str(field_value).lower()

        if op in ("STARTS_WITH", "PREFIX"):
            return str(field_value).lower().startswith(str(target_value).lower())

        if op in ("ENDS_WITH", "SUFFIX"):
            return str(field_value).lower().endswith(str(target_value).lower())

        if op in ("REGEX", "MATCHES"):
            try:
                return bool(re.search(str(target_value), str(field_value)))
            except re.error:
                return False

        if op in ("IS_EMPTY", "IS_NULL"):
            return field_value is None or str(field_value).strip() == ""

        if op in ("IS_NOT_EMPTY", "IS_NOT_NULL"):
            return field_value is not None and str(field_value).strip() != ""

        return False

    @classmethod
    def evaluate_node_conditions(cls, node_config: Dict[str, Any], context_data: Dict[str, Any]) -> bool:
        rules = node_config.get("rules", [])
        logic = node_config.get("logical_operator", "AND").upper()

        if not rules:
            return True

        results = []
        for rule in rules:
            field_name = rule.get("field")
            operator = rule.get("operator", "EQUALS")
            target = rule.get("value")

            # Extract nested field if formatted with dot notation
            val = cls._extract_field_value(field_name, context_data)
            res = cls.evaluate_rule(val, operator, target)
            results.append(res)

        if logic == "OR":
            return any(results)
        return all(results)

    @classmethod
    def _extract_field_value(cls, field_path: str, data: Dict[str, Any]) -> Any:
        if not field_path:
            return None
        parts = field_path.split(".")
        current = data
        for p in parts:
            if isinstance(current, dict):
                current = current.get(p)
            else:
                return None
        return current
