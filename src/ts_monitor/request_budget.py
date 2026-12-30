"""Task-local deadline for bounded native publisher requests.

This is a best-effort socket/retry budget, not a total wall-time guarantee
for streamed bodies, parsing, locks, or OCR. No access policy is changed.
"""
from contextlib import contextmanager
from contextvars import ContextVar
import time

_deadline = ContextVar("route_request_deadline", default=None)


@contextmanager
def bound(deadline):
    token = _deadline.set(deadline)
    try:
        yield
    finally:
        _deadline.reset(token)


def timeout(maximum):
    deadline = _deadline.get()
    if deadline is None:
        return maximum
    remaining = deadline - time.monotonic()
    if remaining <= 0:
        raise TimeoutError("route_deadline")
    return min(maximum, remaining)


def sleep(delay):
    deadline = _deadline.get()
    if deadline is not None and delay >= deadline - time.monotonic():
        raise TimeoutError("route_deadline")
    time.sleep(delay)
