import { rng, SQUAD } from "../h2h/data";

export const games = ["night-market", "last-train", "twelfth-frame", "scarf-relay"] as const;
export type Game = typeof games[number];
export const stages = 6;
export const vendors = [7, 10, 5, 38, 19, 11, 18, 13, 20, 3, 25, 28];

export function reward(game: Game, round: number) {
  if (game === "night-market") return `vendor-${vendors[round]}`;
  if (game === "scarf-relay" && round === 2 * stages - 1) return "finale-7";
  const crew = SQUAD.filter((_, i) => i % 3 === games.indexOf(game) - 1);
  return String(crew[round].num);
}

export function neighbors(i: number, size: number) {
  return [
    i >= size ? i - size : -1,
    i % size < size - 1 ? i + 1 : -1,
    i < size * (size - 1) ? i + size : -1,
    i % size ? i - 1 : -1,
  ];
}

// Reconnect one end of a serpentine path to a neighbor and reverse the loop.
// Each shuffle still visits every seat once, so every board has a solution.
export function route(size: number, seed: number) {
  const random = rng(seed);
  const cells = Array.from({ length: size ** 2 }, (_, i) =>
    Math.floor(i / size) % 2 ? i + size - 1 - 2 * (i % size) : i);
  for (let n = 0; n < size ** 3; n++) {
    if (random() < .5) cells.reverse();
    const options = neighbors(cells[0], size).filter(x => x >= 0 && x !== cells[1]);
    const index = cells.indexOf(options[Math.floor(random() * options.length)]);
    cells.unshift(...cells.splice(0, index).reverse());
  }
  return cells;
}

export function crewNumbers(seed: number, count: number) {
  const random = rng(seed);
  const nums = SQUAD.map(p => p.num);
  return Array.from({ length: count }, () => nums.splice(Math.floor(random() * nums.length), 1)[0]);
}

export function rotate(mask: number) {
  return ((mask << 1) & 15) | (mask >> 3);
}

export class Train {
  readonly size: number;
  readonly tracks: number[];
  readonly riders = new Map<number, number>();
  readonly start: number;
  readonly end: number;
  readonly par: number;
  readonly budget: number;
  path: number[] = [];
  turns = 0;

  constructor(round: number) {
    const hard = round >= stages;
    this.size = hard ? 6 : 5;
    const random = rng(2304 + round * 3637);
    const path = route(this.size, 8301 + round * 73).slice(0, (hard ? 26 : 17) + round % stages);
    this.start = path[0];
    this.end = path[path.length - 1];
    const riders = crewNumbers(round + 5618, 11);
    riders.forEach((num, i) => this.riders.set(path[1 + Math.floor(i * (path.length - 2) / 11)], num));
    let par = 0;
    this.tracks = Array.from({ length: this.size ** 2 }, (_, cell) => {
      const index = path.indexOf(cell);
      if (index < 0) return [3, 5, 6, 9, 10, 12][Math.floor(random() * 6)];
      const exits = neighbors(cell, this.size);
      let mask = 0;
      if (index > 0) mask |= 1 << exits.indexOf(path[index - 1]);
      if (index < path.length - 1) mask |= 1 << exits.indexOf(path[index + 1]);
      if (cell === this.start || cell === this.end) return mask;
      const period = mask === 5 || mask === 10 ? 2 : 4;
      const scramble = Math.floor(random() * period);
      par += (period - scramble) % period;
      for (let i = 0; i < scramble; i++) mask = rotate(mask);
      return mask;
    });
    this.par = par;
    this.budget = par + (hard ? 7 : 14) - round % stages;
    this.trace();
  }

  private trace() {
    this.path = [this.start];
    while (this.path.at(-1) !== this.end) {
      const here = this.path.at(-1)!;
      const next = neighbors(here, this.size).find((cell, dir) =>
        cell >= 0 && !this.path.includes(cell) &&
        (this.tracks[here] & (1 << dir)) && (this.tracks[cell] & (1 << ((dir + 2) % 4))));
      if (next === undefined) break;
      this.path.push(next);
    }
  }

  get count() { return this.path.filter(cell => this.riders.has(cell)).length; }
  get won() { return this.path.at(-1) === this.end && this.count === this.riders.size; }
  get done() { return this.won || this.turns >= this.budget; }
  get stars() { return !this.won ? 0 : this.turns <= this.par ? 3 : this.turns <= this.par + 3 ? 2 : 1; }

  turn(cell: number) {
    if (this.done || cell === this.start || cell === this.end || !this.tracks[cell]) return;
    this.tracks[cell] = rotate(this.tracks[cell]);
    this.turns++;
    this.trace();
  }
}

export class Scarf {
  readonly size: number;
  readonly numbers = new Map<number, number>();
  readonly path: number[];
  readonly limit: number;
  elapsed = 0;
  rewinds = 0;

  constructor(round: number) {
    const hard = round >= stages;
    this.size = hard ? 6 : 5;
    this.limit = (hard ? 100 : 150) - (round % stages) * 7;
    const path = route(this.size, 6543 + round * 317);
    this.path = [path[0]];
    const nums = crewNumbers(9765 + round * 33, hard ? 8 : 6).sort((a, b) => a - b);
    nums.forEach((num, i) => this.numbers.set(path[Math.round(i * (path.length - 1) / (nums.length - 1))], num));
  }

