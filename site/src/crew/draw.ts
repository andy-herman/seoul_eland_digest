import { Camera, Market, Scarf, Train } from "./rounds";
import type { words } from "./copy";

export type Round = Market | Train | Camera | Scarf;
export type Point = { x: number; y: number };
export const width = 480, height = 536;
const white = "#fff8e8", mint = "#65f3ce", peach = "#ffb76d", pink = "#ff6b86", navy = "#101b38";
const dishes = ["#ffbd57", "#ff7669", "#5ae2be", "#c5a0ff", "#ff9e58", "#ff95c6", "#78bdff"];
const stall = (i: number) => ({ x: i < 4 ? 72 + i * 112 : 128 + (i - 4) * 112, y: i < 4 ? 345 : 462 });
const grid = (size: number) => 450 / size;
const center = (cell: number, size: number) => ({
  x: 15 + (cell % size + .5) * grid(size),
  y: 17 + (Math.floor(cell / size) + .5) * grid(size),
});

export function cellAt(p: Point, size: number) {
  const col = Math.floor((p.x - 15) / grid(size)), row = Math.floor((p.y - 17) / grid(size));
  return col >= 0 && row >= 0 && col < size && row < size ? row * size + col : -1;
}

export function marketAction(p: Point) {
  if (p.y > 41 && p.y < 259 && p.x >= 12 && p.x < 468) return 7 + Math.floor((p.x - 12) / 152);
  return dishes.findIndex((_, i) => Math.abs(stall(i).x - p.x) < 55 && Math.abs(stall(i).y - p.y) < 56);
}

export function assets(round: Round) {
  if (round instanceof Market) return dishes.map((_, i) => `crew/dish-${i}`);
  if (round instanceof Camera) return ["night-small", "../ball-still", ...attackers(round).map(n => `../h2h/players/${n}-home`)];
  const numbers = round instanceof Train ? round.riders : round.numbers;
  return [...numbers.values()].map(n => `../h2h/heads/${n}`);
}

function attackers(round: Camera) {
  const forwards = [7, 10, 11, 16, 70, 8, 90];
  return [forwards[round.round % 7], forwards[(round.round + 3) % 7], 1];
}

type Picture = HTMLImageElement | HTMLCanvasElement;
type Words = ReturnType<typeof words>;
export class Board {
  readonly pictures = new Map<string, HTMLImageElement>();
  readonly photos: HTMLCanvasElement[] = [];
  cursor = -1;
  lens = { x: 240, y: 240 };
  feedback = "";
  flash = 0;
  lastDish = -1;
  constructor(readonly c: CanvasRenderingContext2D, readonly t: Words) {}

  async load(round: Round, base: string) {
    await Promise.all(assets(round).map(async key => {
      if (this.pictures.has(key)) return;
      const img = new Image();
      img.src = `${base}${key}.webp`;
      await img.decode();
      this.pictures.set(key, img);
    }));
  }

