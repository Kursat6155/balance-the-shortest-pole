import {
  G, HOLD, PUSH, Pole, Robot, delayFor, lengthAt, median, shortestPole,
} from "./pole.js";

const $ = (id) => document.getElementById(id);
const PAGE = "https://kursat6155.github.io/balance-the-shortest-pole/";
const INK = "#17262f";
const BALL = "#d8412f";
const BALL_RADIUS = 0.022; // metres
const cm = (metres) => `${(100 * metres).toFixed(metres < 0.1 ? 1 : 0)} cm`;

const store = {
  get(key) {
    try {
      const v = Number(localStorage.getItem(`pole-${key}`));
      return v > 0 ? v : null;
    } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(`pole-${key}`, value); } catch { /* private mode */ }
  },
};

let reaction = store.get("reaction"); // seconds
let best = store.get("best"); // metres
let game = { mode: "idle" };

const canvas = $("game");
function surface(element) {
  const ratio = Math.min(2, devicePixelRatio || 1);
  const [w, h] = [element.clientWidth, element.clientHeight];
  if (element.width !== Math.round(w * ratio) || element.height !== Math.round(h * ratio)) {
    [element.width, element.height] = [Math.round(w * ratio), Math.round(h * ratio)];
  }
  const g = element.getContext("2d");
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, w, h);
  return { g, w, h, unit: h * 0.56, ground: h - 34 };
}

function disc(g, x, y, r, colour) {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * Math.PI);
  g.fill();
}

function drawPole({ g, unit, ground }, x, tilt, length) {
  const [tx, ty] = [x + unit * Math.sin(tilt), ground - 12 - unit * Math.cos(tilt)];
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x, ground - 12);
  g.lineTo(tx, ty);
  g.stroke();
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(x - 30, ground - 12, 60, 14, 5);
  g.fill();
  // The view zooms in as the pole gets shorter, so the ball looks bigger.
  disc(g, tx, ty, Math.max(6, (BALL_RADIUS / length) * unit), BALL);
}

function floor({ g, w, ground }) {
  g.fillStyle = "#b9c7ce";
  g.fillRect(0, ground + 2, w, 2);
}

// ---- Text ----------------------------------------------------------------

function verdict() {
  if (!best && !reaction) return "";
  if (!best) return `Your reaction time is ${Math.round(1000 * reaction)} ms. In that time a ball falls ${cm(shortestPole(reaction))}. A robot this slow could not balance a shorter pole. Can you?`;
  const held = `Your shortest pole is ${cm(best)}.`;
  if (!reaction) return `${held} That is the limit of a robot with a reaction time of ${Math.round(1000 * delayFor(best))} ms. Take the ball test to compare.`;
  const limit = shortestPole(reaction);
  if (best < limit) return `${held} That beats the limit of ${cm(limit)} for a robot with your reaction time of ${Math.round(1000 * reaction)} ms. It suggests that you predict and do not only react.`;
  return `${held} A robot with your reaction time of ${Math.round(1000 * reaction)} ms could go down to ${cm(limit)}.`;
}

function say(text) {
  $("status").textContent = text;
}

function show() {
  $("verdict").textContent = verdict();
  $("copy").hidden = !best;
  $("mine").disabled = !reaction;
}

// ---- Step 1: catch the ball ------------------------------------------------

function startCatch() {
  game = { mode: "catch", times: [], phase: "wait", at: performance.now() + 1500 + 2000 * Math.random() };
  $("bar").hidden = true;
  say("Watch the ball. Click, tap or press space as soon as it falls. Five catches.");
  canvas.focus({ preventScroll: true });
}

function nextDrop(delay = 1200) {
  Object.assign(game, { phase: "wait", at: performance.now() + delay + 1200 + 2000 * Math.random() });
}

function catchBall(time) {
  if (game.phase === "wait") {
    if (time < game.at - 900 && game.times.length && time < (game.since ?? 0) + 600) return;
    say("Too early. Wait until it falls.");
    nextDrop();
    return;
  }
  if (game.phase !== "fall") return;
  const seconds = (time - game.start) / 1000;
  if (seconds < 0.1) {
    say("That was a guess, not a reaction. Wait until it falls.");
    nextDrop();
    return;
  }
  game.times.push(seconds);
  game.phase = "caught";
  game.fell = Math.min(0.6, (G * seconds * seconds) / 2);
  if (game.times.length === 5) {
    reaction = median(game.times);
    store.set("reaction", reaction);
    game.mode = "caught";
    say(`Done. Your middle value of five is ${Math.round(1000 * reaction)} ms, a fall of ${cm(shortestPole(reaction))}. Now balance the pole.`);
    show();
    return;
  }
  say(`${Math.round(1000 * seconds)} ms, the ball fell ${cm((G * seconds * seconds) / 2)}. Catch ${game.times.length + 1} of 5.`);
  game.since = time;
  setTimeout(() => { if (game.phase === "caught" && game.mode === "catch") nextDrop(200); }, 1100);
}

