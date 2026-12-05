from __future__ import annotations

import hmac
from typing import Annotated

from fastapi import Header, HTTPException, Request, status

from .config import Settings


def require_admin_token(
    request: Request,
    x_admin_token: Annotated[str | None, Header(alias="X-Admin-Token")] = None,
) -> None:
    """Reject the request unless it carries the configured admin token.

    The server runs read-only when ADMIN_TOKEN is not configured: publishing is
    refused with 503 instead of silently accepting anonymous writes.
    """
    settings: Settings = request.app.state.settings

    if settings.admin_token is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Publishing is disabled: ADMIN_TOKEN is not configured on the server.",
        )

    if x_admin_token is None or not hmac.compare_digest(
        x_admin_token, settings.admin_token
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing admin token.",
        )
