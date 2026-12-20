"""Pydantic v2 request and response schemas for the Waitlist API."""

from __future__ import annotations

import re
import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

PHONE_PATTERN = re.compile(r"^[+]?[\d\s().-]{7,25}$")
ALLOWED_INTERESTS = (
    "Engineering",
    "Product Management",
    "Design",
    "Founder / Executive",
    "Operations",
    "Marketing & Growth",
    "Other",
)


class WaitlistCreateRequest(BaseModel):
    """Validated payload for POST /api/waitlist."""

    model_config = ConfigDict(str_strip_whitespace=True)

    full_name: str = Field(
        ...,
        min_length=2,
        max_length=120,
        description="Registrant full name.",
        examples=["Maya Lin"],
    )
    email: EmailStr = Field(
        ...,
        max_length=255,
        description="Unique registrant email address.",
        examples=["maya@acme.co"],
    )
    phone_number: str | None = Field(
        default=None,
        max_length=32,
        description="Optional contact phone number.",
        examples=["+1 (415) 555-0192"],
    )
    interest: str | None = Field(
        default=None,
        max_length=100,
        description="Optional primary role or area of interest.",
        examples=["Engineering"],
    )
    # Hidden honeypot field used to deter automated bots.
    website: str | None = Field(
        default=None,
        max_length=200,
        description="Leave empty (bot trap).",
    )

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value: str) -> str:
        collapsed = " ".join(value.split())
        if len(collapsed) < 2:
            raise ValueError("Please enter your full name (at least 2 characters).")
        return collapsed

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, value: str | None) -> str | None:
        if value is None or value == "":
            return None
        if not PHONE_PATTERN.match(value):
            raise ValueError("Please enter a valid phone number.")
        digits = [ch for ch in value if ch.isdigit()]
        if len(digits) < 7 or len(digits) > 15:
            raise ValueError("Phone number must contain between 7 and 15 digits.")
        return value

    @field_validator("interest")
    @classmethod
    def normalize_interest(cls, value: str | None) -> str | None:
        if value is None or value == "":
            return None
        if value not in ALLOWED_INTERESTS:
            raise ValueError("Please select a valid role or interest option.")
        return value


class WaitlistCreateResponse(BaseModel):
    """Structured response returned after a successful registration."""

    id: uuid.UUID
    full_name: str
    email: str
    phone_number: str | None = None
    interest: str | None = None
    status: Literal["pending", "invited", "joined", "unsubscribed"]
    created_at: datetime
    position: int = Field(..., ge=1, description="Current total registrations at time of signup.")
    message: str


class WaitlistCountResponse(BaseModel):
    """Response for GET /api/waitlist/count."""

    count: int = Field(..., ge=0)


class HealthResponse(BaseModel):
    """Response for GET /api/health."""

    status: Literal["ok", "degraded"]
    database: Literal["connected", "unavailable"]
    timestamp: datetime
