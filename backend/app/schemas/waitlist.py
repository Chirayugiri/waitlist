"""Pydantic v2 request and response schemas for the Revvault Waitlist API."""

from __future__ import annotations

import re
import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

PHONE_PATTERN = re.compile(r"^[+]?[\d\s().-]{7,25}$")
INSTAGRAM_PATTERN = re.compile(r"^[A-Za-z0-9._]{1,30}$")
ALLOWED_ITEMS = ("Tees", "Jeans", "Shirts")
_ITEM_LOOKUP = {item.lower(): item for item in ALLOWED_ITEMS}


class WaitlistCreateRequest(BaseModel):
    """Validated payload for POST /api/waitlist."""

    model_config = ConfigDict(str_strip_whitespace=True)

    full_name: str = Field(
        ...,
        min_length=2,
        max_length=120,
        description="What's your name.",
        examples=["Aarav Mehta"],
    )
    email: EmailStr = Field(
        ...,
        max_length=255,
        description="Unique email address.",
        examples=["aarav@example.com"],
    )
    instagram_handle: str = Field(
        ...,
        min_length=1,
        max_length=64,
        description="What's your Instagram handle?",
        examples=["@aarav.fits"],
    )
    whatsapp_number: str = Field(
        ...,
        min_length=7,
        max_length=32,
        description="What's your WhatsApp number?",
        examples=["+91 98765 43210"],
    )
    waist_size_inches: Literal[26, 28, 30, 32, 34, 36] = Field(
        ...,
        description="Waist measurement in inches (26, 28, 30, 32, 34, or 36).",
        examples=[32],
    )
    desired_items: list[str] = Field(
        ...,
        min_length=1,
        max_length=3,
        description="What do you want? (Tees, Jeans, Shirts)",
        examples=[["Tees", "Jeans"]],
    )
    drop_consent: bool = Field(
        ...,
        description="I agree to get messages about drops (Yes / No).",
        examples=[True],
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
            raise ValueError("Please enter your name (at least 2 characters).")
        return collapsed

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()

    @field_validator("instagram_handle")
    @classmethod
    def validate_instagram(cls, value: str) -> str:
        cleaned = value.strip().lstrip("@").strip()
        if not cleaned or not INSTAGRAM_PATTERN.match(cleaned):
            raise ValueError("Enter a valid Instagram handle (letters, numbers, . or _).")
        return f"@{cleaned.lower()}"

    @field_validator("whatsapp_number")
    @classmethod
    def validate_whatsapp(cls, value: str) -> str:
        cleaned = value.strip()
        if not PHONE_PATTERN.match(cleaned):
            raise ValueError("Please enter a valid WhatsApp number.")
        digits = [ch for ch in cleaned if ch.isdigit()]
        if len(digits) < 7 or len(digits) > 15:
            raise ValueError("WhatsApp number must contain between 7 and 15 digits.")
        return cleaned

    @field_validator("desired_items")
    @classmethod
    def validate_items(cls, values: list[str]) -> list[str]:
        normalized: list[str] = []
        seen: set[str] = set()
        for raw in values:
            key = raw.strip().lower()
            canonical = _ITEM_LOOKUP.get(key)
            if canonical is None:
                raise ValueError("Choose from Tees, Jeans, or Shirts.")
            if canonical not in seen:
                seen.add(canonical)
                normalized.append(canonical)
        if not normalized:
            raise ValueError("Select at least one item you want from the drop.")
        return normalized

    @field_validator("drop_consent", mode="before")
    @classmethod
    def coerce_consent(cls, value: object) -> bool:
        if isinstance(value, bool):
            return value
        if isinstance(value, str):
            lowered = value.strip().lower()
            if lowered in {"yes", "true", "1"}:
                return True
            if lowered in {"no", "false", "0"}:
                return False
        raise ValueError("Please choose Yes or No for drop updates.")


class WaitlistCreateResponse(BaseModel):
    """Structured response returned after a successful registration."""

    id: uuid.UUID
    full_name: str
    email: str
    instagram_handle: str
    whatsapp_number: str
    waist_size_inches: Literal[26, 28, 30, 32, 34, 36]
    desired_items: list[str]
    drop_consent: bool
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
