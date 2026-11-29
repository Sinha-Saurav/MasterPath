
from unittest.mock import patch

from app.services import embedding_batcher as batcher


class FakeClock:
    """Simulates time without actually waiting."""

    def __init__(self):
        self.now = 0.0

    def monotonic(self):
        return self.now

    def sleep(self, seconds):
        self.now += seconds


def run_test(name, test_function):
    try:
        test_function()
        print(f"PASS: {name}")
    except Exception as error:
        print(f"FAIL: {name}")
        raise error


def test_rpm_limit():
    clock = FakeClock()

    batcher.MAX_REQUESTS_PER_MINUTE = 2
    batcher.MAX_TOKENS_PER_MINUTE = 10000

    limiter = batcher.EmbeddingRateLimiter()

    with (
        patch.object(batcher.time, "monotonic", clock.monotonic),
        patch.object(batcher.time, "sleep", clock.sleep),
    ):
        limiter.wait(100)
        limiter.wait(100)

        assert clock.now == 0

        # Third request must wait for the first request to expire.
        limiter.wait(100)

        assert clock.now >= 60
        assert len(limiter.requests) == 1

    print(f"  Simulated wait: {clock.now:.1f} seconds")


def test_tpm_limit():
    clock = FakeClock()

    batcher.MAX_REQUESTS_PER_MINUTE = 10
    batcher.MAX_TOKENS_PER_MINUTE = 1000

    limiter = batcher.EmbeddingRateLimiter()

    with (
        patch.object(batcher.time, "monotonic", clock.monotonic),
        patch.object(batcher.time, "sleep", clock.sleep),
    ):
        limiter.wait(400)
        limiter.wait(400)

        assert clock.now == 0

        # 400 + 400 + 300 would exceed 1000 TPM.
        limiter.wait(300)

        assert clock.now >= 60
        assert len(limiter.requests) == 1

    print(f"  Simulated wait: {clock.now:.1f} seconds")


def test_capacity_releases_after_60_seconds():
    clock = FakeClock()

    batcher.MAX_REQUESTS_PER_MINUTE = 2
    batcher.MAX_TOKENS_PER_MINUTE = 1000

    limiter = batcher.EmbeddingRateLimiter()

    with (
        patch.object(batcher.time, "monotonic", clock.monotonic),
        patch.object(batcher.time, "sleep", clock.sleep),
    ):
        limiter.wait(400)
        limiter.wait(400)

        assert len(limiter.requests) == 2

        # This should wait until the oldest reservation expires.
        limiter.wait(100)

        assert clock.now >= 60

        # Old reservations should have expired.
        assert len(limiter.requests) == 1

        # Another request should now fit.
        limiter.wait(100)

        assert len(limiter.requests) == 2

    print(f"  Final simulated time: {clock.now:.1f} seconds")


if __name__ == "__main__":
    print("\nTesting embedding rate limiter...\n")

    run_test("RPM enforcement", test_rpm_limit)
    run_test("TPM enforcement", test_tpm_limit)
    run_test("60-second rolling window", test_capacity_releases_after_60_seconds)

    print("\nAll rate limiter tests passed.")
