"""How short a pole can a delayed controller balance? A check that is independent of the game.

Time is measured in units of the delay, and k = p * delay with p = sqrt(g / length).
The characteristic equation is  s^2 - k^2 + (P + D s) exp(-s) = 0.
"""

from __future__ import annotations

import numpy as np

LIMIT = np.sqrt(2)  # the claim: k below sqrt(2) can be balanced, k above cannot


def growth_rate(k: float, p_gain: float, d_gain: float, n: int = 24) -> float:
    """Largest real part of the roots, from a Chebyshev discretisation of the delay."""
    x = np.cos(np.pi * np.arange(n + 1) / n)
    c = np.r_[2.0, np.ones(n - 1), 2.0] * (-1.0) ** np.arange(n + 1)
    dx = x[:, None] - x[None, :]
    diff = np.outer(c, 1 / c) / (dx + np.eye(n + 1))
    diff -= np.diag(diff.sum(axis=1))
    a = np.kron(2 * diff, np.eye(2))
    a[:2] = 0
    a[0, 1] = 1
    a[1, 0] = k * k
    a[1, -2:] = -p_gain, -d_gain
    return float(np.linalg.eigvals(a).real.max())


def best_rate(k: float) -> float:
    """The best possible growth rate, from the proof."""
    return float(-2 + np.sqrt(2 + k * k))


def best_gains(k: float) -> tuple[float, float]:
    r = best_rate(k)
    d = -np.exp(r) * (r * r - k * k + 2 * r)
    return float(-np.exp(r) * (r * r - k * k) - d * r), float(d)


def stable_region(k: float, points: int = 400) -> tuple[np.ndarray, np.ndarray]:
    """Edge of the stable gains: roots i*w on the curve, a root at zero on the line P = k^2."""
    if k >= LIMIT:
        return np.array([]), np.array([])
    low, high = 1e-6, np.pi / 2
    w = np.linspace(low, high, 20001)
    outside = np.nonzero((w**2 + k * k) * np.cos(w) < k * k)[0]
    w = np.linspace(low, w[outside[0]], points)
    return (w**2 + k * k) * np.cos(w), (w**2 + k * k) * np.sin(w) / w
