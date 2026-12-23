"""Keeps strangers from using up the model. Counts in memory, per server process."""

import threading
import time
from collections import defaultdict, deque

PER_VISITOR = (8, 600)  # questions, seconds
PER_DAY = 400

_lock = threading.Lock()
_visitors: dict[str, deque[float]] = defaultdict(deque)
_day = [0, 0]


def allow(visitor: str) -> bool:
    now = time.time()
    count, window = PER_VISITOR
    with _lock:
        today = int(now // 86400)
        if _day[0] != today:
            _day[:] = [today, 0]
            _visitors.clear()
        asked = _visitors[visitor]
        while asked and asked[0] < now - window:
            asked.popleft()
        if len(asked) >= count or _day[1] >= PER_DAY:
            return False
        asked.append(now)
        _day[1] += 1
        return True
