/**
 * Two mattresses under one ball. Both are pressed in the same place and
 * by the same weight, so the only difference to see is the mattress.
 *
 * Each is a row of columns, 10px apart, that the ball pushes down. Springs
 * come back at once and overshoot a little; foam keeps the shape of the
 * ball and lets go of it slowly.
 */

/** Wide enough for half of a very wide screen; the rest is cropped. */
export const WIDTH = 1760;
const STEP = 10;
export const BALL = 32;
/** The top of the mattress, the foot of its core, and of the whole. */
export const TOP = 84;
const FOOT = 270;
/** The rounded end, where the cover holds the top still. */
const END = WIDTH - 46;
/** Where the ball waits, measured from the ends that face each other. */
const START = WIDTH - 190;

export type Make = {
  /** 0 to 1, as the mattress's own page draws it. */
  sink: number;
  springs: boolean;
  /** How many layers lie over the core. */
  layers: number;
};

type Bed = {
  make: Make;
  /** How deep the ball is, and each column. */
  ball: number;
  down: number[];
  speed: number[];
  paint: (drawing: Drawing) => void;
};

/** What the ball weighs at rest, and with a hand on it. */
const restOf = (m: Make) => 4.6 + 27.3 * m.sink;
const pressedOf = (m: Make) => 14 + 48 * m.sink;

/** How far a column goes down: under the ball, and near it. */
function pushed(make: Make, i: number, ball: number, at: number) {
  const x = i * STEP;
  const away = x - at;
  const under =
    Math.abs(away) < BALL
      ? ball - (BALL - Math.sqrt(BALL * BALL - away * away))
      : -99;
  const free = Math.max(0, Math.min(1, (END - x) / 34));
  const spread = make.springs ? 44 : 56;
  const near = ball > 0 ? ball * 0.82 * Math.exp(-((away / spread) ** 2)) : 0;
  return { under: under * free, all: Math.max(under, near, 0) * free };
}

const resting = (make: Make) =>
  Array.from({ length: Math.floor(WIDTH / STEP) + 2 }, (_, i) =>
    pushed(make, i, restOf(make), START).all,
  );

/* ── The drawing ──────────────────────────────────────────────────── */

export type Drawing = {
  shell: string;
  stitch: string;
  /** From the top; the core is the last. */
  layers: string[];
  /** Each spring's pocket, then its coil. */
  pockets: string;
  coils: string;
  ball: { x: number; y: number };
};

/** Where each layer starts, the core and its foot last. */
export function depthsOf(layers: number) {
  const each = layers ? Math.min(25, 70 / layers) : 0;
  return [
    ...Array.from({ length: layers + 1 }, (_, i) => TOP + 14 + i * each),
    FOOT,
  ];
}

type Point = [number, number];
const n = (v: number) => String(Math.round(v * 10) / 10);

/** Straight where nothing is pressed, which is most of it. */
function line(down: number[], depth: number, give: number, end: number) {
  const points: Point[] = [];
  for (let i = 0; i * STEP <= end; i++) {
    const flat = [down[i - 1], down[i], down[i + 1]].every(
      (d) => Math.abs(d ?? 0) < 0.05,
    );
    if (i && flat) continue;
    points.push([i * STEP, depth + down[i] * give]);
  }
  points.push([end, depth]);
  return points;
}

