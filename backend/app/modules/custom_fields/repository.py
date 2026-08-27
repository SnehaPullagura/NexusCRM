from typing import Any, Dict, List, Optional
from sqlalchemy import asc, delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.custom_fields.models import CustomFieldDefinition, CustomFieldValue


class CustomFieldRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_definition(self, definition: CustomFieldDefinition) -> CustomFieldDefinition:
        self.session.add(definition)
        await self.session.commit()
        await self.session.refresh(definition)
        return definition

    async def list_definitions(
        self,
        organization_id: str,
        entity_type: Optional[str] = None,
    ) -> List[CustomFieldDefinition]:
        query = (
            select(CustomFieldDefinition)
            .where(
                CustomFieldDefinition.organization_id == organization_id,
                CustomFieldDefinition.is_active == True,
            )
            .order_by(asc(CustomFieldDefinition.sort_order), asc(CustomFieldDefinition.created_at))
        )
        if entity_type:
            query = query.where(CustomFieldDefinition.entity_type == entity_type.upper())

        res = await self.session.execute(query)
        return list(res.scalars().all())

    async def get_definition_by_id(
        self,
        organization_id: str,
        definition_id: str,
    ) -> Optional[CustomFieldDefinition]:
        query = select(CustomFieldDefinition).where(
            CustomFieldDefinition.organization_id == organization_id,
            CustomFieldDefinition.id == definition_id,
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def get_definition_by_key(
        self,
        organization_id: str,
        entity_type: str,
        field_key: str,
    ) -> Optional[CustomFieldDefinition]:
        query = select(CustomFieldDefinition).where(
            CustomFieldDefinition.organization_id == organization_id,
            CustomFieldDefinition.entity_type == entity_type.upper(),
            CustomFieldDefinition.field_key == field_key,
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def update_definition(
        self,
        definition: CustomFieldDefinition,
    ) -> CustomFieldDefinition:
        await self.session.commit()
        await self.session.refresh(definition)
        return definition

    async def delete_definition(
        self,
        definition: CustomFieldDefinition,
    ) -> None:
        await self.session.delete(definition)
        await self.session.commit()

    async def get_values_for_entity(
        self,
        organization_id: str,
        entity_id: str,
    ) -> List[CustomFieldValue]:
        query = select(CustomFieldValue).where(
            CustomFieldValue.organization_id == organization_id,
            CustomFieldValue.entity_id == entity_id,
        )
        res = await self.session.execute(query)
        return list(res.scalars().all())

    async def set_values_for_entity(
        self,
        organization_id: str,
        entity_id: str,
        field_values_to_store: List[CustomFieldValue],
    ) -> None:
        # 1. Clear existing values for entity
        del_stmt = delete(CustomFieldValue).where(
            CustomFieldValue.organization_id == organization_id,
            CustomFieldValue.entity_id == entity_id,
        )
        await self.session.execute(del_stmt)

        # 2. Add new values
        for val in field_values_to_store:
            self.session.add(val)

        await self.session.commit()
