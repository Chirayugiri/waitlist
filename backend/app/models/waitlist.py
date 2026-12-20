"""SQLAlchemy model for Revvault waitlist registrations."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    DateTime,
    Index,
    Integer,
    String,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.session import Base


class WaitlistEntry(Base):
    """Represents a single subscriber registered for the Revvault drop waitlist."""

    __tablename__ = "waitlist"
    __table_args__ = (
        UniqueConstraint("email", name="uq_waitlist_email"),
        CheckConstraint(
            "status IN ('pending', 'invited', 'joined', 'unsubscribed')",
            name="ck_waitlist_status",
        ),
        CheckConstraint(
            "waist_size_inches IS NULL OR waist_size_inches IN (26, 28, 30, 32, 34, 36)",
            name="ck_waitlist_waist_size_range",
        ),
        Index("ix_waitlist_email", "email"),
        Index("ix_waitlist_created_at", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    instagram_handle: Mapped[str] = mapped_column(String(64), nullable=False)
    whatsapp_number: Mapped[str] = mapped_column(String(32), nullable=False)
    # Nullable to preserve legacy rows created before waist sizing was collected.
    waist_size_inches: Mapped[int | None] = mapped_column(Integer, nullable=True)
    desired_items: Mapped[list[str]] = mapped_column(JSON, nullable=False)
    drop_consent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    status: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="pending",
        server_default="pending",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    def __repr__(self) -> str:
        return f"<WaitlistEntry id={self.id} status={self.status!r}>"
