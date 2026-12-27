# Why the limit is a falling ball

Prerequisites: derivatives and the exponential function. Section 2 also uses complex numbers.

## 1. The equation

A ball sits on a light pole of length $\ell$. The base accelerates with $a$. For the tilt $\theta$:

$$\ell\ddot\theta = g\sin\theta - a\cos\theta$$

For small tilts $\sin\theta \approx \theta$ and $\cos\theta \approx 1$. Write $p^2 = g/\ell$. Without control a small tilt grows like $e^{pt}$, so short poles fall fast.

The robot sees everything a time $\tau$ late. It chooses $a/\ell = P\thinspace\theta(t-\tau) + D\thinspace\dot\theta(t-\tau)$:

$$\ddot\theta(t) = p^2\theta(t) - P\thinspace\theta(t-\tau) - D\thinspace\dot\theta(t-\tau)$$

Try $\theta = e^{\lambda t}$. After multiplying by $e^{\lambda\tau}$, the allowed $\lambda$ are the roots of

$$f(\lambda) = (\lambda^2 - p^2)\thinspace e^{\lambda\tau} + P + D\lambda$$

The pole is balanced if every root has a negative real part: then all errors die out.

## 2. No setting works below the limit

**Differentiate twice.** The settings $P$ and $D$ disappear:

$$f''(\lambda) = e^{\lambda\tau}\left(\tau^2\lambda^2 + 4\tau\lambda + 2 - p^2\tau^2\right)$$

**Use the Gauss–Lucas theorem.** For a polynomial, the roots of the derivative lie in the convex hull of the roots. So if all roots lie to the left of a vertical line, those of the derivative do too. The same holds for $f$. It has the form of a polynomial in $\lambda$ and $e^{\lambda\tau}$ with positive $\tau$, and $e^{\lambda\tau}$ is the limit of $(1+\lambda\tau/n)^n$, whose roots lie far to the left. (The precise statement concerns the Hermite–Biehler class of entire functions; see Levin.)

**Conclude.** If the pole is balanced, both roots of the bracket have negative real parts. For a quadratic with positive leading coefficients this needs a positive constant term:

$$2 - p^2\tau^2 \gt 0 \quad\Longleftrightarrow\quad \ell \gt \frac{g\tau^2}{2}$$

$P$ and $D$ were arbitrary, so no tuning helps. ∎

**A bonus.** The rightmost root of the bracket is

$$\lambda^\ast = \frac{-2 + \sqrt{2 + p^2\tau^2}}{\tau}$$

By the same argument, no setting makes all errors die out faster than $e^{\lambda^\ast t}$.

## 3. Above the limit a setting exists

Choose $P$ and $D$ so that $f(\lambda^\ast) = 0$ and $f'(\lambda^\ast) = 0$:

$$D = -e^{\lambda^\ast\tau}\left(\tau(\lambda^{\ast 2} - p^2) + 2\lambda^\ast\right), \qquad P = -e^{\lambda^\ast\tau}(\lambda^{\ast 2} - p^2) - D\lambda^\ast$$

Since $f''(\lambda^\ast) = 0$ holds already, $\lambda^\ast$ is a triple root. It is negative when $\ell \gt g\tau^2/2$. In our calculations no other root lies further to the right, so this setting is the best possible one. We checked that numerically and do not prove it here; for equations of this kind it is known as *multiplicity-induced dominancy*. The robot in the game uses this setting.

This best setting is fragile. A triple root splits quickly when a gain or the delay is slightly off. In our first version the timing was off by less than a millisecond, and with a delay of 0.1 s the robot dropped poles 20% above the limit.

**Check with numbers.** For $p\tau = 1$ the formula gives $\lambda^\ast\tau = -2+\sqrt3 = -0.268$. The independent program finds $-0.268$ too. The change of sign lies between $p\tau = 1.41$ and $1.42$, around $\sqrt2$.

## 4. What if you predict?

A robot that knows the physics can calculate from the old picture where the pole is now. Such a robot can balance any length, on paper. The price is sensitivity.

Let $T(s)$ describe how errors in what the robot sees turn into movement. For any linear controller that balances the pole, two facts hold. The delay is part of the loop, so $T(s) = e^{-s\tau}\thinspace T_0(s)$ with $T_0$ stable. And at the unstable growth rate, $T(p) = 1$, so $T_0(p) = e^{p\tau}$. By the maximum principle, a stable function is at least as large somewhere on the imaginary axis as at a point to the right of it, and there $|T| = |T_0|$:

$$\max_\omega |T(i\omega)| \ge e^{p\tau}$$

| Pole length | $p\tau$ | Errors at the worst frequency grow at least |
| --- | ---: | ---: |
| four times the limit | 0.71 | 2.0 times |
| at the limit | 1.41 | 4.1 times |
| a quarter of the limit | 2.83 | 16.9 times |

So prediction buys shorter poles and pays with shaking. The game cannot tell which strategy you use. If you beat the limit clearly, you probably did more than react.

## 5. From a ball to a stick

A uniform stick of length $L$ falls like a ball on a light pole of length $\tfrac23 L$. Its limit is therefore $L \gt \tfrac34 g\tau^2$, 1.5 times as long.

## Sources

- B. A. Kovacs, J. Milton, T. Insperger, ["Virtual stick balancing: sensorimotor uncertainties related to angular displacement and velocity"](https://pmc.ncbi.nlm.nih.gov/articles/PMC6894588), *Royal Society Open Science* (2019): the critical length in theory and in an experiment with people.
- Y. P. Leong, J. C. Doyle, ["Understanding robust control theory via stick balancing"](https://arxiv.org/abs/1606.03520) (2016): the same task as an introduction to robust control.
- B. Ya. Levin, *Distribution of Zeros of Entire Functions*, American Mathematical Society, for the Gauss–Lucas step beyond polynomials.
