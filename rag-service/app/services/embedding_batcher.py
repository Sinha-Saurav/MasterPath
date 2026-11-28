
import logging
import math
import time

from app.config import (
    EMBEDDING_BATCH_SIZE,
    MAX_REQUESTS_PER_MINUTE,
    MAX_TOKENS_PER_MINUTE,
    MAX_EMBEDDING_RETRIES,
    RETRY_BASE_SECONDS,
)

from app.services.embedding_service import (
    generate_embeddings,
    EMBEDDING_DIMENSIONS,
)

logger = logging.getLogger(__name__)


def estimate_tokens(text: str) -> int:
    """
    Conservative approximation, not an exact tokenizer.
    We will add stricter token validation separately.
    """
    word_estimate = len(text.split()) * 2
    character_estimate = math.ceil(len(text) / 3)

    return max(word_estimate, character_estimate, 1)


class EmbeddingRateLimiter:

    def __init__(self):
        self.last_request_time = None

    def wait(self, estimated_batch_tokens: int):

        rpm_interval = 60 / MAX_REQUESTS_PER_MINUTE

        tpm_interval = (
            estimated_batch_tokens * 60
            / MAX_TOKENS_PER_MINUTE
        )

        required_interval = max(
            rpm_interval,
            tpm_interval
        )

        now = time.monotonic()

        if self.last_request_time is not None:

            elapsed = now - self.last_request_time

            remaining = required_interval - elapsed

            if remaining > 0:
                logger.info(
                    "Rate limiter sleeping for %.2f seconds",
                    remaining
                )
                time.sleep(remaining)

        self.last_request_time = time.monotonic()


def generate_batch_with_retry(texts, document_title):

    for attempt in range(MAX_EMBEDDING_RETRIES + 1):

        try:
            return generate_embeddings(
                texts=texts,
                document_title=document_title
            )

        except Exception as error:

            status_code = getattr(
                error,
                "status_code",
                None
            )

            # Retry rate limits, server errors and
            # network errors without an HTTP status.
            retryable = (
                status_code is None
                or status_code in (408, 429, 500, 502, 503, 504)
            )

            if not retryable:
                raise

            if attempt >= MAX_EMBEDDING_RETRIES:
                logger.exception(
                    "Embedding batch failed after all retries."
                )
                raise

            wait_seconds = (
                RETRY_BASE_SECONDS * (2 ** attempt)
            )

            logger.warning(
                "Embedding request failed (status=%s). "
                "Retrying in %.1f seconds. Attempt %s/%s",
                status_code,
                wait_seconds,
                attempt + 1,
                MAX_EMBEDDING_RETRIES
            )

            time.sleep(wait_seconds)


def iter_embedding_batches(chunks, document_title):
    """
    Generate embeddings batch by batch.

    Yields a list of enriched chunks after each
    successful Gemini request. This allows the caller
    to save each batch to Supabase immediately.
    """

    rate_limiter = EmbeddingRateLimiter()

    for start in range(0, len(chunks), EMBEDDING_BATCH_SIZE):

        batch = chunks[
            start:start + EMBEDDING_BATCH_SIZE
        ]

        texts = [
            chunk["content"]
            for chunk in batch
        ]

        estimated_tokens = sum(
            estimate_tokens(text)
            for text in texts
        )

        if estimated_tokens > MAX_TOKENS_PER_MINUTE:
            raise ValueError(
                "A single embedding batch exceeds the "
                "configured token budget. Reduce batch size."
            )

        rate_limiter.wait(estimated_tokens)

        embeddings = generate_batch_with_retry(
            texts=texts,
            document_title=document_title
        )

        results = []

        for chunk, embedding in zip(batch, embeddings):

            if len(embedding) != EMBEDDING_DIMENSIONS:
                raise RuntimeError(
                    "Unexpected embedding dimensions."
                )

            results.append({
                **chunk,
                "embedding": embedding
            })

        logger.info(
            "Successfully embedded %s chunks.",
            len(results)
        )

        yield results
