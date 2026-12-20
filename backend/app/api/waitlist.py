"""REST API routes for Revvault waitlist registration, count, and health status."""

from __future__ import annotations

import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from sqlalchemy.orm import Session

from app.config import get_settings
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
admin_security = HTTPBasic(auto_error=False)


def require_admin(
    credentials: HTTPBasicCredentials | None = Depends(admin_security),
) -> None:
    """Authenticate dashboard access against server-only environment credentials."""
    settings = get_settings()
    if not settings.admin_username or not settings.admin_password:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Dashboard authentication is not configured.",
        )

    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Enter your dashboard credentials.",
            headers={"WWW-Authenticate": "Basic"},
        )

    username_matches = secrets.compare_digest(
        credentials.username.encode("utf-8"), settings.admin_username.encode("utf-8")
    )
    password_matches = secrets.compare_digest(
        credentials.password.encode("utf-8"), settings.admin_password.encode("utf-8")
    )
    if not (username_matches & password_matches):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid dashboard credentials.",
            headers={"WWW-Authenticate": "Basic"},
        )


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


@router.get("/admin/waitlist", summary="List waitlist entries for the dashboard")
def read_admin_waitlist(
    _admin: None = Depends(require_admin),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    """Return a bounded page of waitlist records to authenticated administrators."""
    from sqlalchemy import func, select

    from app.models.waitlist import WaitlistEntry

    total = int(db.execute(select(func.count(WaitlistEntry.id))).scalar_one())
    entries = db.execute(
        select(WaitlistEntry)
        .order_by(WaitlistEntry.created_at.desc(), WaitlistEntry.id.desc())
        .limit(limit)
        .offset(offset)
    ).scalars()
    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "entries": [
            {
                "id": str(entry.id),
                "full_name": entry.full_name,
                "email": entry.email,
                "instagram_handle": entry.instagram_handle,
                "whatsapp_number": entry.whatsapp_number,
                "waist_size_inches": entry.waist_size_inches,
                "desired_items": list(entry.desired_items),
                "drop_consent": entry.drop_consent,
                "status": entry.status,
                "created_at": entry.created_at.isoformat(),
            }
            for entry in entries
        ],
    }


@router.post(
    "/waitlist",
    response_model=WaitlistCreateResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(enforce_waitlist_rate_limit)],
    summary="Register for the Revvault drop waitlist",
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
        instagram_handle=entry.instagram_handle,
        whatsapp_number=entry.whatsapp_number,
        waist_size_inches=entry.waist_size_inches,
        desired_items=list(entry.desired_items),
        drop_consent=entry.drop_consent,
        status=entry.status,  # type: ignore[arg-type]
        created_at=entry.created_at,
        position=position,
        message="You're on the list. We'll reach out personally before the drop opens.",
    )