function drawCatch(now) {
  const s = surface(canvas);
  const { g, w, h } = s;
  if (game.phase === "wait" && now >= game.at) Object.assign(game, { phase: "fall", start: now });
  const seconds = game.phase === "fall" ? (now - game.start) / 1000 : 0;
  const fell = game.phase === "fall" ? (G * seconds * seconds) / 2 : game.phase === "caught" ? game.fell : 0;
  const scale = (h - 60) / 0.6;
  const x = w / 2;
  g.font = "14px system-ui, sans-serif";
  g.fillStyle = INK;
  g.strokeStyle = "#8a9aa3";
  g.lineWidth = 1.5;
  for (let k = 0; k <= 12; k += 1) {
    const y = 30 + k * 0.05 * scale;
    g.beginPath();
    g.moveTo(x + 50, y);
    g.lineTo(x + (k % 2 ? 60 : 70), y);
    g.stroke();
    if (k % 2 === 0) g.fillText(`${k * 5} cm`, x + 78, y + 5);
  }
  disc(g, x, 30 + Math.min(fell, 0.7) * scale, 18, BALL);
  if (game.phase === "fall" && seconds > 1.2) {
    say("Missed. Click as soon as it falls.");
    nextDrop();
  }
}

// ---- Step 2: balance ---------------------------------------------------------

function ready(level = 0) {
  game = { mode: "ready", level, pole: new Pole(lengthAt(level)), target: 0, keys: 0 };
  $("bar").hidden = false;
  $("bar").value = 0;
  say(`Pole: ${cm(lengthAt(level))}. Press the field, then move left and right to keep the ball up.`);
  canvas.focus({ preventScroll: true });
}

function release(now) {
  if (game.mode !== "ready") return;
  Object.assign(game, { mode: "count", until: now + 1200, last: now });
  say("Get ready\u2026");
}

function lose() {
  const held = game.level - 1 >= (game.from ?? 0) ? lengthAt(game.level - 1) : null;
  const again = Math.max(0, game.level - 2);
  game = { ...game, mode: "lost", again };
  say(`It fell at ${cm(lengthAt(game.level))}. ${held ? `You held ${cm(held)}.` : ""}`);
  $("balance").textContent = again ? `Try again from ${cm(lengthAt(again))}` : "Try again";
  show();
}

function drawBalance(now) {
  const s = surface(canvas);
  floor(s);
  const { pole } = game;
  const range = s.w / 2 - 34;
  if (game.mode === "count" || game.mode === "play") {
    const dt = Math.min(0.05, Math.max(0.001, (now - game.last) / 1000));
    game.last = now;
    if (game.keys) game.target += game.keys * 1.6 * s.unit * dt;
    game.target = Math.max(-range, Math.min(range, game.target));
    const target = game.target / s.unit;
    if (game.mode === "count") {
      pole.base = target;
      if (now >= game.until) {
        Object.assign(game, { mode: "play", held: 0, from: game.level });
        pole.spin = (Math.random() < 0.5 ? -1 : 1) * 0.08;
        pole.speed = 0;
      }
    } else {
      pole.setSpeed((target - pole.base) / dt);
      pole.advance(dt);
      game.held += dt;
      if (pole.fallen) lose();
      else if (game.held >= HOLD) {
        const done = lengthAt(game.level);
        if (!best || done < best) {
          best = done;
          store.set("best", best);
        }
        game.level += 1;
        game.held = 0;
        pole.length = lengthAt(game.level);
        show();
      }
      if (game.mode === "play") {
        $("bar").value = game.held / HOLD;
        const text = `Pole: ${cm(pole.length)}. Hold it for ${HOLD} seconds and it gets shorter.`;
        if ($("status").textContent !== text) say(text);
      }
    }
  } else if (game.mode === "lost" && Math.abs(pole.tilt) < Math.PI / 2) {
    pole.setSpeed(0);
    pole.advance(1 / 60);
    pole.tilt = Math.max(-1.62, Math.min(1.62, pole.tilt));
  }
  const x = s.w / 2 + pole.base * s.unit;
  drawPole(s, x, pole.tilt, pole.length);
  canvas.dataset.tilt = pole.tilt;
  canvas.dataset.spin = pole.spin;
  canvas.dataset.mode = game.mode;
}

