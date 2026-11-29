
from unittest.mock import patch

from app.services import embedding_batcher as batcher


class MockRateLimitError(Exception):
    status_code = 429


def test_retry_uses_rate_limiter():
    limiter = batcher.EmbeddingRateLimiter()

    with (
        patch.object(batcher, "rate_limiter", limiter),
        patch.object(
            batcher,
            "generate_embeddings",
            side_effect=[
                MockRateLimitError("Rate limit exceeded"),
                [[0.1] * batcher.EMBEDDING_DIMENSIONS],
            ],
        ) as mock_embedding,
        patch.object(batcher.time, "sleep") as mock_sleep,
    ):
        result = batcher.generate_batch_with_retry(
            texts=["Test embedding content"],
            document_title="Test document",
            estimated_tokens=100,
        )

        assert len(result) == 1
        assert mock_embedding.call_count == 2

        # Both initial request and retry must be reserved.
        assert len(limiter.requests) == 2

        # First retry uses base delay.
        mock_sleep.assert_called_once_with(
            batcher.RETRY_BASE_SECONDS
        )

        print("  API attempts:", mock_embedding.call_count)
        print("  Quota reservations:", len(limiter.requests))
        print("  Backoff:", mock_sleep.call_args)


if __name__ == "__main__":
    print("\nTesting embedding retry behaviour...\n")

    test_retry_uses_rate_limiter()

    print("\nAll retry tests passed.")
