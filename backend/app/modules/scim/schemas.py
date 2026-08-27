from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class ScimName(BaseModel):
    givenName: str
    familyName: str


class ScimEmail(BaseModel):
    value: str
    primary: bool = True


class ScimUserCreate(BaseModel):
    userName: str
    name: ScimName
    emails: List[ScimEmail]
    active: bool = True
    externalId: Optional[str] = None


class ScimUserResponse(BaseModel):
    schemas: List[str] = ["urn:ietf:params:scim:schemas:core:2.0:User"]
    id: str
    userName: str
    name: ScimName
    emails: List[ScimEmail]
    active: bool
    groups: List[str] = Field(default_factory=list)
    meta: Dict[str, Any] = Field(default_factory=dict)


class ScimListResponse(BaseModel):
    schemas: List[str] = ["urn:ietf:params:scim:api:messages:2.0:ListResponse"]
    totalResults: int
    itemsPerPage: int
    startIndex: int
    Resources: List[ScimUserResponse]
