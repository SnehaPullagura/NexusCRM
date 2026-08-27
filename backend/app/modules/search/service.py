from typing import Any, Dict, List, Optional
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.contacts.models import Contact
from app.modules.customers.models import Customer
from app.modules.invoices.models import Invoice
from app.modules.leads.models import Lead
from app.modules.opportunities.models import Opportunity
from app.modules.products.models import Product
from app.modules.quotes.models import Quote
from app.modules.search.schemas import (
    QuickCommand,
    SearchEntityType,
    SearchResponse,
    SearchResultItem,
)
from app.modules.tasks.models import Task


class SearchService:
    def __init__(self, session: AsyncSession):
        self.session = session

    @staticmethod
    def calculate_score(text: str, query: str, is_primary: bool = True) -> float:
        t = text.lower()
        q = query.lower()
        if t == q:
            return 1.0 if is_primary else 0.8
        if t.startswith(q):
            return 0.85 if is_primary else 0.65
        if q in t:
            return 0.70 if is_primary else 0.50
        return 0.30

    async def search_entities(
        self,
        query: str,
        organization_id: str,
        entity_filter: SearchEntityType = SearchEntityType.ALL,
        limit: int = 30,
    ) -> SearchResponse:
        q = query.strip()
        if not q:
            return SearchResponse(query="", total_results=0, entity_counts={}, results=[])

        pattern = f"%{q}%"
        results: List[SearchResultItem] = []
        counts: Dict[str, int] = {
            "CUSTOMERS": 0,
            "CONTACTS": 0,
            "LEADS": 0,
            "OPPORTUNITIES": 0,
            "QUOTES": 0,
            "INVOICES": 0,
            "TASKS": 0,
            "PRODUCTS": 0,
        }

        # 1. Customers Search
        if entity_filter in (SearchEntityType.ALL, SearchEntityType.CUSTOMERS):
            c_query = select(Customer).where(
                Customer.organization_id == organization_id,
                or_(
                    Customer.name.ilike(pattern),
                    Customer.industry.ilike(pattern),
                    Customer.email.ilike(pattern),
                ),
            ).limit(limit)
            c_res = await self.session.execute(c_query)
            customers = c_res.scalars().all()
            counts["CUSTOMERS"] = len(customers)
            for c in customers:
                score = self.calculate_score(c.name, q, True)
                results.append(
                    SearchResultItem(
                        id=c.id,
                        entity_type="CUSTOMER",
                        title=c.name,
                        subtitle=c.industry or "Customer Account",
                        description=f"Status: {c.status.value if hasattr(c.status, 'value') else c.status} • Revenue: ${c.annual_revenue:,.0f}",
                        url=f"/customers/{c.id}",
                        badge="Customer",
                        badge_color="brand",
                        score=score,
                    )
                )

        # 2. Contacts Search
        if entity_filter in (SearchEntityType.ALL, SearchEntityType.CONTACTS):
            ct_query = select(Contact).where(
                Contact.organization_id == organization_id,
                or_(
                    Contact.first_name.ilike(pattern),
                    Contact.last_name.ilike(pattern),
                    Contact.email.ilike(pattern),
                    Contact.job_title.ilike(pattern),
                ),
            ).limit(limit)
            ct_res = await self.session.execute(ct_query)
            contacts = ct_res.scalars().all()
            counts["CONTACTS"] = len(contacts)
            for ct in contacts:
                full_name = f"{ct.first_name} {ct.last_name}"
                score = self.calculate_score(full_name, q, True)
                results.append(
                    SearchResultItem(
                        id=ct.id,
                        entity_type="CONTACT",
                        title=full_name,
                        subtitle=ct.job_title or "Contact Person",
                        description=f"Email: {ct.email} • Phone: {ct.phone or 'N/A'}",
                        url=f"/contacts",
                        badge="Contact",
                        badge_color="cyan",
                        score=score,
                    )
                )

        # 3. Leads Search
        if entity_filter in (SearchEntityType.ALL, SearchEntityType.LEADS):
            l_query = select(Lead).where(
                Lead.organization_id == organization_id,
                or_(
                    Lead.first_name.ilike(pattern),
                    Lead.last_name.ilike(pattern),
                    Lead.company_name.ilike(pattern),
                    Lead.email.ilike(pattern),
                ),
            ).limit(limit)
            l_res = await self.session.execute(l_query)
            leads = l_res.scalars().all()
            counts["LEADS"] = len(leads)
            for ld in leads:
                score = self.calculate_score(ld.company_name or ld.last_name, q, True)
                results.append(
                    SearchResultItem(
                        id=ld.id,
                        entity_type="LEAD",
                        title=f"{ld.first_name} {ld.last_name} ({ld.company_name})",
                        subtitle=ld.job_title or "Sales Lead",
                        description=f"Status: {ld.status.value if hasattr(ld.status, 'value') else ld.status} • Budget: ${ld.estimated_budget:,.0f}",
                        url=f"/leads",
                        badge="Lead",
                        badge_color="amber",
                        score=score,
                    )
                )

        # 4. Opportunities Search
        if entity_filter in (SearchEntityType.ALL, SearchEntityType.OPPORTUNITIES):
            o_query = select(Opportunity).where(
                Opportunity.organization_id == organization_id,
                Opportunity.title.ilike(pattern),
            ).limit(limit)
            o_res = await self.session.execute(o_query)
            opps = o_res.scalars().all()
            counts["OPPORTUNITIES"] = len(opps)
            for op in opps:
                score = self.calculate_score(op.title, q, True)
                results.append(
                    SearchResultItem(
                        id=op.id,
                        entity_type="OPPORTUNITY",
                        title=op.title,
                        subtitle=f"Deal Value: ${op.amount:,.2f}",
                        description=f"Status: {op.status.value if hasattr(op.status, 'value') else op.status} • Win Prob: {op.win_probability}%",
                        url=f"/opportunities",
                        badge="Deal",
                        badge_color="purple",
                        score=score,
                    )
                )

        # 5. Quotes Search
        if entity_filter in (SearchEntityType.ALL, SearchEntityType.QUOTES):
            q_query = select(Quote).where(
                Quote.organization_id == organization_id,
                or_(
                    Quote.title.ilike(pattern),
                    Quote.quote_number.ilike(pattern),
                ),
            ).limit(limit)
            q_res = await self.session.execute(q_query)
            quotes = q_res.scalars().all()
            counts["QUOTES"] = len(quotes)
            for qu in quotes:
                score = self.calculate_score(qu.title or qu.quote_number, q, True)
                results.append(
                    SearchResultItem(
                        id=qu.id,
                        entity_type="QUOTE",
                        title=f"{qu.quote_number}: {qu.title}",
                        subtitle=f"Total: ${qu.total_amount:,.2f}",
                        description=f"Status: {qu.status.value if hasattr(qu.status, 'value') else qu.status}",
                        url=f"/quotes",
                        badge="Quote",
                        badge_color="emerald",
                        score=score,
                    )
                )

        # 6. Invoices Search
        if entity_filter in (SearchEntityType.ALL, SearchEntityType.INVOICES):
            i_query = select(Invoice).where(
                Invoice.organization_id == organization_id,
                Invoice.invoice_number.ilike(pattern),
            ).limit(limit)
            i_res = await self.session.execute(i_query)
            invoices = i_res.scalars().all()
            counts["INVOICES"] = len(invoices)
            for inv in invoices:
                score = self.calculate_score(inv.invoice_number, q, True)
                results.append(
                    SearchResultItem(
                        id=inv.id,
                        entity_type="INVOICE",
                        title=f"Invoice #{inv.invoice_number}",
                        subtitle=f"Due: ${inv.amount_due:,.2f} / Total: ${inv.total_amount:,.2f}",
                        description=f"Status: {inv.status.value if hasattr(inv.status, 'value') else inv.status}",
                        url=f"/invoices",
                        badge="Invoice",
                        badge_color="rose",
                        score=score,
                    )
                )

        # 7. Tasks Search
        if entity_filter in (SearchEntityType.ALL, SearchEntityType.TASKS):
            t_query = select(Task).where(
                Task.organization_id == organization_id,
                or_(
                    Task.title.ilike(pattern),
                    Task.description.ilike(pattern),
                ),
            ).limit(limit)
            t_res = await self.session.execute(t_query)
            tasks = t_res.scalars().all()
            counts["TASKS"] = len(tasks)
            for tk in tasks:
                score = self.calculate_score(tk.title, q, True)
                results.append(
                    SearchResultItem(
                        id=tk.id,
                        entity_type="TASK",
                        title=tk.title,
                        subtitle=f"Priority: {tk.priority.value if hasattr(tk.priority, 'value') else tk.priority}",
                        description=f"Status: {tk.status.value if hasattr(tk.status, 'value') else tk.status}",
                        url=f"/tasks",
                        badge="Task",
                        badge_color="amber",
                        score=score,
                    )
                )

        # 8. Products Search
        if entity_filter in (SearchEntityType.ALL, SearchEntityType.PRODUCTS):
            p_query = select(Product).where(
                Product.organization_id == organization_id,
                or_(
                    Product.name.ilike(pattern),
                    Product.sku.ilike(pattern),
                ),
            ).limit(limit)
            p_res = await self.session.execute(p_query)
            products = p_res.scalars().all()
            counts["PRODUCTS"] = len(products)
            for pr in products:
                score = self.calculate_score(pr.name, q, True)
                results.append(
                    SearchResultItem(
                        id=pr.id,
                        entity_type="PRODUCT",
                        title=f"{pr.name} ({pr.sku})",
                        subtitle=f"Price: ${pr.unit_price:,.2f}",
                        description=pr.description or "Product Catalog Item",
                        url=f"/quotes",
                        badge="Product",
                        badge_color="cyan",
                        score=score,
                    )
                )

        # Sort by relevance score descending
        results.sort(key=lambda r: r.score, reverse=True)
        return SearchResponse(
            query=q,
            total_results=len(results),
            entity_counts=counts,
            results=results[:limit],
        )

    @staticmethod
    def get_quick_commands() -> List[QuickCommand]:
        return [
            QuickCommand(
                id="nav_overview",
                label="Go to Executive Dashboard",
                category="Navigation",
                shortcut="G D",
                icon="LayoutDashboard",
                action_type="NAVIGATE",
                target="/",
            ),
            QuickCommand(
                id="nav_leads",
                label="Go to Leads Kanban",
                category="Navigation",
                shortcut="G L",
                icon="UserCheck",
                action_type="NAVIGATE",
                target="/leads",
            ),
            QuickCommand(
                id="nav_opportunities",
                label="Go to Sales Pipeline",
                category="Navigation",
                shortcut="G O",
                icon="TrendingUp",
                action_type="NAVIGATE",
                target="/opportunities",
            ),
            QuickCommand(
                id="nav_calendar",
                label="Go to Calendar & Meetings",
                category="Navigation",
                shortcut="G C",
                icon="Calendar",
                action_type="NAVIGATE",
                target="/calendar",
            ),
            QuickCommand(
                id="nav_analytics",
                label="Go to Revenue Analytics",
                category="Navigation",
                shortcut="G A",
                icon="BarChart3",
                action_type="NAVIGATE",
                target="/analytics",
            ),
            QuickCommand(
                id="nav_data_pipeline",
                label="Go to Data Pipeline & Webhooks",
                category="Navigation",
                shortcut="G P",
                icon="Database",
                action_type="NAVIGATE",
                target="/data-pipeline",
            ),
            QuickCommand(
                id="action_create_customer",
                label="Create New Customer Account",
                category="Quick Actions",
                shortcut="C C",
                icon="Building2",
                action_type="NAVIGATE",
                target="/customers",
            ),
            QuickCommand(
                id="action_create_lead",
                label="Capture Inbound Lead",
                category="Quick Actions",
                shortcut="C L",
                icon="UserCheck",
                action_type="NAVIGATE",
                target="/leads",
            ),
            QuickCommand(
                id="action_schedule_meeting",
                label="Schedule Meeting or Demo",
                category="Quick Actions",
                shortcut="C M",
                icon="Calendar",
                action_type="NAVIGATE",
                target="/calendar",
            ),
        ]
