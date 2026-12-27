"""Draw docs/img/gains.png: the set of gains that work shrinks to nothing at the limit."""

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from limit import LIMIT, stable_region

fig, ax = plt.subplots(figsize=(8.6, 4.4), layout="constrained")
colours = ["#c9dbe4", "#94b9ca", "#4f8ba6", "#1d5571"]
for ratio, colour in zip([4, 2, 1.4, 1.15], colours, strict=True):
    k = LIMIT / np.sqrt(ratio)
    p, d = stable_region(k)
    ax.fill(np.r_[p, p[0]] / k**2, np.r_[d, d[0]] / k**2, color=colour, label=f"{ratio:g} × the limit")
ax.plot(1, 1, "o", color="#d8412f", ms=8, label="at the limit: a single point", ls="none")
ax.set(xlabel="reaction to tilt  P / p²", ylabel="reaction to tilt speed  D / (p²τ)")
ax.set_title("Reactions that keep the pole up, for four pole lengths", loc="left")
ax.legend(frameon=False, title="Pole length", loc="center left", bbox_to_anchor=(1, 0.5))
ax.spines[["top", "right"]].set_visible(False)
fig.savefig("docs/img/gains.png", dpi=160)
