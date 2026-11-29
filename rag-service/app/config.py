
import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is missing. Check your .env file."
    )

if not SUPABASE_URL:
    raise RuntimeError("SUPABASE_URL is missing from .env")

if not SUPABASE_SERVICE_ROLE_KEY:
    raise RuntimeError(
        "SUPABASE_SERVICE_ROLE_KEY is missing from .env"
    )

RAG_INTERNAL_API_KEY = os.getenv("RAG_INTERNAL_API_KEY")

if not RAG_INTERNAL_API_KEY:
    raise RuntimeError(
        "RAG_INTERNAL_API_KEY is missing from .env"
    )

EMBEDDING_BATCH_SIZE = int(
    os.getenv("GEMINI_EMBEDDING_BATCH_SIZE", "5")
)

MAX_REQUESTS_PER_MINUTE = int(
    os.getenv("GEMINI_MAX_REQUESTS_PER_MINUTE", "10")
)

MAX_TOKENS_PER_MINUTE = int(
    os.getenv("GEMINI_MAX_TOKENS_PER_MINUTE", "20000")
)

MAX_EMBEDDING_RETRIES = int(
    os.getenv("GEMINI_MAX_RETRIES", "5")
)

RETRY_BASE_SECONDS = float(
    os.getenv("GEMINI_RETRY_BASE_SECONDS", "2")
)

if (
    EMBEDDING_BATCH_SIZE < 1
    or MAX_REQUESTS_PER_MINUTE < 1
    or MAX_TOKENS_PER_MINUTE < 1
    or MAX_EMBEDDING_RETRIES < 0
    or RETRY_BASE_SECONDS <= 0
):
    raise RuntimeError("Invalid Gemini embedding configuration.")


GEMINI_GENERATION_MODEL = os.getenv(
    "GEMINI_GENERATION_MODEL",
    "gemini-3.1-flash-lite"
)

GEMINI_GENERATION_MAX_TOKENS = int(
    os.getenv("GEMINI_GENERATION_MAX_TOKENS", "1024")
)

if GEMINI_GENERATION_MAX_TOKENS < 1:
    raise RuntimeError("Invalid Gemini generation configuration.")