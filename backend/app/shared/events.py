import asyncio
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Callable, Coroutine, Dict, List, Type, TypeVar
import uuid
from app.core.logging import logger


@dataclass
class DomainEvent:
    """Base class for all internal domain events."""

    event_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    occurred_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    organization_id: str = ""
    event_name: str = ""

    def __post_init__(self):
        if not self.event_name:
            self.event_name = self.__class__.__name__


EventHandler = Callable[[DomainEvent], Coroutine[Any, Any, None]]
EventType = TypeVar("EventType", bound=DomainEvent)


class EventDispatcher:
    """In-process asynchronous event bus for loosely coupled domain workflows."""

    _handlers: Dict[Type[DomainEvent], List[EventHandler]] = {}

    @classmethod
    def register(cls, event_type: Type[EventType], handler: EventHandler) -> None:
        """Registers an asynchronous event handler for a specific event type."""
        if event_type not in cls._handlers:
            cls._handlers[event_type] = []
        if handler not in cls._handlers[event_type]:
            cls._handlers[event_type].append(handler)
            logger.debug(f"Registered event handler {handler.__name__} for {event_type.__name__}")

    @classmethod
    async def dispatch(cls, event: DomainEvent) -> None:
        """Dispatches an event to all registered handlers concurrently."""
        event_type = type(event)
        handlers = cls._handlers.get(event_type, [])
        if not handlers:
            logger.debug(f"No handlers registered for event {event.event_name}")
            return

        logger.info(f"Dispatching domain event: {event.event_name} (ID: {event.event_id})")
        tasks = []
        for handler in handlers:
            tasks.append(cls._safe_execute(handler, event))
        
        await asyncio.gather(*tasks, return_exceptions=True)

    @classmethod
    def dispatch_background(cls, event: DomainEvent) -> None:
        """Dispatches event in a background asyncio task without awaiting."""
        try:
            loop = asyncio.get_running_loop()
            loop.create_task(cls.dispatch(event))
        except RuntimeError:
            # Fallback if no running loop in current thread
            asyncio.run(cls.dispatch(event))

    @staticmethod
    async def _safe_execute(handler: EventHandler, event: DomainEvent) -> None:
        """Executes handler with exception isolation to prevent event bus crashes."""
        try:
            await handler(event)
        except Exception as e:
            logger.error(f"Error in event handler {handler.__name__} processing {event.event_name}: {e}", exc_info=True)

    @classmethod
    def clear_handlers(cls) -> None:
        """Clears registered handlers (useful in unit testing)."""
        cls._handlers.clear()
