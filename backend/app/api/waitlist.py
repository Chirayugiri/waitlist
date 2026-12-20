"""REST API routes for waitlist registration, count, and health status."""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.exceptions import SpamDetectedError
from app.core.rate_limit import enforce_waitlist_rate_limit
from app.database.session import check_db_connection, get_db
from app.schemas.waitlist import (
    HealthResponse,
    WaitlistCountResponse,
    WaitlistCreateRequest,
    WaitlistCreateResponse,
)
from app.services.waitlist import create_waitlist_entry, get_waitlist_count

router = APIRouter(prefix="/api", tags=["waitlist"])


@router.get("/health", response_model=HealthResponse, summary="Service and database health check")
def health_check(response: Response) -> HealthResponse:
    """Return real backend and database connectivity status."""
    db_ok = check_db_connection()
    if not db_ok:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return HealthResponse(
        status="ok" if db_ok else "degraded",
        database="connected" if db_ok else "unavailable",
        timestamp=datetime.now(timezone.utc),
    )


@router.get(
    "/waitlist/count",
    response_model=WaitlistCountResponse,
    summary="Get live waitlist signup count",
)
def read_waitlist_count(db: Session = Depends(get_db)) -> WaitlistCountResponse:
    """Return the actual count of waitlist entries from the database."""
    return WaitlistCountResponse(count=get_waitlist_count(db))


@router.post(
    "/waitlist",
    response_model=WaitlistCreateResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(enforce_waitlist_rate_limit)],
    summary="Register for the waitlist",
)
def register_waitlist(
    payload: WaitlistCreateRequest,
    db: Session = Depends(get_db),
) -> WaitlistCreateResponse:
    """Validate and persist a new waitlist registration."""
    if payload.website and payload.website.strip():
        raise SpamDetectedError()

    entry, position = create_waitlist_entry(db, payload)
    return WaitlistCreateResponse(
        id=entry.id,
        full_name=entry.full_name,
        email=entry.email,
        phone_number=entry.phone_number,
        interest=entry.interest,
        status=entry.status,  # type: ignore[arg-type]
        created_at=entry.created_at,
        position=position,
        message="You're on the list. We'll send your early access invite soon.",
    )
