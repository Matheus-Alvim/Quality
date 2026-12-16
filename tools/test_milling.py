import unittest
from milling import normalize


class Milling(unittest.TestCase):
    def test_nan_zero_and_conditions(self):
        data = [dict(case=2, run=i, VB=v, DOC=1.5, feed=.5, material=2)
                for i, v in enumerate([0, float("nan")], 1)]
        self.assertEqual(list(normalize(data)), [
            [2, 1, 0, "mm", "Aço", 1.5, .5],
            [2, 2, "", "mm", "Aço", 1.5, .5]])
