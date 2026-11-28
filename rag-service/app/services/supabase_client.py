from functools import lru_cache

from supabase import create_client, Client

from app.config import (
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY
)


@lru_cache(maxsize=1)
def get_supabase_client() -> Client:
    """
    Return a cached Supabase client using the service-role key.
    This client must only be used inside the backend.
    """
    return create_client(
        SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY
    )