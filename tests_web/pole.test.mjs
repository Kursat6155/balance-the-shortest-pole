import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  G, PUSH, Pole, Robot, bestGains, delayFor, lengthAt, median, shortestPole,
} from "../web/js/pole.js";

const near = (a, b, tol) => assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`);
const run = (length, delay, gains, seconds = 40) => {
  const pole = new Pole(length, 0.002);
  const robot = new Robot(pole, delay, gains);
  let late = 0;
  for (let k = 0; k < seconds * 1000; k += 1) {
    robot.step();
    if (pole.fallen) return Infinity;
    if (k > (seconds - 2) * 1000) late = Math.max(late, Math.abs(pole.tilt));
  }
  return late;
};

test("limit equals the free fall distance and inverts", () => {
  near(shortestPole(0.2), 0.1962, 1e-12);
  near(delayFor(shortestPole(0.23)), 0.23, 1e-12);
});

test("free pole keeps its energy and follows the exact small-tilt solution", () => {
  const pole = new Pole(0.5, 0.3, 0.1);
  const energy = () => pole.spin ** 2 / 2 + (G / 0.5) * Math.cos(pole.tilt);
  const start = energy();
  pole.advance(3);
  near(energy(), start, 1e-9);
  const small = new Pole(0.5, 1e-6);
  small.advance(0.7);
  near(small.tilt / 1e-6, Math.cosh(Math.sqrt(G / 0.5) * 0.7), 1e-6);
});

test("many small speed steps give the pole on a smoothly accelerated base", () => {
  // At base acceleration a = g tan(tilt), in pole lengths g tan(tilt) / length, the tilt stays put.
  const pole = new Pole(0.4, 0.3);
  const a = (G * Math.tan(0.3)) / 0.4;
  for (let k = 0; k < 2000; k += 1) {
    pole.setSpeed(pole.speed + a * 5e-5);
    pole.advance(1e-4, 1e-4);
    pole.setSpeed(pole.speed + a * 5e-5);
  }
  near(pole.tilt, 0.3, 1e-6);
});

test("best gains put a triple root at the best rate", () => {
  for (const [length, delay] of [[1, 0.2], [0.3, 0.2], [0.21, 0.2]]) {
    const { P, D, rate: r } = bestGains(length, delay);
    const p2 = G / length;
    const e = Math.exp(-r * delay);
    near((r * r - p2 + (P + D * r) * e) / p2, 0, 1e-12);
    near((2 * r + (D - delay * (P + D * r)) * e) / p2, 0, 1e-12);
    near((2 + (delay * delay * (P + D * r) - 2 * delay * D) * e) / p2, 0, 1e-12);
    assert.ok(r < 0);
  }
});

test("robot with delay balances just above the limit", () => {
  for (const delay of [0.1, 0.2, 0.3]) {
    assert.ok(run(1.1 * shortestPole(delay), delay) < 0.002, `delay ${delay}`);
  }
});

test("just below the limit no gains work, neither the best nor any on a grid", () => {
  const delay = 0.2;
  const length = 0.95 * shortestPole(delay);
  const p2 = G / length;
  assert.ok(run(length, delay) > 0.002);
  for (let a = 1; a < 1.3; a += 0.05) {
    for (let b = 0.7; b < 1.4; b += 0.1) {
      assert.ok(run(length, delay, { P: a * p2, D: b * p2 * delay }, 40) > 0.002, `${a} ${b}`);
    }
  }
});

test("a push is survived at 2.5 times the limit, as the page says", () => {
  for (const delay of [0.1, 0.2, 0.35]) {
    const pole = new Pole(2.5 * shortestPole(delay), 0.004);
    const robot = new Robot(pole, delay);
    for (let k = 0; k < 15000; k += 1) {
      if (k === 1000) pole.spin += PUSH * Math.sqrt(G / pole.length);
      robot.step();
      assert.ok(!pole.fallen);
    }
    assert.ok(Math.abs(pole.tilt) < 0.01);
  }
});

test("levels shrink and the median is right", () => {
  assert.ok(lengthAt(8) < 0.28 && lengthAt(8) > 0.27);
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
});

test("README quotes the values the code gives", () => {
  const text = readFileSync("README.md", "utf8");
  for (const d of [0.15, 0.2, 0.25, 0.3]) {
    assert.ok(text.includes(`| ${Math.round(d * 1000)} ms | ${(100 * shortestPole(d)).toFixed(0)} cm |`), `${d}`);
  }
});
