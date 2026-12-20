"""Business logic for Revvault waitlist registration and queries."""

from __future__ import annotations

import logging

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import DuplicateEmailError
from app.models.waitlist import WaitlistEntry
from app.schemas.waitlist import WaitlistCreateRequest

logger = logging.getLogger(__name__)


def get_waitlist_count(db: Session) -> int:
    """Return the exact number of registrations persisted in the database."""
    stmt = select(func.count(WaitlistEntry.id))
    count = db.execute(stmt).scalar_one()
    return int(count)


def create_waitlist_entry(
    db: Session, payload: WaitlistCreateRequest
) -> tuple[WaitlistEntry, int]:
    """Persist a new waitlist registration safely against concurrent duplicates."""
    normalized_email = payload.email.lower()

    existing_id = db.execute(
        select(WaitlistEntry.id).where(func.lower(WaitlistEntry.email) == normalized_email)
    ).scalar_one_or_none()
    if existing_id is not None:
        logger.info("Duplicate waitlist signup attempt blocked.")
        raise DuplicateEmailError(normalized_email)

    entry = WaitlistEntry(
        full_name=payload.full_name,
        email=normalized_email,
        instagram_handle=payload.instagram_handle,
        whatsapp_number=payload.whatsapp_number,
        waist_size_inches=payload.waist_size_inches,
        desired_items=payload.desired_items,
        drop_consent=payload.drop_consent,
        status="pending",
    )
    db.add(entry)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        logger.info("Concurrent duplicate waitlist signup prevented by DB constraint.")
        raise DuplicateEmailError(normalized_email) from exc

    db.refresh(entry)
    position = get_waitlist_count(db)
    logger.info("Waitlist entry created (id=%s, position=%d).", entry.id, position)
    return entry, position
