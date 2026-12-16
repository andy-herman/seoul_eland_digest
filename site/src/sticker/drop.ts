import { HEIGHT, RAIL, STEP, WIDTH, type Effect, type Point } from "./bank";

export const line = 106;
export const spawn = 46;
export const capacity = 6;
export const tiers = [
  { num: 1, radius: 26, color: "#55f1d2" },
  { num: 6, radius: 34, color: "#ff984c" },
  { num: 10, radius: 42, color: "#ff73a5" },
  { num: 5, radius: 50, color: "#70bcff" },
  { num: 11, radius: 56, color: "#c998ff" },
  { num: 8, radius: 63, color: "#b4ef57" },
  { num: 7, radius: 72, color: "#fff4db" },
  { num: 16, radius: 81, color: "#ffcf36" },
];
export type Piece = Point & { tier: number; vx: number; vy: number; age: number };

function piece(x: number, y: number, tier: number): Piece {
  return { x, y, tier, vx: 0, vy: 0, age: 0 };
}

export function clampX(x: number, tier: number) {
  const edge = RAIL + tiers[tier].radius;
  return Math.max(edge, Math.min(WIDTH - edge, x));
}

export class SquadDrop {
  pieces: Piece[] = [
    piece(62, 520, 0), piece(152, 510, 1), piece(233, 505, 2),
    piece(310, 521, 0), piece(385, 514, 1),
  ];
  readonly effects: Effect[] = [];
  current = 0;
  next = 1;
  cooldown = 0;
  danger = 0;
  score = 0;
  charge = 0;
  combo = 0;
  result: "cup" | "full" | null = null;

  constructor(private readonly random = Math.random) {}

  drop(x: number) {
    if (this.cooldown || this.result) return;
    const spot = clampX(x, this.current);
    if (this.pieces.some(p => Math.hypot(spot - p.x, spawn - p.y) < tiers[p.tier].radius + tiers[this.current].radius)) return;
    this.pieces.push(piece(spot, spawn, this.current));
    this.current = this.next;
    this.next = Math.floor(this.random() * 3);
    this.cooldown = .44;
    this.combo = 0;
    return true;
  }

  clearSmallest() {
    if (this.charge < capacity || this.result || !this.pieces.length) return;
    const smallest = Math.min(...this.pieces.map(p => p.tier));
    this.pieces = this.pieces.filter(p => {
      if (p.tier !== smallest) return true;
      this.effects.push({ x: p.x, y: p.y, type: "clear" });
      return false;
    });
    this.danger = 0;
    this.charge = 0;
  }

  private merge(i: number, j: number) {
    const a = this.pieces[i], b = this.pieces[j];
    const level = a.tier + 1;
    const p = piece((a.x + b.x) / 2, (a.y + b.y) / 2, level);
    p.vy = -92;
    this.pieces.splice(j, 1);
    this.pieces[i] = p;
    this.charge = Math.min(capacity, this.charge + 1);
    const points = 10 * (2 ** level) * ++this.combo;
    this.score += points;
    this.effects.push({ type: "merge", x: p.x, y: p.y, points });
    if (level === tiers.length - 1) this.result = "cup";
  }

  step() {
    if (this.result) return;
    this.cooldown = Math.max(0, this.cooldown - STEP);
    for (const p of this.pieces) {
      p.age += STEP;
      p.vy += 1320 * STEP;
      p.vx *= .995;
      p.x += p.vx * STEP;
      p.y += p.vy * STEP;
    }
    // Multiple contact passes keep stacks stable when a larger token appears inside a pile.
    for (let pass = 0; pass < 5; pass++) {
      for (let i = 0; i < this.pieces.length; i++) {
        const a = this.pieces[i], ra = tiers[a.tier].radius;
        for (let j = i + 1; j < this.pieces.length; j++) {
          const b = this.pieces[j], rb = tiers[b.tier].radius;
          const dx = b.x - a.x, dy = b.y - a.y;
          const sum = ra + rb;
          if (dx * dx + dy * dy > sum * sum) continue;
          if (a.tier === b.tier) {
            this.merge(i, j);
            if (this.result) return;
            break;
          }
          const d = Math.hypot(dx, dy);
          const nx = d ? dx / d : 1, ny = d ? dy / d : 0;
          const split = rb * rb / (ra * ra + rb * rb);
          const impulse = Math.max(0, (a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * 1.19;
          a.x -= (sum - d) * nx * split;
          a.y -= (sum - d) * ny * split;
          b.x += (sum - d) * nx * (1 - split);
          b.y += (sum - d) * ny * (1 - split);
          a.vx -= impulse * nx * split;
          a.vy -= impulse * ny * split;
          b.vx += impulse * nx * (1 - split);
          b.vy += impulse * ny * (1 - split);
        }
      }
      for (const p of this.pieces) {
        const x = clampX(p.x, p.tier);
        if (x !== p.x) {
          p.x = x;
          p.vx *= -.29;
        }
        const floor = HEIGHT - RAIL - tiers[p.tier].radius;
        if (p.y >= floor) {
          p.y = floor;
          p.vy = -Math.max(p.vy, 0) * .18;
          p.vx *= .91;
        }
      }
    }
    const high = this.pieces.some(p => p.age > .6 && p.y - tiers[p.tier].radius < line);
    this.danger = high ? this.danger + STEP : 0;
    if (this.danger > 1.6) this.result = "full";
  }
}
