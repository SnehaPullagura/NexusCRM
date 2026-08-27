from typing import Any, Dict, Generic, List, Optional, Sequence, Tuple, Type, TypeVar, Union
from sqlalchemy import Select, delete, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, TenantAccessViolationException
from app.shared.models import Base, TenantMixin
from app.shared.pagination import paginate_query
from app.shared.schemas import PaginationParams, SortOrder

ModelType = TypeVar("ModelType", bound=Base)


class BaseRepository(Generic[ModelType]):
    """Generic async repository providing CRUD and multi-tenant scoping."""

    def __init__(self, model: Type[ModelType], session: AsyncSession):
        self.model = model
        self.session = session

    def _apply_tenant_filter(self, query: Select, organization_id: Optional[str] = None) -> Select:
        """Enforces tenant boundary if the model implements TenantMixin."""
        if issubclass(self.model, TenantMixin) and organization_id:
            return query.where(self.model.organization_id == organization_id)
        return query

    async def get_by_id(self, id: str, organization_id: Optional[str] = None) -> Optional[ModelType]:
        """Retrieves a single entity by ID with tenant verification."""
        query = select(self.model).where(self.model.id == id)
        query = self._apply_tenant_filter(query, organization_id)
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def get_by_id_scoped(self, id: str, organization_id: str) -> Optional[ModelType]:
        """Alias for get_by_id with required organization_id."""
        return await self.get_by_id(id, organization_id)

    async def get_by_id_or_raise(self, id: str, organization_id: Optional[str] = None) -> ModelType:
        """Retrieves entity by ID or raises EntityNotFoundException."""
        entity = await self.get_by_id(id, organization_id)
        if not entity:
            raise EntityNotFoundException(self.model.__name__, id)
        return entity

    async def list_all(self, organization_id: Optional[str] = None) -> Sequence[ModelType]:
        """Retrieves all entities scoped to the tenant."""
        query = select(self.model)
        query = self._apply_tenant_filter(query, organization_id)
        result = await self.session.execute(query)
        return result.scalars().all()

    async def list_paginated(
        self,
        params: PaginationParams,
        organization_id: Optional[str] = None,
        base_query: Optional[Select] = None,
    ) -> Tuple[Sequence[ModelType], int]:
        """Retrieves paginated entities with optional sorting and tenant filter."""
        query = base_query if base_query is not None else select(self.model)
        query = self._apply_tenant_filter(query, organization_id)

        # Dynamic Sorting
        if params.sort_by and hasattr(self.model, params.sort_by):
            col = getattr(self.model, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        elif hasattr(self.model, "created_at"):
            query = query.order_by(getattr(self.model, "created_at").desc())

        return await paginate_query(self.session, query, params)

    async def create(self, entity: ModelType) -> ModelType:
        """Persists a new entity to database."""
        self.session.add(entity)
        await self.session.flush()
        await self.session.refresh(entity)
        return entity

    async def update(self, entity: ModelType, values: Dict[str, Any]) -> ModelType:
        """Updates attributes of an existing entity."""
        for key, value in values.items():
            if hasattr(entity, key) and key != "id":
                setattr(entity, key, value)
        await self.session.flush()
        await self.session.refresh(entity)
        return entity

    async def delete(self, entity: ModelType) -> None:
        """Deletes an entity from database."""
        await self.session.delete(entity)
        await self.session.flush()
