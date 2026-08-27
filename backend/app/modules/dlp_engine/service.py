import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.dlp_engine.models import DLPRule, MaskingStrategy
from app.modules.dlp_engine.regex_matcher import DLPMatcher, STANDARD_DLP_PATTERNS
from app.modules.dlp_engine.repository import DLPRepository
from app.modules.dlp_engine.schemas import (
    DLPRuleCreate,
    DLPRuleResponse,
    TestRedactionRequest,
    TestRedactionResponse,
)

logger = logging.getLogger("NexusCRM.DLPEngine.Service")


class DLPEngineService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = DLPRepository(session)

    async def list_rules(self, org_id: str) -> List[DLPRuleResponse]:
        rules = await self.repo.list_rules(org_id)
        if not rules:
            for s in STANDARD_DLP_PATTERNS:
                r = DLPRule(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    name=s["name"],
                    pattern_category=s["category"],
                    regex_pattern=s["pattern"],
                    strategy=s["strategy"],
                    is_active=True,
                )
                await self.repo.save_rule(r)
            rules = await self.repo.list_rules(org_id)

        return [DLPRuleResponse.model_validate(r) for r in rules]

    async def create_rule(self, org_id: str, payload: DLPRuleCreate) -> DLPRuleResponse:
        rule = DLPRule(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            name=payload.name,
            description=payload.description,
            pattern_category=payload.pattern_category,
            regex_pattern=payload.regex_pattern,
            strategy=payload.strategy,
            is_active=payload.is_active,
        )
        saved = await self.repo.save_rule(rule)
        return DLPRuleResponse.model_validate(saved)

    async def test_redaction(self, payload: TestRedactionRequest) -> TestRedactionResponse:
        redacted, count, matched = DLPMatcher.apply_redaction(payload.raw_payload)
        return TestRedactionResponse(
            original_text=payload.raw_payload,
            redacted_text=redacted,
            detected_patterns_count=count,
            matched_rules=matched,
        )

    async def delete_rule(self, org_id: str, rule_id: str) -> None:
        r = await self.repo.get_rule_by_id(org_id, rule_id)
        if not r:
            raise EntityNotFoundException("DLPRule", rule_id)
        await self.repo.delete_rule(r)