  private box(x: number, y: number, w: number, h: number, r: number, fill: string, edge = "", stroke = 2) {
    const c = this.c;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = stroke; c.stroke(); }
  }

  private text(value: string | number, x: number, y: number, size: number, color = white, max = 460) {
    const c = this.c;
    c.font = `900 ${size}px "Pretendard Variable",sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(String(value), x, y + 1, max);
  }

  private image(key: string | Picture, x: number, y: number, size: number) {
    const img = typeof key === "string" ? this.pictures.get(key)! : key;
    const s = size / Math.max(img.width, img.height);
    this.c.drawImage(img, x - img.width * s / 2, y - img.height * s / 2, img.width * s, img.height * s);
  }

  draw(round: Round) {
    const c = this.c;
    c.fillStyle = navy;
    c.fillRect(0, 0, width, height);
    if (round instanceof Market) this.market(round);
    else if (round instanceof Camera) this.camera(round);
    else this.map(round);
    if (this.flash > 0 && this.feedback) {
      this.box(142, 234, 196, 46, 23, "#0c1536f2", peach);
      this.text(this.feedback, 240, 257, 22, white, 177);
    }
  }

  private market(m: Market) {
    this.box(0, 0, 480, 536, 0, "#552943");
    for (let i = 0; i < 16; i++) this.box(i * 30, -10, 30, 41, 10, i % 2 ? "#fff1d2" : "#eb5665");
    for (let i = 0; i < 14; i++) this.box(i * 37, 275, 34, 261, 3, i % 2 ? "#86412d" : "#76382e");
    m.orders.forEach((o, i) => {
      const x = 16 + 152 * i, selected = m.selected === i;
      this.box(x, 52, 144, 207, 14, "#24122c");
      this.box(x, 46, 144, 207, 14, selected ? white : "#f2dac4", selected ? mint : "#cd967e", selected ? 5 : 2);
      this.box(x + 8, 55, 128, 31, 9, selected ? "#03695b" : "#804054");
      this.text(`${"QWE"[i]}   ·   ${Math.ceil(o.left)}s`, x + 72, 71, 17);
      const h = 136 / o.items.length;
      o.items.forEach((dish, j) => {
        const y = 90 + j * h + h / 2;
        const served = j < o.served;
        if (j === o.served) this.box(x + 7, y - h / 2 + 1, 130, h - 2, 8, dishes[dish] + "82");
        this.image(`crew/dish-${dish}`, x + 55, y, Math.min(50, h - 2));
        this.text(served ? "✓" : dish + 1, x + 104, y, 24, served ? "#007052" : navy);
        if (served) this.box(x + 10, y - 1, 78, 3, 1, "#087362");
      });
      this.box(x + 10, 232, 124, 9, 5, "#c9aa9e");
      this.box(x + 10, 232, 124 * Math.max(0, o.left / o.limit), 9, 5, o.left < 4 ? "#dc2047" : "#168062");
    });
    dishes.forEach((color, i) => {
      const { x, y } = stall(i);
      this.box(x - 51, y - 49, 102, 107, 16, "#462135");
      this.box(x - 51, y - 53, 102, 105, 16, "#fff1d5", this.lastDish === i && this.flash > 0 ? mint : color, 5);
      this.image(`crew/dish-${i}`, x, y - 10, 74);
      this.box(x - 49, y - 51, 26, 26, 11, color);
      this.text(i + 1, x - 36, y - 38, 17, navy);
      this.text(this.t.dishes[i], x, y + 35, 14, navy, 95);
    });
    // Two centered rows keep the hearts clear of the fifth snack on narrow screens.
    for (let i = 0; i < Market.maxHearts; i++) {
      const x = i < 3 ? 18 + 19 * i : 27.5 + 19 * (i - 3);
      this.text("♥", x, i < 3 ? 453 : 475, 20, i < m.hearts ? "#ffadb3" : "#492132");
    }
    this.text(`×${Math.min(5, m.streak)}`, 443, 474, 24, peach);
  }

  private map(m: Train | Scarf) {
    const c = this.c, n = m.size, side = grid(n);
    const train = m instanceof Train;
    const marks = train ? m.riders : m.numbers;
    for (let i = 0; i < n * n; i++) {
      const { x, y } = center(i, n);
      const lit = m.path.includes(i);
      const terminal = train && (i === m.start || i === m.end);
      const highlight = !train && i === m.next;
      const tint = train ? "#163453" : "#37366a";
      const edge = i === this.cursor ? white : highlight ? peach : terminal ? mint : "#45608c";
      this.box(x - side / 2 + 3, y - side / 2 + 3, side - 6, side - 6, 13,
        lit ? (train ? "#106961" : "#52569c") : tint, edge, highlight ? 4 : 1.6);
      if (train) {
        const mask = m.tracks[i];
        const ends = [[0, -1], [1, 0], [0, 1], [-1, 0]].filter((_, d) => mask & (1 << d));
        const [a, b = [0, 0]] = ends;
        c.beginPath();
        c.moveTo(x + a[0] * side / 2, y + a[1] * side / 2);
        c.quadraticCurveTo(x, y, x + b[0] * side / 2, y + b[1] * side / 2);
        c.lineWidth = 18; c.strokeStyle = "#091833"; c.stroke();
        c.lineWidth = 10; c.strokeStyle = lit ? mint : "#a2bee3"; c.stroke();
        c.setLineDash([3, 5]); c.lineWidth = 4; c.strokeStyle = navy; c.stroke(); c.setLineDash([]);
        if (terminal) {
          this.box(x - 24, y - 23, 48, 46, 13, i === m.start ? mint : peach);
          if (i === m.start) {
            this.box(x - 16, y - 16, 32, 32, 7, navy);
            this.box(x - 11, y - 10, 22, 12, 3, mint);
            this.text("• •", x, y + 9, 16);
          } else this.text("⚑", x, y, 31, navy);
        }
      } else {
        this.box(x - 19, y - 20, 38, 35, 8, "#51548e");
        this.box(x - 21, y + 6, 42, 12, 5, "#7677ba");
      }
    }
    if (!train) {
      c.beginPath();
      for (const cell of m.path) {
        const {x,y} = center(cell, n);
        c.lineTo(x, y);
      }
      c.lineJoin = "round";
      c.strokeStyle = navy; c.lineWidth = 28; c.stroke();
      c.strokeStyle = mint; c.lineWidth = 21; c.stroke();
      c.setLineDash([13, 16]); c.strokeStyle = "#1966bb"; c.stroke(); c.setLineDash([]);
      const last = center(m.path.at(-1)!, n);
      this.box(last.x - 15, last.y - 15, 30, 30, 14, white, mint, 6);
    }
    for (const [cell, num] of marks) {
      const p = center(cell, n);
      const hit = m.path.includes(cell);
      const fill = hit ? mint : peach;
      if (train) {
        const x = p.x + (m.tracks[cell] === 3 || m.tracks[cell] === 6 ? -19 : 19);
        const y = p.y + (m.tracks[cell] === 9 ? 19 : -19);
        this.box(x - 14, y - 14, 28, 28, 14, fill);
        this.image(`../h2h/heads/${num}`, x, y, 24);
      } else {
        this.box(p.x - 23, p.y - 26, 46, 46, 23, fill);
        this.image(`../h2h/heads/${num}`, p.x, p.y - 5, 40);
        this.box(p.x - 20, p.y + 10, 40, 23, 11, navy, fill);
        this.text(num, p.x, p.y + 21, 17, fill);
      }
    }
    if (train) {
      this.text(`${this.t.riders}   ${m.count} / 11`, 90, 501, 17, mint, 150);
      for (let i = 0; i < 11; i++) this.box(179 + 26 * i, 490, 19, 24, 6, i < m.count ? mint : "#395073");
    } else {
      const step = 440 / marks.size;
      let i = 0;
      for (const [cell, num] of marks) {
        const x = 20 + (i++ + .5) * step;
        const active = cell === m.next;
        this.box(x - 23, 483, 46, 37, 10, active ? peach : m.path.includes(cell) ? mint : "#38487c");
        this.text(num, x, 502, 19, active || m.path.includes(cell) ? navy : white);
      }
    }
  }

  private camera(m: Camera) {
    const c = this.c, {x,y} = m.subject;
    const [passer, scorer, keeper] = attackers(m);
    c.drawImage(this.pictures.get("night-small")!, 0, 0, 480, 216);
    this.box(0, 163, 480, 251, 0, "#108866");
    for (let i = 0; i < 5; i++) this.box(0, 163 + i * 50, 480, 21, 0, "#45b78055");
    this.box(85, 158, 310, 106, 1, "#eaf7ff22", white, 6);
    for (let i = 1; i < 17; i++) this.box(85 + i * 18, 158, 1, 105, 0, "#fff9");
    for (let i = 0; i < 6; i++) this.box(85, 162 + i * 18, 310, 1, 0, "#fff9");
    this.box(42, 248, 396, 121, 0, "transparent", "#ffffff9c", 3);
    const direction = (m.round + m.phase) % 2 ? -1 : 1;
    const other = 240 + direction * (164 - 16 * Math.sin(m.time * 3));
    const player = (num: number, px: number, py: number, size: number, frame: number, facing: number) => {
      this.box(px - size * .31, py + size * .39, size * .62, size * .13, 12, "#06294777");
      const img = this.pictures.get(`../h2h/players/${num}-home`)!;
      const cell = img.height;
      const natural = num === 90 || (frame === 4 && (num === 7 || num === 16)) ? -1 : 1;
      c.save();
      c.translate(px, py);
      c.scale(facing * natural, 1);
      c.drawImage(img, frame * cell, 0, cell, cell, -size * .58, -size * .69, size * 1.16, size * 1.16);
      c.restore();
    };
    const stride = Math.floor(m.time * 5) % 2;
    const pose = m.phase === 2 ? 5 : Math.abs(m.delta) < .24 ? 4 : stride;
    player(keeper, 240 + 108 * Math.sin(m.elapsed * 2.4), 203, 102, stride, Math.cos(m.elapsed * 2.4) > 0 ? 1 : -1);
    player(m.phase === 0 ? scorer : passer, other, 281, 88, m.phase === 2 ? 5 : stride, -direction);
    player(m.phase === 0 ? passer : scorer, x, y, 148, pose, direction);
    if (m.phase < 2) {
      const kick = Math.min(1, Math.max(0, m.delta * 2.4));
      const foot = x + direction * 35;
      const bx = foot + (m.phase === 0 ? other - foot : 240 - foot) * kick;
      const by = (y + 60) * (1 - kick) + (m.phase === 0 ? 312 : 172) * kick - Math.sin(Math.PI * kick) * 72;
      c.drawImage(this.pictures.get("../ball-still")!, bx - 14, by - 14, 28, 28);
    } else {
      for (let i = 0; i < 48; i++) this.box((i * 175) % 480, (m.time * 110 + i * 37) % 355 + 45, 5, 10, 1, dishes[i % 7]);
    }
  }

  focus(m: Camera) {
    const current = m.phase;
    const {x,y} = m.subject;
    const color = Math.abs(m.delta) <= m.window ? mint : white;
    const r = m.radius;
    for (const a of [-1,1]) for (const b of [-1,1]) {
      this.box(x + a * r - (a > 0 ? 14 : 0), y + b * r, 18, 4, 2, color);
      this.box(x + a * r, y + b * r - (b > 0 ? 14 : 0), 4, 18, 2, color);
    }
    this.box(this.lens.x - 13, this.lens.y - 13, 26, 26, 13, "#1320474d", white);
    this.box(this.lens.x - 3, this.lens.y - 3, 6, 6, 3, pink);
    this.box(10, 10, 460, 57, 11, "#091430eb");
    this.text(`${current + 1} / 3    ${this.t.scene[current]}`, 240, 27, 18);
    const scale = 414 / m.length;
    this.box(33, 44, 414, 11, 6, "#455679");
    this.box(33 + (m.beats[current] - m.window) * scale, 44, 2 * m.window * scale, 11, 4, mint);
    this.box(29 + m.time * scale, 38, 8, 24, 4, white);
    this.box(0, 413, 480, 123, 0, navy);
    for (let i = 0; i < 3; i++) {
      const x = 82 + 158 * i;
      const mark = m.marks[i];
      this.box(x - 68, 424, 136, 100, 10, "#25345e", current === i ? peach : "#56648a");
      if (this.photos[i]) this.image(this.photos[i], x, 459, 64);
      else this.text(i + 1, x, 459, 28, "#97a7ce");
      this.text(mark === null ? this.t.scene[i] : `${mark} / 100`, x, 506, 15, mark === 0 ? pink : white);
    }
  }

  capture(m: Camera, x: number, y: number) {
    this.camera(m);
    const photo = document.createElement("canvas");
    photo.width = photo.height = 360;
    const size = 180;
    photo.getContext("2d")!.drawImage(this.c.canvas, Math.max(0, Math.min(600, 2 * x - size)),
      Math.max(0, Math.min(466, 2 * y - size)), size * 2, size * 2, 0, 0, 360, 360);
    this.photos[m.phase] = photo;
  }
}
