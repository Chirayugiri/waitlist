"""Custom domain exceptions and structured JSON error handlers."""

from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


class AppError(Exception):
    """Base error with explicit HTTP status code and machine-readable error code."""

    def __init__(
        self,
        message: str,
        *,
        code: str,
        status_code: int = status.HTTP_400_BAD_REQUEST,
        details: list[dict[str, Any]] | None = None,
        headers: dict[str, str] | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details
        self.headers = headers


class DuplicateEmailError(AppError):
    """Raised when an email address is already present on the waitlist."""

    def __init__(self, email: str) -> None:
        super().__init__(
            "You're already on the waitlist. We'll notify you as soon as your spot opens.",
            code="DUPLICATE_EMAIL",
            status_code=status.HTTP_409_CONFLICT,
            details=[{"field": "email", "message": f"{email} is already registered."}],
        )


class SpamDetectedError(AppError):
    """Raised when automated bot/honeypot submission is detected."""

    def __init__(self) -> None:
        super().__init__(
            "Submission could not be processed. Please try again.",
            code="SPAM_DETECTED",
            status_code=status.HTTP_400_BAD_REQUEST,
        )


class RateLimitExceededError(AppError):
    """Raised when a client exceeds the request rate limit."""

    def __init__(self, retry_after_seconds: int) -> None:
        super().__init__(
            f"Too many requests. Please wait {retry_after_seconds} seconds and try again.",
            code="RATE_LIMITED",
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            headers={"Retry-After": str(retry_after_seconds)},
        )


def _error_payload(
    *,
    code: str,
    message: str,
    details: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "error": {
            "code": code,
            "message": message,
        }
    }
    if details:
        payload["error"]["details"] = details
    return payload


def register_exception_handlers(app: FastAPI) -> None:
    """Attach consistent structured JSON error handlers to the FastAPI app."""

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_payload(
                code=exc.code,
                message=exc.message,
                details=exc.details,
            ),
            headers=exc.headers,
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        details: list[dict[str, Any]] = []
        for err in exc.errors():
            loc = [str(part) for part in err.get("loc", ()) if part != "body"]
            field = ".".join(loc) if loc else "request"
            raw_msg = err.get("msg", "Invalid value")
            clean_msg = raw_msg.removeprefix("Value error, ")
            details.append({"field": field, "message": clean_msg})

        summary = details[0]["message"] if details else "Please check your submission and try again."
        return JSONResponse(
            status_code=422,
            content=_error_payload(
                code="VALIDATION_ERROR",
                message=summary,
                details=details,
            ),
        )

    @app.exception_handler(HTTPException)
    async def handle_http_exception(_request: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_payload(
                code=f"HTTP_{exc.status_code}",
                message=str(exc.detail),
            ),
            headers=exc.headers,
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=_error_payload(
                code="INTERNAL_ERROR",
                message="Something went wrong on our end. Please try again in a moment.",
            ),
        )
