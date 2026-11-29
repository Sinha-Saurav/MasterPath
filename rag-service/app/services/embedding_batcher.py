
import logging
import math
import time
import threading
from collections import deque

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

WINDOW_SECONDS = 60


def estimate_tokens(text: str) -> int:
    """
    Conservative token estimate.

    This is an approximation, not Gemini's exact tokenizer.
    A safety margin is applied to reduce underestimation.
    """
    word_estimate = len(text.split()) * 2
    character_estimate = math.ceil(len(text) / 3)

    estimate = max(word_estimate, character_estimate, 1)

    return math.ceil(estimate * 1.2)


class EmbeddingRateLimiter:
    """
    Rolling-window limiter for requests and estimated tokens.

    A reservation is made before every API attempt, including retries.
    Shared across ingestion calls within this Python process.
    """

    def __init__(self):
        self.requests = deque()
        self.lock = threading.Lock()

    def wait(self, estimated_batch_tokens: int):
        if estimated_batch_tokens > MAX_TOKENS_PER_MINUTE:
            raise ValueError(
                "A single embedding batch exceeds the configured "
                "token budget. Reduce batch size."
            )

        while True:
            wait_seconds = 0

            with self.lock:
                now = time.monotonic()

                # Remove requests outside the rolling 60-second window.
                while (
                    self.requests
                    and now - self.requests[0][0] >= WINDOW_SECONDS
                ):
                    self.requests.popleft()

                current_requests = len(self.requests)

                current_tokens = sum(
                    tokens for _, tokens in self.requests
                )

                # Check request-per-minute capacity.
                if current_requests >= MAX_REQUESTS_PER_MINUTE:
                    oldest_timestamp = self.requests[0][0]

                    request_wait = (
                        oldest_timestamp + WINDOW_SECONDS - now
                    )
                else:
                    request_wait = 0

                # Check token-per-minute capacity.
                token_wait = 0

                if (
                    current_tokens + estimated_batch_tokens
                    > MAX_TOKENS_PER_MINUTE
                ):
                    tokens_to_free = (
                        current_tokens
                        + estimated_batch_tokens
                        - MAX_TOKENS_PER_MINUTE
                    )

                    freed_tokens = 0

                    for timestamp, tokens in self.requests:
                        freed_tokens += tokens

                        if freed_tokens >= tokens_to_free:
                            token_wait = (
                                timestamp + WINDOW_SECONDS - now
                            )
                            break

                wait_seconds = max(
                    request_wait,
                    token_wait,
                )

                if wait_seconds <= 0:
                    # Reserve quota before making the API request.
                    self.requests.append(
                        (now, estimated_batch_tokens)
                    )

                    return

            logger.info(
                "Embedding rate limiter sleeping for %.2f seconds.",
                wait_seconds,
            )

            time.sleep(max(wait_seconds, 0.05))


# One shared limiter for this Python process.
rate_limiter = EmbeddingRateLimiter()


def generate_batch_with_retry(
    texts,
    document_title,
    estimated_tokens,
):
    for attempt in range(MAX_EMBEDDING_RETRIES + 1):

        try:
            # Every API attempt must pass through the limiter.
            rate_limiter.wait(estimated_tokens)

            return generate_embeddings(
                texts=texts,
                document_title=document_title,
            )

        except Exception as error:
            status_code = getattr(
                error,
                "status_code",
                None,
            )

            retryable = (
                status_code is None
                or status_code in (
                    408,
                    429,
                    500,
                    502,
                    503,
                    504,
                )
            )

            if not retryable:
                raise

            if attempt >= MAX_EMBEDDING_RETRIES:
                logger.exception(
                    "Embedding batch failed after all retries."
                )
                raise

            wait_seconds = RETRY_BASE_SECONDS * (2 ** attempt)

            logger.warning(
                "Embedding request failed (status=%s). "
                "Retrying in %.1f seconds. Attempt %s/%s",
                status_code,
                wait_seconds,
                attempt + 1,
                MAX_EMBEDDING_RETRIES,
            )

            time.sleep(wait_seconds)


def iter_embedding_batches(chunks, document_title):
    """
    Generate embeddings batch by batch.

    Each successful batch is yielded immediately so the
    ingestion service can persist it before processing
    the next batch.
    """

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

        embeddings = generate_batch_with_retry(
            texts=texts,
            document_title=document_title,
            estimated_tokens=estimated_tokens,
        )

        if len(embeddings) != len(batch):
            raise RuntimeError(
                "Embedding count does not match batch size."
            )

        results = []

        for chunk, embedding in zip(batch, embeddings):

            if len(embedding) != EMBEDDING_DIMENSIONS:
                raise RuntimeError(
                    "Unexpected embedding dimensions."
                )

            results.append({
                **chunk,
                "embedding": embedding,
            })

        logger.info(
            "Successfully embedded %s chunks.",
            len(results),
        )

        yield results
