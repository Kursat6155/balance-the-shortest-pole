// A ball on a light pole that stands on a moving base, and a robot with a reaction delay.
// Lengths of the base motion are in pole lengths, so gravity enters only through g / length.
export const G = 9.81;
export const FALLEN = Math.PI / 3;

// Shortest pole that a controller reacting to tilt and tilt speed can balance:
// the distance a ball falls from rest within the reaction time. See docs/PROOF.md.
export const shortestPole = (delay) => (G * delay * delay) / 2;
export const delayFor = (length) => Math.sqrt((2 * length) / G);

// Best gains for a pole length and a delay. They put three roots at the same place, and no other
// gains make small errors die out faster. `rate` < 0: errors shrink like exp(rate * t).
export function bestGains(length, delay) {
  const p2 = G / length;
  const rate = (-2 + Math.sqrt(2 + p2 * delay * delay)) / delay;
  const e = Math.exp(rate * delay);
  const D = -e * (delay * (rate * rate - p2) + 2 * rate);
  const P = -e * (rate * rate - p2) - D * rate;
  return { P, D, rate };
}

export class Pole {
  constructor(length, tilt = 0, spin = 0) {
    Object.assign(this, { length, tilt, spin, speed: 0, base: 0 });
  }

  // Changing the speed of the base kicks the pole. Exact for a jump in speed.
  setSpeed(speed) {
    this.spin -= (speed - this.speed) * Math.cos(this.tilt);
    this.speed = speed;
  }

  // Free motion between two changes of the base speed (Runge-Kutta 4).
  advance(time, h = 0.001) {
    const k = G / this.length;
    const n = Math.max(1, Math.ceil(time / h - 1e-9));
    const d = time / n;
    for (let i = 0; i < n; i += 1) {
      const [a, w] = [this.tilt, this.spin];
      const w1 = k * Math.sin(a);
      const w2 = k * Math.sin(a + (d / 2) * w);
      const w3 = k * Math.sin(a + (d / 2) * (w + (d / 2) * w1));
      const w4 = k * Math.sin(a + d * (w + (d / 2) * w2));
      this.tilt = a + d * w + ((d * d) / 6) * (w1 + w2 + w3);
      this.spin = w + (d / 6) * (w1 + 2 * w2 + 2 * w3 + w4);
    }
    this.base += this.speed * time;
  }

  get fallen() {
    return Math.abs(this.tilt) > FALLEN;
  }
}

// Sees tilt and spin as they were `delay` seconds ago.
export class Robot {
  constructor(pole, delay, gains = bestGains(pole.length, delay), h = 0.001) {
    Object.assign(this, { pole, gains, h });
    this.steps = Math.max(1, Math.round(delay / h));
    this.memory = Array.from({ length: this.steps }, () => [pole.tilt, pole.spin]);
    this.k = 0;
  }

  // The push comes in the middle of a step and uses what was seen exactly `delay` earlier.
  // Near the limit even half a step of extra delay would spoil the result.
  step() {
    const { pole, h } = this;
    pole.advance(h / 2, h);
    const [tilt, spin] = this.memory[this.k];
    const before = pole.spin;
    pole.setSpeed(pole.speed + h * (this.gains.P * tilt + this.gains.D * spin));
    this.memory[this.k] = [pole.tilt, (before + pole.spin) / 2];
    this.k = (this.k + 1) % this.steps;
    pole.advance(h / 2, h);
  }
}

// A push that the robot survives from 2.5 times the limit upwards (times sqrt(g / length)).
export const PUSH = 0.04;

// The balancing run: hold each length for HOLD seconds, then the pole shrinks.
export const START = 1;
export const SHRINK = 0.85;
export const HOLD = 5;
export const lengthAt = (level) => START * SHRINK ** level;

export function median(values) {
  const v = [...values].sort((a, b) => a - b);
  return v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
}