  get next() { return [...this.numbers.keys()].find(i => !this.path.includes(i)); }
  get won() { return this.path.length === this.size ** 2; }
  get done() { return this.won || this.elapsed >= this.limit; }
  get stars() { return !this.won ? 0 : this.rewinds <= 3 ? 3 : this.rewinds <= 10 ? 2 : 1; }

  visit(cell: number) {
    if (this.done || cell < 0 || cell === this.path.at(-1)) return false;
    const index = this.path.indexOf(cell);
    if (index >= 0 && index === this.path.length - 2) {
      this.path.pop();
      this.rewinds++;
      return true;
    }
    if (index >= 0 || !neighbors(this.path.at(-1)!, this.size).includes(cell)) return false;
    if (this.numbers.has(cell) && (cell !== this.next ||
        (cell === [...this.numbers.keys()].at(-1) && this.path.length < this.size ** 2 - 1))) return false;
    this.path.push(cell);
    return true;
  }
}

interface Order {
  items: number[];
  served: number;
  left: number;
  limit: number;
}

export class Market {
  static readonly maxHearts = 5;
  readonly orders: Order[];
  readonly target: number;
  readonly limit = 90;
  private readonly random: () => number;
  private readonly hard: boolean;
  elapsed = 0;
  mistakes = 0;
  streak = 0;
  served = 0;
  selected = 0;
  score = 0;

  constructor(readonly round: number) {
    this.hard = round >= stages;
    this.target = (this.hard ? 22 : 14) + (round % stages) * 2;
    this.random = rng(53821 + round * 1391);
    this.orders = Array.from({ length: 3 }, (_, i) => this.ticket(i * 3));
  }

  private ticket(extra = 0): Order {
    const count = (this.hard ? 3 : 2) + (this.random() < .35 + this.elapsed / 190 ? 1 : 0);
    const limit = (this.hard ? 11 : 17) - (this.round % stages) * .6 - this.elapsed / 24 + count * .65 + extra;
    return { items: Array.from({ length: count }, () => Math.floor(this.random() * 7)), served: 0, left: limit, limit };
  }

  get won() { return this.served >= this.target; }
  get hearts() { return Market.maxHearts - this.mistakes; }
  get done() { return this.won || this.hearts <= 0 || this.elapsed >= this.limit; }
  get stars() { return this.won ? Math.max(1, 3 - this.mistakes) : 0; }

  private replace(index: number) {
    this.orders[index] = this.ticket();
    this.selected = this.orders.reduce((best, order, i) => order.left < this.orders[best].left ? i : best, 0);
  }

  tick(seconds: number) {
    if (this.done) return;
    this.elapsed += seconds;
    for (const [i, order] of this.orders.entries()) {
      order.left -= seconds;
      if (order.left <= 0 && !this.done) {
        this.mistakes++;
        this.streak = 0;
        this.replace(i);
      }
    }
  }

  serve(dish: number) {
    if (this.done) return;
    const ticket = this.orders[this.selected];
    if (ticket.items[ticket.served] !== dish) {
      this.streak = 0;
      this.mistakes++;
      return false;
    }
    ticket.served++;
    if (ticket.served === ticket.items.length) {
      this.served++;
      this.streak++;
      this.score += Math.round(ticket.left * 5) + ticket.items.length * 25 * Math.min(this.streak, 5);
      this.replace(this.selected);
    }
    return true;
  }
}

export class Camera {
  readonly beats: number[];
  readonly length: number;
  readonly window: number;
  readonly radius: number;
  readonly marks: (number | null)[] = [null, null, null];
  elapsed = 0;

  constructor(readonly round: number) {
    const hard = round >= stages;
    this.length = (hard ? 3.3 : 4.4) - (round % stages) * .15;
    this.window = (hard ? .26 : .46) - (round % stages) * .021;
    this.radius = (hard ? 53 : 76) - (round % stages) * 3;
    const random = rng(1181 * (round + 1));
    this.beats = Array.from({ length: 3 }, () => this.length * (.47 + .32 * random()));
  }

  get phase() { return Math.min(2, Math.floor(this.elapsed / this.length)); }
  get time() { return this.elapsed - this.phase * this.length; }
  get delta() { return this.time - this.beats[this.phase]; }
  get subject() {
    const travel = this.time / this.length;
    const direction = (this.round + this.phase) % 2 ? -1 : 1;
    const x = 240 + direction * (travel - .5) * 345;
    const y = 252 + Math.sin(travel * 7 + this.round + this.phase) * 57;
    return { x, y };
  }
  get won() { return this.marks.every(n => n !== null && n > 0); }
  get done() { return this.elapsed >= this.length * 3 || this.marks[2] !== null; }
  get score() { return this.marks.reduce<number>((total, n) => total + (n ?? 0), 0); }
  get stars() { return !this.won ? 0 : this.score >= 240 ? 3 : this.score >= 195 ? 2 : 1; }

  tick(seconds: number) {
    if (this.done) return;
    this.elapsed += seconds;
    for (let i = 0; i < 3; i++) {
      if (this.elapsed >= (i + 1) * this.length) this.marks[i] ??= 0;
    }
  }

  snap(x: number, y: number) {
    if (this.done || this.marks[this.phase] !== null) return;
    const pos = this.subject;
    const distance = Math.hypot(pos.x - x, pos.y - y) / this.radius;
    const timing = Math.abs(this.delta) / this.window;
    const points = Math.max(distance, timing) > 1 ? 0 : Math.round(100 - (distance + timing) * 30);
    this.marks[this.phase] = points;
    return points;
  }
}
