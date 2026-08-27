from datetime import datetime, timezone
import re
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import ConflictException, EntityNotFoundException, ValidationException
from app.modules.custom_fields.models import CustomFieldDefinition, CustomFieldType, CustomFieldValue
from app.modules.custom_fields.repository import CustomFieldRepository
from app.modules.custom_fields.schemas import (
    CustomFieldDefinitionCreate,
    CustomFieldDefinitionResponse,
    CustomFieldDefinitionUpdate,
    EntityCustomFieldsResponse,
    SaveCustomFieldsRequest,
)


class CustomFieldService:
    """Dynamic Custom Field Schema Engine & Validation Service."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = CustomFieldRepository(session)

    async def create_field_definition(
        self,
        organization_id: str,
        payload: CustomFieldDefinitionCreate,
    ) -> CustomFieldDefinitionResponse:
        existing = await self.repo.get_definition_by_key(
            organization_id=organization_id,
            entity_type=payload.entity_type,
            field_key=payload.field_key,
        )
        if existing:
            raise ConflictException(f"Custom field '{payload.field_key}' already exists for {payload.entity_type}.")

        defn = CustomFieldDefinition(
            organization_id=organization_id,
            entity_type=payload.entity_type.upper(),
            field_key=payload.field_key.lower().strip(),
            label=payload.label.strip(),
            field_type=payload.field_type,
            description=payload.description,
            placeholder=payload.placeholder,
            is_required=payload.is_required,
            default_value=payload.default_value,
            options=payload.options,
            validation_regex=payload.validation_regex,
            min_value=payload.min_value,
            max_value=payload.max_value,
            sort_order=payload.sort_order,
            is_active=True,
        )
        saved = await self.repo.create_definition(defn)
        return CustomFieldDefinitionResponse.model_validate(saved)

    async def list_field_definitions(
        self,
        organization_id: str,
        entity_type: Optional[str] = None,
    ) -> List[CustomFieldDefinitionResponse]:
        defns = await self.repo.list_definitions(organization_id=organization_id, entity_type=entity_type)
        return [CustomFieldDefinitionResponse.model_validate(d) for d in defns]

    async def update_field_definition(
        self,
        organization_id: str,
        definition_id: str,
        payload: CustomFieldDefinitionUpdate,
    ) -> CustomFieldDefinitionResponse:
        defn = await self.repo.get_definition_by_id(organization_id, definition_id)
        if not defn:
            raise EntityNotFoundException("CustomFieldDefinition", definition_id)

        update_dict = payload.model_dump(exclude_unset=True)
        for key, val in update_dict.items():
            setattr(defn, key, val)

        saved = await self.repo.update_definition(defn)
        return CustomFieldDefinitionResponse.model_validate(saved)

    async def delete_field_definition(
        self,
        organization_id: str,
        definition_id: str,
    ) -> None:
        defn = await self.repo.get_definition_by_id(organization_id, definition_id)
        if not defn:
            raise EntityNotFoundException("CustomFieldDefinition", definition_id)
        await self.repo.delete_definition(defn)

    async def get_entity_custom_fields(
        self,
        organization_id: str,
        entity_type: str,
        entity_id: str,
    ) -> EntityCustomFieldsResponse:
        definitions = await self.repo.list_definitions(organization_id=organization_id, entity_type=entity_type)
        values_records = await self.repo.get_values_for_entity(organization_id=organization_id, entity_id=entity_id)

        # Map field_id -> value
        field_id_to_defn = {d.id: d for d in definitions}
        values_map: Dict[str, Any] = {}

        for rec in values_records:
            defn = field_id_to_defn.get(rec.field_id)
            if not defn:
                continue

            if defn.field_type in (CustomFieldType.NUMBER, CustomFieldType.CURRENCY):
                val = rec.value_number
            elif defn.field_type == CustomFieldType.DATE:
                val = rec.value_date.isoformat() if rec.value_date else None
            elif defn.field_type == CustomFieldType.MULTI_SELECT:
                val = rec.value_json
            elif defn.field_type == CustomFieldType.BOOLEAN:
                val = rec.value_text == "true" if rec.value_text is not None else None
            else:
                val = rec.value_text

            values_map[defn.field_key] = val

        # Provide defaults for missing fields
        for d in definitions:
            if d.field_key not in values_map and d.default_value is not None:
                values_map[d.field_key] = d.default_value

        return EntityCustomFieldsResponse(
            entity_type=entity_type.upper(),
            entity_id=entity_id,
            definitions=[CustomFieldDefinitionResponse.model_validate(d) for d in definitions],
            values=values_map,
        )

    async def save_entity_custom_fields(
        self,
        organization_id: str,
        entity_type: str,
        entity_id: str,
        payload: SaveCustomFieldsRequest,
    ) -> EntityCustomFieldsResponse:
        definitions = await self.repo.list_definitions(organization_id=organization_id, entity_type=entity_type)
        defns_by_key = {d.field_key: d for d in definitions}

        values_to_store: List[CustomFieldValue] = []

        for key, raw_val in payload.values.items():
            defn = defns_by_key.get(key)
            if not defn:
                continue  # ignore undefined keys

            # 1. Required Check
            if defn.is_required and (raw_val is None or str(raw_val).strip() == ""):
                raise ValidationException(f"Custom field '{defn.label}' is required.")

            if raw_val is None or str(raw_val).strip() == "":
                continue

            val_record = CustomFieldValue(
                organization_id=organization_id,
                field_id=defn.id,
                entity_id=entity_id,
            )

            # 2. Type-specific validation and assignment
            if defn.field_type in (CustomFieldType.NUMBER, CustomFieldType.CURRENCY):
                try:
                    num_val = float(raw_val)
                    if defn.min_value is not None and num_val < defn.min_value:
                        raise ValidationException(f"Field '{defn.label}' must be >= {defn.min_value}.")
                    if defn.max_value is not None and num_val > defn.max_value:
                        raise ValidationException(f"Field '{defn.label}' must be <= {defn.max_value}.")
                    val_record.value_number = num_val
                except ValueError:
                    raise ValidationException(f"Field '{defn.label}' must be a valid number.")

            elif defn.field_type == CustomFieldType.SELECT:
                str_val = str(raw_val)
                if defn.options and str_val not in defn.options:
                    raise ValidationException(f"Value '{str_val}' is not an allowed option for '{defn.label}'.")
                val_record.value_text = str_val

            elif defn.field_type == CustomFieldType.MULTI_SELECT:
                if not isinstance(raw_val, list):
                    raise ValidationException(f"Field '{defn.label}' requires a list of selected options.")
                if defn.options:
                    for item in raw_val:
                        if item not in defn.options:
                            raise ValidationException(f"Option '{item}' is not valid for '{defn.label}'.")
                val_record.value_json = raw_val

            elif defn.field_type == CustomFieldType.BOOLEAN:
                val_record.value_text = "true" if raw_val in (True, "true", "True", 1, "1") else "false"

            elif defn.field_type == CustomFieldType.DATE:
                try:
                    if isinstance(raw_val, datetime):
                        val_record.value_date = raw_val
                    else:
                        val_record.value_date = datetime.fromisoformat(str(raw_val))
                except Exception:
                    raise ValidationException(f"Field '{defn.label}' must be a valid ISO date/datetime.")

            else:  # TEXT, URL, EMAIL, PHONE
                str_val = str(raw_val)
                if defn.validation_regex:
                    if not re.match(defn.validation_regex, str_val):
                        raise ValidationException(f"Field '{defn.label}' failed format validation.")
                val_record.value_text = str_val

            values_to_store.append(val_record)

        await self.repo.set_values_for_entity(
            organization_id=organization_id,
            entity_id=entity_id,
            field_values_to_store=values_to_store,
        )

        return await self.get_entity_custom_fields(
            organization_id=organization_id,
            entity_type=entity_type,
            entity_id=entity_id,
        )
