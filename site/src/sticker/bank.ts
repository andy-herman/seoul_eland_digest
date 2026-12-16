export const WIDTH = 440;
export const HEIGHT = 560;
export const STEP = 1 / 120;
export const KICKS = 4;
export const BALL = 14;
export const GOAL = 49;
export const RAIL = 14;
export const SPOT = 486;
export const MOUTH = 72;
export const PEG = 25;
export const TARGET = 31;
export const MAX_ANGLE = 1.39;

export type Point = { x: number; y: number };
export type Effect = Point & { type: "pass" | "bank" | "block" | "merge" | "clear"; points?: number };

function pitch(players: [number, number, number][], pegs: [number, number][], speed = 0) {
  return {
    players: players.map(([x, y, num]) => ({ x, y, num })),
    pegs: pegs.map(([x, y]) => ({ x, y })),
    speed,
  };
}

export const pitches = [
  pitch([[220, 260, 7]], [[100, 185], [340, 185], [104, 370], [336, 370]]),
  pitch([[105, 320, 10], [320, 215, 16]], [[220, 278]]),
  pitch([[75, 230, 5], [365, 230, 8]], [[220, 155], [220, 365]]),
  pitch([[152, 310, 70], [286, 310, 11]], [[78, 198], [362, 198]], 1.9),
  pitch([[95, 143, 6], [325, 346, 7]], [[160, 257], [280, 200], [70, 398]], 2.1),
  pitch([[85, 302, 16], [355, 302, 5], [220, 190, 10]], [[220, 360], [108, 155], [332, 155]]),
  pitch([[123, 392, 24], [319, 392, 8]], [[220, 254], [70, 220], [370, 220]], 2.6),
  pitch([[70, 162, 11], [365, 368, 6], [222, 288, 7]], [[125, 258], [320, 234], [176, 399]], 1.9),
  pitch([[220, 186, 8], [220, 381, 70]], [[150, 291], [290, 291], [74, 388], [366, 388]], 3.2),
  pitch([[80, 217, 7], [360, 217, 16], [218, 339, 10]], [[129, 133], [310, 133], [220, 228], [320, 404]], 2.3),
  pitch([[97, 398, 5], [332, 146, 6], [149, 237, 11]], [[312, 350], [90, 305], [219, 153]], 2.8),
  pitch([[70, 321, 10], [370, 321, 7], [219, 168, 16]], [[213, 284], [114, 210], [326, 210], [298, 430]], 3.1),
];

export class BankShot {
  readonly field;
  readonly lit = new Set<number>();
  readonly effects: Effect[] = [];
  ball = { x: WIDTH / 2, y: SPOT, vx: 0, vy: 0 };
  time = 0;
  flight = 0;
  kicks = KICKS;
  result: "goal" | "miss" | null = null;

  constructor(readonly level: number) {
    this.field = pitches[level];
  }

  get open() { return this.lit.size === this.field.players.length; }
  get stars() { return this.result === "goal" ? Math.min(3, this.kicks + 1) : 0; }
  get keeper() { return WIDTH / 2 + Math.sin(this.time * this.field.speed) * 81; }

  shoot(angle: number) {
    if (this.flight || this.result) return;
    this.kicks--;
    this.flight = 2.25;
    this.ball.vx = Math.sin(angle) * 555;
    this.ball.vy = -Math.cos(angle) * 555;
  }

  step() {
    if (this.result) return;
    this.time += STEP;
    if (!this.flight) return;
    const b = this.ball;
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;
    this.flight -= STEP;
    const hit = (type: Effect["type"]) => this.effects.push({ x: b.x, y: b.y, type });
    if (b.x < RAIL + BALL || b.x > WIDTH - RAIL - BALL) {
      b.x = Math.max(RAIL + BALL, Math.min(WIDTH - RAIL - BALL, b.x));
      b.vx *= -1;
      hit("bank");
    }
    for (const p of this.field.players) {
      if (!this.lit.has(p.num) && Math.hypot(b.x - p.x, b.y - p.y) <= TARGET + BALL) {
        this.lit.add(p.num);
        this.effects.push({ x: p.x, y: p.y, type: "pass" });
      }
    }
    const bounce = (x: number, y: number, radius: number) => {
      const d = Math.hypot(b.x - x, b.y - y);
      if (d >= radius + BALL || !d) return;
      const nx = (b.x - x) / d, ny = (b.y - y) / d;
      const normal = b.vx * nx + b.vy * ny;
      b.x = x + nx * (radius + BALL);
      b.y = y + ny * (radius + BALL);
      if (normal >= 0) return;
      b.vx -= 2 * normal * nx;
      b.vy -= 2 * normal * ny;
      hit("bank");
    };
    for (const p of this.field.pegs) bounce(p.x, p.y, PEG);
    if (this.field.speed) bounce(this.keeper, 89, 23);
    if (b.y < GOAL + BALL) {
      const betweenPosts = Math.abs(b.x - WIDTH / 2) <= MOUTH - BALL;
      if (betweenPosts && this.open) {
        this.result = "goal";
        return;
      }
      b.vy = Math.abs(b.vy);
      b.y = GOAL + BALL;
      hit(betweenPosts ? "block" : "bank");
    }
    if (this.flight <= 0 || b.y > HEIGHT + BALL) {
      this.flight = 0;
      this.ball = { x: WIDTH / 2, y: SPOT, vx: 0, vy: 0 };
      if (this.kicks === 0) this.result = "miss";
    }
  }

  // Run the same collisions as a real kick, including the keeper's position at impact.
  preview(angle: number) {
    const sim = new BankShot(this.level);
    sim.time = this.time;
    this.lit.forEach((num) => sim.lit.add(num));
    sim.shoot(angle);
    const points: Point[] = [];
    for (let i = 0; i < 158 && sim.flight && !sim.result; i++) {
      sim.step();
      if (sim.flight && i % 4 === 3) points.push({ x: sim.ball.x, y: sim.ball.y });
    }
    return points;
  }
}
