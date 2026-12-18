import unittest

from hello import greet


class GreetTests(unittest.TestCase):
    def test_greets_name(self):
        self.assertEqual(greet("Ada"), "Hello, Ada!")

    def test_empty_name_uses_world(self):
        self.assertEqual(greet(""), "Hello, world!")


if __name__ == "__main__":
    unittest.main()
