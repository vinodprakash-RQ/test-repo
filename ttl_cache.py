import time
from collections import OrderedDict


class TTLCache:
    def __init__(self, capacity, ttl, clock=time.monotonic):
        if not isinstance(capacity, int) or isinstance(capacity, bool) or capacity <= 0:
            raise ValueError("capacity must be a positive integer")

        self.capacity = capacity
        self.ttl = ttl
        self.clock = clock
        self._entries = OrderedDict()

    def _purge_expired(self, now):
        expired_keys = [
            key
            for key, (_, stored_at) in self._entries.items()
            if now - stored_at >= self.ttl
        ]
        for key in expired_keys:
            del self._entries[key]

    def get(self, key, default=None):
        entry = self._entries.get(key)
        if entry is None:
            return default

        value, stored_at = entry
        if self.clock() - stored_at >= self.ttl:
            del self._entries[key]
            return default

        self._entries.move_to_end(key)
        return value

    def put(self, key, value):
        now = self.clock()
        if key in self._entries:
            del self._entries[key]
        else:
            self._purge_expired(now)
            if len(self._entries) >= self.capacity:
                self._entries.popitem(last=False)

        self._entries[key] = (value, now)

    def __len__(self):
        self._purge_expired(self.clock())
        return len(self._entries)
