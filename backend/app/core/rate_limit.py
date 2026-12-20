"""Lightweight sliding-window IP rate limiter for spam protection."""

from __future__ import annotations

import math
import threading
import time
from collections import defaultdict, deque

from fastapi import Request

from app.config import get_settings
from app.core.exceptions import RateLimitExceededError


class SlidingWindowRateLimiter:
    """Thread-safe in-memory sliding-window rate limiter.

    Note: For multi-instance deployments, swap this backing store for Redis
    so counters are shared across workers.
    """

    def __init__(self, max_requests: int, window_seconds: int) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str) -> None:
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            bucket = self._hits[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= self.max_requests:
                oldest = bucket[0]
                retry_after = max(1, math.ceil(self.window_seconds - (now - oldest)))
                raise RateLimitExceededError(retry_after_seconds=retry_after)

            bucket.append(now)

            # Opportunistic cleanup so memory stays bounded over long uptimes
            if len(self._hits) > 5000:
                stale_keys = [k for k, v in self._hits.items() if not v or v[-1] <= cutoff]
                for stale_key in stale_keys:
                    self._hits.pop(stale_key, None)

    def reset(self) -> None:
        """Clear tracked buckets (useful for tests)."""
        with self._lock:
            self._hits.clear()


from functools import lru_cache


@lru_cache(maxsize=1)
def get_waitlist_rate_limiter() -> SlidingWindowRateLimiter:
    """Lazily instantiate the configured waitlist rate limiter."""
    settings = get_settings()
    return SlidingWindowRateLimiter(
        max_requests=settings.rate_limit_max_requests,
        window_seconds=settings.rate_limit_window_seconds,
    )


def extract_client_ip(request: Request) -> str:
    """Determine client IP address, honoring proxy headers when configured."""
    settings = get_settings()
    if settings.trust_proxy_headers:
        forwarded_for = request.headers.get("x-forwarded-for")
        if forwarded_for:
            return forwarded_for.split(",")[0].strip()
        real_ip = request.headers.get("x-real-ip")
        if real_ip:
            return real_ip.strip()
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def enforce_waitlist_rate_limit(request: Request) -> None:
    """FastAPI dependency enforcing rate limit on waitlist mutations."""
    client_ip = extract_client_ip(request)
    get_waitlist_rate_limiter().check(f"waitlist:{client_ip}")
