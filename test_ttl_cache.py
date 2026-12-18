import unittest

from ttl_cache import TTLCache


class FakeClock:
    def __init__(self):
        self.now = 0.0

    def __call__(self):
        return self.now

    def advance(self, seconds):
        self.now += seconds


class TTLCacheTests(unittest.TestCase):
    def setUp(self):
        self.clock = FakeClock()
        self.cache = TTLCache(capacity=2, ttl=10, clock=self.clock)

    def test_capacity_must_be_positive_integer(self):
        for capacity in (0, -1, 1.5, True, "2"):
            with self.subTest(capacity=capacity):
                with self.assertRaises(ValueError):
                    TTLCache(capacity, ttl=10, clock=self.clock)

    def test_entry_expires_exactly_at_ttl(self):
        self.cache.put("key", "value")
        self.clock.advance(9.999)
        self.assertEqual(self.cache.get("key"), "value")
        self.clock.advance(0.001)
        self.assertIsNone(self.cache.get("key"))
        self.assertEqual(len(self.cache), 0)

    def test_get_does_not_reset_ttl(self):
        self.cache.put("key", "value")
        self.clock.advance(6)
        self.assertEqual(self.cache.get("key"), "value")
        self.clock.advance(4)
        self.assertIsNone(self.cache.get("key"))

    def test_put_replaces_value_and_resets_ttl(self):
        self.cache.put("key", "old")
        self.clock.advance(8)
        self.cache.put("key", "new")
        self.clock.advance(9)
        self.assertEqual(self.cache.get("key"), "new")
        self.clock.advance(1)
        self.assertIsNone(self.cache.get("key"))

    def test_get_marks_key_most_recently_used(self):
        self.cache.put("first", 1)
        self.cache.put("second", 2)
        self.assertEqual(self.cache.get("first"), 1)
        self.cache.put("third", 3)
        self.assertEqual(self.cache.get("first"), 1)
        self.assertIsNone(self.cache.get("second"))

    def test_put_existing_key_marks_it_most_recently_used(self):
        self.cache.put("first", 1)
        self.cache.put("second", 2)
        self.cache.put("first", 10)
        self.cache.put("third", 3)
        self.assertEqual(self.cache.get("first"), 10)
        self.assertIsNone(self.cache.get("second"))

    def test_put_purges_all_expired_entries_before_eviction(self):
        self.cache.put("first", 1)
        self.cache.put("second", 2)
        self.clock.advance(10)
        self.cache.put("third", 3)
        self.assertEqual(len(self.cache), 1)
        self.assertEqual(self.cache.get("third"), 3)

    def test_len_purges_expired_entries(self):
        self.cache.put("first", 1)
        self.clock.advance(10)
        self.assertEqual(len(self.cache), 0)

    def test_get_returns_provided_default(self):
        self.assertEqual(self.cache.get("missing", "fallback"), "fallback")


if __name__ == "__main__":
    unittest.main()
