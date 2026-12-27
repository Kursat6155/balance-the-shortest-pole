import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).parent.parent / "analysis"))
from limit import LIMIT, best_gains, best_rate, growth_rate, stable_region


@pytest.mark.parametrize("k", [0.3, 0.7, 1.0, 1.3, 1.4])
def test_best_gains_reach_the_proven_rate(k):
    # A triple root moves by about the cube root of the rounding error.
    assert growth_rate(k, *best_gains(k)) == pytest.approx(best_rate(k), abs=2e-4)


def test_no_random_gains_beat_the_proven_rate():
    rng = np.random.default_rng(3)
    for k in (0.5, 1.0, 1.4, 1.5, 2.0):
        p0, d0 = best_gains(k)
        for scale in (0.01, 0.1, 1.0):
            for p, d in rng.normal((p0, d0), scale, (150, 2)):
                assert growth_rate(k, p, d) >= best_rate(k) - 1e-9


def test_limit_is_the_square_root_of_two():
    assert best_rate(LIMIT) == pytest.approx(0, abs=1e-12)
    assert growth_rate(0.99 * LIMIT, *best_gains(0.99 * LIMIT)) < 0
    assert growth_rate(1.01 * LIMIT, *best_gains(1.01 * LIMIT)) > 0


@pytest.mark.parametrize("ratio", [4, 2, 1.4])
def test_region_edge_separates_stable_from_unstable(ratio):
    k = LIMIT / np.sqrt(ratio)
    p, d = stable_region(k)
    centre = np.array([p.mean(), d.mean()])
    assert growth_rate(k, *centre) < 0
    for edge in np.c_[p, d][20:-20:40]:
        assert growth_rate(k, *(centre + 0.97 * (edge - centre))) < 0
        assert growth_rate(k, *(centre + 1.03 * (edge - centre))) > 0
    assert growth_rate(k, 0.99 * k * k, d.mean()) > 0  # left of the line P = k^2


def test_region_is_empty_beyond_the_limit():
    assert stable_region(1.42)[0].size == 0