function curve(points: Point[]) {
  let d = `${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += `Q${n(x)} ${n(y)} ${n((x + nx) / 2)} ${n((y + ny) / 2)}`;
  }
  const last = points[points.length - 1];
  return `${d}L${n(last[0])} ${n(last[1])}`;
}

function draw(make: Make, down: number[], ball: number, at: number): Drawing {
  const depths = depthsOf(make.layers);
  // The deeper a layer lies, the less of the push reaches it.
  const core = make.springs ? 0.64 : 0.42;
  const give = (i: number) =>
    i > make.layers
      ? 0
      : 1 - (1 - core) * ((i + 0.3) / (make.layers + 0.3)) ** 1.4;

  const top = line(down, TOP, 1, WIDTH - 34);
  const layers = depths.slice(0, -1).map((depth, i) => {
    const over = line(down, depth, give(i), WIDTH - 20);
    const under = line(down, depths[i + 1], give(i + 1), WIDTH - 20).reverse();
    return `M${curve(over)}L${curve(under)}Z`;
  });

  let pockets = "";
  let coils = "";
  if (make.springs) {
    const roof = depths[make.layers] + 2;
    const floor = FOOT - 4;
    for (let c = 12; c < WIDTH - 62; c += 27) {
      const i = Math.floor(c / STEP);
      const between = c / STEP - i;
      const h = down[i] + ((down[i + 1] ?? 0) - down[i]) * between;
      const t = roof + h * core;
      pockets += `M${c - 12} ${n(t + 6)}q0 -6 6 -6h12q6 0 6 6V${floor - 6}q0 6 -6 6h-12q-6 0 -6 -6Z`;
      for (let k = 0; k <= 11; k++) {
        const y = t + 7 + ((floor - t - 14) * k) / 11;
        coils += `${k ? "L" : "M"}${c + (k % 2 ? 7.5 : -7.5)} ${n(y)}`;
      }
    }
  }

  return {
    shell: `M-6 ${n(top[0][1])}L${curve(top)}L${WIDTH - 28} ${TOP}q22 0 22 22V264q0 20 -20 20H-6Z`,
    stitch: `M${curve(top.map(([x, y]) => [x, y + 8]))}`,
    layers,
    pockets,
    coils,
    ball: { x: Math.round(at * 10) / 10, y: Math.round((TOP + ball - BALL) * 10) / 10 },
  };
}

/** Before anything moves. The same on the server as in the browser. */
export const atRest = (make: Make) =>
  draw(make, resting(make), restOf(make), START);

/* ── The movement ─────────────────────────────────────────────────── */

export class Bench {
  private beds: Bed[] = [];
  private at = START;
  private to = START;
  private pressed = false;
  private over = false;
  private frame = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Someone has moved the ball themselves. */
  touched = false;

  add(make: Make, paint: Bed["paint"]) {
    const down = resting(make);
    const bed: Bed = {
      make,
      ball: restOf(make),
      down,
      speed: down.map(() => 0),
      paint,
    };
    this.beds.push(bed);
    return () => {
      this.beds = this.beds.filter((b) => b !== bed);
      if (!this.beds.length) this.stop();
    };
  }

  /** Over the mattress, but not pressing: it follows from just above. */
  move(x: number, hovering: boolean) {
    this.touched = true;
    this.to = x;
    this.over = hovering;
    this.go();
  }

  press(x?: number) {
    this.touched = true;
    clearTimeout(this.timer);
    if (x !== undefined) this.to = x;
    this.pressed = true;
    this.go();
  }

  release() {
    this.pressed = false;
    this.go();
  }

  leave() {
    this.pressed = this.over = false;
    this.to = START;
    this.go();
  }

  /** Pressed and let go, without a hand on it. */
  tap() {
    clearTimeout(this.timer);
    this.pressed = true;
    this.go();
    this.timer = setTimeout(() => this.release(), 620);
  }

  private stop() {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** One small step in time. True while something is still moving. */
  private step(dt: number) {
    let moving = false;
    const near = (from: number, to: number, rate: number) =>
      from + (to - from) * (1 - Math.exp(-dt * rate));

    this.at = near(this.at, this.to, 16);
    if (Math.abs(this.to - this.at) > 0.3) moving = true;

    for (const bed of this.beds) {
      const { make } = bed;
      const goal = this.pressed
        ? pressedOf(make)
        : this.over
          ? -12
          : restOf(make);
      bed.ball = near(bed.ball, goal, this.pressed ? 12 : 8);
      if (Math.abs(goal - bed.ball) > 0.08) moving = true;

      for (let i = 0; i < bed.down.length; i++) {
        const { under, all } = pushed(make, i, bed.ball, this.at);
        if (make.springs) {
          bed.speed[i] += ((all - bed.down[i]) * 560 - bed.speed[i] * 7) * dt;
          bed.down[i] += bed.speed[i] * dt;
          // Nothing springs up through the ball.
          if (under > bed.down[i]) {
            bed.down[i] = under;
            bed.speed[i] = Math.max(0, bed.speed[i]);
          }
        } else {
          bed.down[i] = near(bed.down[i], all, all > bed.down[i] ? 16 : 1.1);
        }
        if (Math.abs(all - bed.down[i]) > 0.12 || Math.abs(bed.speed[i]) > 1)
          moving = true;
      }
    }
    return moving;
  }

  private paint() {
    for (const bed of this.beds)
      bed.paint(draw(bed.make, bed.down, bed.ball, this.at));
  }

  private go() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Straight to where it ends up.
      for (let i = 0; i < 400 && this.step(0.016); i++);
      this.paint();
      return;
    }
    if (this.frame) return;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.034, (now - last) / 1000) : 0.016;
      last = now;
      let moving = false;
      for (let i = 0; i < 4; i++) moving = this.step(dt / 4) || moving;
      this.paint();
      this.frame = moving ? requestAnimationFrame(tick) : 0;
    };
    this.frame = requestAnimationFrame(tick);
  }
}