let grip = null;
canvas.onpointerdown = (e) => {
  if (game.mode === "catch") return catchBall(e.timeStamp);
  if (game.mode === "idle" || game.mode === "caught") ready(0);
  canvas.setPointerCapture(e.pointerId);
  grip = { id: e.pointerId, x: e.clientX };
  release(performance.now());
};
canvas.onpointermove = (e) => {
  if (!grip || grip.id !== e.pointerId || !["count", "play"].includes(game.mode)) return;
  game.target += e.clientX - grip.x;
  grip.x = e.clientX;
};
canvas.onpointerup = canvas.onpointercancel = (e) => {
  if (e.pointerType !== "mouse") grip = null;
};
addEventListener("pointermove", (e) => {
  // A mouse need not stay pressed, and may leave the field.
  if (e.target !== canvas && grip && e.pointerType === "mouse" && grip.id === e.pointerId) canvas.onpointermove(e);
});
canvas.onkeydown = (e) => {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (e.repeat) return;
    if (game.mode === "catch") catchBall(e.timeStamp);
    else if (game.mode === "lost") ready(game.again);
    else if (game.mode === "ready") release(performance.now());
  } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    game.keys = e.key === "ArrowLeft" ? -1 : 1;
  }
};
canvas.onkeyup = (e) => {
  if (e.key.startsWith("Arrow")) game.keys = 0;
};

$("catch").onclick = startCatch;
$("balance").onclick = () => ready(game.mode === "lost" ? game.again : 0);
$("copy").onclick = async () => {
  const text = `I balanced a ${cm(best)} pole${reaction ? `. My reaction time is ${Math.round(1000 * reaction)} ms, so a robot would stop at ${cm(shortestPole(reaction))}` : ""}. How short can you go?\n${PAGE}`;
  try {
    await navigator.clipboard.writeText(text);
    $("copy").textContent = "Copied";
    setTimeout(() => { $("copy").textContent = "Copy my result"; }, 1500);
  } catch {
    $("share").hidden = false;
    $("share").value = text;
    $("share").select();
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ["count", "play"].includes(game.mode)) ready(game.level);
});

// ---- Robot ---------------------------------------------------------------------

const field = $("robot");
let robot = null;
let owed = 0;
let robotPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;

function resetRobot() {
  const delay = Number($("delay").value) / 1000;
  const length = Number($("length").value) / 100;
  const pole = new Pole(length, 0.004);
  robot = new Robot(pole, delay);
  owed = 0;
  const limit = shortestPole(delay);
  $("delay-out").textContent = `${Math.round(1000 * delay)} ms`;
  $("length-out").textContent = cm(length);
  const ratio = length / limit;
  $("robot-text").textContent = `The limit is ${cm(limit)}. `
    + (ratio < 1 ? "This pole is shorter: every setting of the robot fails, and the smallest tilt grows."
      : ratio < 2.5 ? "This pole is longer: the robot corrects small tilts, but a push may be too much."
        : "This pole is much longer: the robot brings it back even after a push.");
}

function drawRobot(dt) {
  const s = surface(field);
  const { pole } = robot;
  if (!robotPaused) {
    owed = Math.min(0.05, owed + dt);
    while (owed >= robot.h && Math.abs(pole.tilt) < Math.PI / 2) {
      if (pole.fallen) {
        pole.setSpeed(0);
        pole.advance(robot.h);
      } else robot.step();
      owed -= robot.h;
    }
  }
  floor(s);
  const x = s.w / 2;
  // The camera follows the base; the marks on the ground show how it moves.
  s.g.fillStyle = "#8a9aa3";
  const shift = ((pole.base % 0.5) + 0.5) % 0.5;
  for (let k = -12; k <= 12; k += 1) s.g.fillRect(x + (k * 0.5 - shift) * s.unit, s.ground + 6, 2, 9);
  drawPole(s, x, Math.max(-1.6, Math.min(1.6, pole.tilt)), pole.length);
  field.dataset.fallen = pole.fallen;
}

$("delay").oninput = $("length").oninput = resetRobot;
$("restart").onclick = () => { robotPaused = false; resetRobot(); };
$("push").onclick = () => { robotPaused = false; robot.pole.spin += PUSH * Math.sqrt(G / robot.pole.length); };
$("mine").onclick = () => {
  $("delay").value = Math.round(1000 * reaction);
  $("length").value = Math.round(100 * (best ?? 1.5 * shortestPole(reaction)));
  robotPaused = false;
  resetRobot();
};

let lastFrame = performance.now();
function frame(now) {
  if (game.mode === "catch" || game.mode === "caught") drawCatch(now);
  else {
    game.pole ??= new Pole(1);
    drawBalance(now);
  }
  drawRobot(Math.min(0.05, (now - lastFrame) / 1000));
  lastFrame = now;
  requestAnimationFrame(frame);
}
resetRobot();
show();
requestAnimationFrame(frame);
