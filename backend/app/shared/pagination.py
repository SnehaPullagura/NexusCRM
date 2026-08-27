from typing import Any, List, Sequence, Tuple, TypeVar
from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.shared.schemas import PaginationParams

T = TypeVar("T")


async def paginate_query(
    session: AsyncSession,
    query: Select,
    params: PaginationParams,
) -> Tuple[Sequence[Any], int]:
    """Applies pagination offset/limit and calculates total item count asynchronously."""
    # Count total matching rows
    count_query = select(func.count()).select_from(query.order_by(None).subquery())
    count_result = await session.execute(count_query)
    total = count_result.scalar_one_or_none() or 0

    # Apply pagination slice
    paged_query = query.offset(params.offset).limit(params.limit)
    result = await session.execute(paged_query)
    items = result.scalars().all()

    return items, total
