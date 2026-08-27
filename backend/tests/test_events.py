import pytest
from dataclasses import dataclass
from app.shared.events import DomainEvent, EventDispatcher


@dataclass
class UserCreatedEvent(DomainEvent):
    user_email: str = ""


@pytest.mark.asyncio
async def test_event_dispatcher():
    EventDispatcher.clear_handlers()
    received_events = []

    async def handle_user_created(event: DomainEvent):
        if isinstance(event, UserCreatedEvent):
            received_events.append(event.user_email)

    EventDispatcher.register(UserCreatedEvent, handle_user_created)

    event = UserCreatedEvent(user_email="test@nexuscrm.io", organization_id="org-123")
    await EventDispatcher.dispatch(event)

    assert len(received_events) == 1
    assert received_events[0] == "test@nexuscrm.io"
    assert event.event_name == "UserCreatedEvent"


@pytest.mark.asyncio
async def test_event_dispatcher_multiple_handlers():
    EventDispatcher.clear_handlers()
    results = {"h1": False, "h2": False}

    async def handler_one(event: DomainEvent):
        results["h1"] = True

    async def handler_two(event: DomainEvent):
        results["h2"] = True

    EventDispatcher.register(UserCreatedEvent, handler_one)
    EventDispatcher.register(UserCreatedEvent, handler_two)

    await EventDispatcher.dispatch(UserCreatedEvent(user_email="multi@nexuscrm.io"))

    assert results["h1"] is True
    assert results["h2"] is True
