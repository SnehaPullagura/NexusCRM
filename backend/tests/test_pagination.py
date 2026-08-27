import pytest
from sqlalchemy import Column, Integer, String, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.shared.models import Base, TimestampMixin, UUIDPrimaryKeyMixin
from app.shared.pagination import paginate_query
from app.shared.schemas import PaginationParams, SortOrder


class SampleItem(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "test_sample_items"
    name = Column(String(50), nullable=False)
    score = Column(Integer, default=0)


@pytest.mark.asyncio
async def test_pagination_helper(db_session: AsyncSession):
    # Seed 25 items
    for i in range(25):
        db_session.add(SampleItem(name=f"Item {i:02d}", score=i * 10))
    await db_session.flush()

    # Query page 1 (size 10)
    params_p1 = PaginationParams(page=1, page_size=10)
    query = select(SampleItem)
    items, total = await paginate_query(db_session, query, params_p1)

    assert total == 25
    assert len(items) == 10

    # Query page 3 (size 10) -> should have 5 items
    params_p3 = PaginationParams(page=3, page_size=10)
    items_p3, total_p3 = await paginate_query(db_session, query, params_p3)

    assert total_p3 == 25
    assert len(items_p3) == 5
