import secrets

from fastapi import Header, HTTPException, status

from app.config import RAG_INTERNAL_API_KEY


def verify_internal_api_key(
    x_internal_api_key: str = Header(
        ...,
        alias="X-Internal-API-Key"
    )
):
    """
    Verify requests originating from our Express backend.
    """

    if not secrets.compare_digest(
        x_internal_api_key,
        RAG_INTERNAL_API_KEY
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal API key."
        )

    return True
