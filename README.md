# Balance the Shortest Pole: A Browser Game About Reaction Time

A browser game that measures your reaction time and sets it against the shortest pole a delayed controller can balance.

### [▶ Play in your browser](https://kursat6155.github.io/balance-the-shortest-pole/)

[![A base moves left and right to keep a ball on a pole upright. The pole gets shorter and the ball finally falls.](docs/img/game.gif)](https://kursat6155.github.io/balance-the-shortest-pole/)

[![CI](https://github.com/Kursat6155/balance-the-shortest-pole/actions/workflows/ci.yml/badge.svg)](https://github.com/Kursat6155/balance-the-shortest-pole/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/browser_code-no_dependencies-blue.svg)

Short poles fall faster than you can react. **For a robot that reacts as slowly as you, the limit is exactly the distance a ball falls within your reaction time.** Measure your reaction, then try to beat it.

## How to play

1. **Catch the ball.** It falls without warning. Five catches give your reaction time and the distance the ball fell.
2. **Balance the pole.** Hold it for five seconds and it becomes 15% shorter.
3. **Compare with the robot.** Give it your reaction time and find the length where it fails.

| Reaction time | Shortest pole for the robot |
| ---: | ---: |
| 150 ms | 11 cm |
| 200 ms | 20 cm |
| 250 ms | 31 cm |
| 300 ms | 44 cm |

## The result

The robot sees the tilt $\theta$ and its rate of change, both with a delay $\tau$. It moves the base in proportion to them. Control engineers call this PD control. For a light pole of length $\ell$ with a ball on top:

$$\text{some setting balances the pole} \quad\Longleftrightarrow\quad \ell \gt \frac{g\tau^2}{2}$$

The right-hand side is the free-fall distance in the time $\tau$. The mass of the ball does not matter, and neither does the skill of whoever tunes the robot.

[**The proof**](docs/PROOF.md) differentiates one equation twice, and both settings of the robot vanish. The same step gives the best possible settings in closed form.

![Four nested regions of working reactions. They shrink to a single point as the pole length approaches the limit.](docs/img/gains.png)

Reactions that work form a region. As the pole gets shorter, the region closes to a point: react a little too much or too little, and the pole falls.

## How it is checked

- `analysis/limit.py` finds the growth rate of errors from a separate numerical method (Chebyshev collocation). It agrees with the closed form, and none of 2,250 random settings does better.
- The game's own simulation balances at 1.1 times the limit and fails at 0.95 times the limit with all 43 settings tried.
- The free pole keeps its energy and follows the exact solution for small tilts.

```bash
node --test tests_web/*.test.mjs
pip install numpy pytest && pytest
```

## Is this result new?

No. The critical length of a delayed balancing task is known from the work of Stépán, Insperger, Milton and others, and [an experiment with people](https://pmc.ncbi.nlm.nih.gov/articles/PMC6894588) found that the shortest stick they can balance does grow with $\tau^2$. People need a longer stick than the limit, because their senses and movements are not exact. For a uniform stick it is $\tfrac{3}{4}g\tau^2$, which is 1.5 times the value here. This project adds a game, a short proof and code that anyone can check. See the [sources](docs/PROOF.md#sources).

## Limits

- **People are not PD robots.** They predict, and prediction can go below the limit. [The proof page](docs/PROOF.md#4-what-if-you-predict) shows the price.
- **Your computer adds delay.** Screen and mouse often add some tens of milliseconds. Both tests contain it, so compare them with each other.
- **Reacting to a ball and correcting a pole are different tasks.** Your delay need not be the same in both. The comparison is a good estimate, not a medical test.
- **The theorem is about small tilts.** After a real push the robot needs a longer pole. In our simulation, a modest push needs 2.5 times the limit.

## Related projects

- [draw-a-wind-tunnel](https://github.com/Kursat6155/draw-a-wind-tunnel): draw a shape, measure its drag and beat the record
- [lightest-bridge](https://github.com/Kursat6155/lightest-bridge): draw a truss and compare it with the proven lightest design
- [grid-operator-sim](https://github.com/Kursat6155/grid-operator-sim): keep a power grid alive in a browser game on real grid physics
- [outguess-the-machine](https://github.com/Kursat6155/outguess-the-machine): guard three gates against an attacker that learns your habits
- [guard-the-grid](https://github.com/Kursat6155/guard-the-grid): stop false meter readings that no alarm can see, at the lowest possible price

## Related simulations

- [Inverted Pendulum](https://eigenarium.com/en/sim/inverted-pendulum/): automatic balancing of the same system.
- [PID Control](https://eigenarium.com/en/sim/pid-control/): the controller family used for it.

[Eigenarium](https://eigenarium.com/en/) is my free, open collection of interactive science simulations.

## Citation and author

Citation data is in [`CITATION.cff`](CITATION.cff). Written by [Kürşat Deniz](https://github.com/Kursat6155) ([kursatdeniz.me](https://kursatdeniz.me)). MIT licence.
