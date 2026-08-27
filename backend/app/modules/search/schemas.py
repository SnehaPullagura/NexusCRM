import enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class SearchEntityType(str, enum.Enum):
    ALL = "ALL"
    CUSTOMERS = "CUSTOMERS"
    CONTACTS = "CONTACTS"
    LEADS = "LEADS"
    OPPORTUNITIES = "OPPORTUNITIES"
    QUOTES = "QUOTES"
    INVOICES = "INVOICES"
    TASKS = "TASKS"
    PRODUCTS = "PRODUCTS"


class SearchResultItem(BaseModel):
    id: str
    entity_type: str  # CUSTOMER, CONTACT, LEAD, OPPORTUNITY, QUOTE, INVOICE, TASK, PRODUCT
    title: str
    subtitle: Optional[str] = None
    description: Optional[str] = None
    url: str
    badge: Optional[str] = None
    badge_color: Optional[str] = None
    score: float = 1.0
    metadata: Optional[Dict[str, Any]] = None

    model_config = ConfigDict(from_attributes=True)


class SearchResponse(BaseModel):
    query: str
    total_results: int
    entity_counts: Dict[str, int]
    results: List[SearchResultItem]


class QuickCommand(BaseModel):
    id: str
    label: str
    category: str  # "Navigation" | "Quick Actions"
    shortcut: Optional[str] = None
    icon: Optional[str] = None
    action_type: str  # "NAVIGATE" | "ACTION"
    target: str
