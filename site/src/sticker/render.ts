import {
  BankShot, BALL, GOAL, HEIGHT, MOUTH, PEG, RAIL, SPOT, TARGET, WIDTH, type Effect,
} from "./bank";
import { SquadDrop, clampX, line, spawn, tiers } from "./drop";

type Brush = CanvasRenderingContext2D;
type Sprites = Map<number, HTMLImageElement>;
const mid = WIDTH / 2;
const navy = "#10183e";

function disk(c: Brush, x: number, y: number, r: number, color: string | CanvasGradient) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function sprite(c: Brush, img: HTMLImageElement, x: number, y: number, size: number) {
  const scale = size / Math.max(img.naturalWidth, img.naturalHeight);
  const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
  c.drawImage(img, x - w / 2, y - h / 2, w, h);
}

function badge(c: Brush, x: number, y: number, value: string, color: string, size = 12) {
  c.font = `900 ${size}px "Pretendard Variable", sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const w = Math.max(size + 7, c.measureText(value).width + 12);
  c.beginPath();
  c.roundRect(x - w / 2, y - size / 2 - 4, w, size + 8, 12);
  c.fillStyle = navy;
  c.fill();
  c.fillStyle = color;
  c.fillText(value, x, y + 1);
}

function rail(c: Brush, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, 4);
  c.fill();
}

// Cache the high-resolution pitch and its painted lines, not the animated objects.
export function background(bank: boolean) {
  const plate = document.createElement("canvas");
  plate.width = WIDTH * 2;
  plate.height = HEIGHT * 2;
  const c = plate.getContext("2d")!;
  c.scale(2, 2);
  const floor = c.createRadialGradient(mid, 265, 12, mid, 270, 355);
  floor.addColorStop(0, bank ? "#159d7e" : "#384eac");
  floor.addColorStop(1, bank ? "#04515b" : "#17143f");
  c.fillStyle = floor;
  c.fillRect(0, 0, WIDTH, HEIGHT);
  c.fillStyle = "#ffffff0a";
  for (let i = 0; i < HEIGHT; i += 94) c.fillRect(0, i, WIDTH, 47);
  c.fillStyle = "#ffffff18";
  for (let y = 0; y < HEIGHT; y += 6) {
    for (let x = y % 12; x < WIDTH; x += 8) c.fillRect(x, y, 1.4, 1.4);
  }
  c.strokeStyle = bank ? "#d1fff564" : "#a7a4fe48";
  c.lineWidth = 2;
  c.strokeRect(28, GOAL, WIDTH - 56, HEIGHT - GOAL - 29);
  const center = (GOAL + HEIGHT - 29) / 2;
  c.beginPath();
  c.moveTo(28, center);
  c.lineTo(WIDTH - 28, center);
  c.stroke();
  c.beginPath();
  c.arc(mid, center, 72, 0, Math.PI * 2);
  c.stroke();
  disk(c, mid, center, 4, "#ffffff70");
  for (const dir of [-1, 1]) {
    const y = dir === 1 ? GOAL : HEIGHT - 29;
    c.strokeRect(105, y, 230, dir * 84);
    c.strokeRect(158, y, 124, dir * 34);
    c.beginPath();
    c.arc(mid, y + dir * 57, 45, dir * .65, dir * (Math.PI - .65), dir < 0);
    c.stroke();
  }
  for (const x of [0, WIDTH - RAIL]) {
    rail(c, x, 0, RAIL, HEIGHT, navy);
    for (let y = 0; y < HEIGHT; y += 56) {
      rail(c, x + 2, y, RAIL - 4, 52, bank ? "#216d9a" : "#70449d");
      rail(c, x + 3, y + 2, RAIL - 6, 44, bank ? "#5bdbd2" : "#c7a2ff");
      rail(c, x + 4, y + 4, 3, 39, "#ffffffb0");
    }
  }
  rail(c, 0, HEIGHT - RAIL, WIDTH, RAIL, navy);
  for (let x = 0; x < WIDTH; x += 24) {
    rail(c, x + 1, HEIGHT - 11, 20, 7, x % 48 === 0 ? "#759ed5" : "#374d81");
  }
  if (bank) {
    c.fillStyle = "#0d2141";
    c.fillRect(0, 0, WIDTH, GOAL);
    c.strokeStyle = "#acd1e876";
    c.lineWidth = 1;
    for (let x = mid - MOUTH; x < mid + MOUTH; x += 10) {
      c.strokeRect(x, 12, 10, GOAL - 12);
    }
    for (let y = 12; y < GOAL; y += 9) c.strokeRect(mid - MOUTH, y, MOUTH * 2, 9);
    for (const x of [mid - MOUTH - 6, mid + MOUTH]) rail(c, x, 9, 6, 44, "#fcf5e1");
    rail(c, mid - MOUTH - 6, 8, MOUTH * 2 + 12, 6, "#fff");
    for (const x of [0, mid + MOUTH + 6]) {
      rail(c, x, GOAL - 10, mid - MOUTH - 6, 10, "#75e0d1");
      for (let i = 0; i < 6; i++) {
        rail(c, x + 8 + 21 * i, 18, 14, 11, "#3e5480");
        rail(c, x + 9 + 21 * i, 18, 12, 6, "#fff2c1");
      }
    }
  }
  return plate;
}

export function paintBank(c: Brush, sim: BankShot, sprites: Sprites, angle: number) {
  const pulse = Math.sin(sim.time * 4);
  if (sim.open) {
    rail(c, mid - MOUTH, 15, MOUTH * 2, 32, "#47ff9e85");
    badge(c, mid, 30, "▲  ▲  ▲", "#63ffad");
  } else {
    rail(c, mid - MOUTH, GOAL - 8, MOUTH * 2, 8, "#ff576a");
    badge(c, mid, 29, `${sim.lit.size} / ${sim.field.players.length}`, "#ffdf7d", 15);
  }
  for (const { x, y } of sim.field.pegs) {
    disk(c, x, y + 4, PEG + 2, "#052d4baa");
    disk(c, x, y, PEG + 1, "#70193b");
    disk(c, x, y - 2, PEG, "#ff4d58");
    disk(c, x, y - 4, PEG - 4, "#fff1da");
    disk(c, x, y - 4, PEG - 8, "#d6274f");
    disk(c, x, y - 5, PEG - 11, "#ff6159");
    disk(c, x - 4, y - 11, 4, "#ffb1a5");
  }
  for (const { x, y, num } of sim.field.players) {
    const on = sim.lit.has(num);
    const color = on ? "#92ffb5" : "#ffde66";
    disk(c, x, y, TARGET + 7 + 3 * pulse, on ? "#52ff8960" : "#ffda5a48");
    disk(c, x, y, TARGET + 2, color);
    disk(c, x, y, TARGET - 2, on ? "#009970" : "#165485");
    sprite(c, sprites.get(num)!, x, y - 5 - pulse * 1.6, 74);
    badge(c, x + 23, y + 24, on ? "✓" : `#${num}`, color, 14);
  }
  if (sim.field.speed) {
    disk(c, sim.keeper, 89, 25, "#e43d5d");
    sprite(c, sprites.get(1)!, sim.keeper, 85, 66);
  }
  const b = sim.ball;
  if (!sim.flight && !sim.result) {
    const dots = sim.preview(angle);
    dots.forEach((p, i) => {
      c.globalAlpha = 1 - i / 45;
      disk(c, p.x, p.y, i === 0 ? 0 : 3.8, "#fff9e6");
    });
    c.globalAlpha = 1;
    disk(c, mid, SPOT, 24 + pulse * 3, "#fff8cc59");
    disk(c, mid, SPOT, 19, "#fff8ed");
    c.save();
    c.translate(mid, SPOT);
    c.rotate(angle);
    c.beginPath();
    c.moveTo(0, -55);
    c.lineTo(-11, -35);
    c.lineTo(11, -35);
    c.fillStyle = "#ffe173";
    c.fill();
    c.restore();
  } else {
    for (let i = 8; i > 0; i--) disk(c, b.x - i * b.vx * .015, b.y - i * b.vy * .015, BALL - i, "#ffe99165");
  }
  disk(c, b.x, b.y + 4, BALL + 1, "#06224070");
  c.save();
  c.translate(b.x, b.y);
  c.rotate(sim.flight ? sim.time * 11 : 0);
  c.drawImage(sprites.get(0)!, 0, 0, 256, 256, -BALL - 1, -BALL - 1, 2 * BALL + 2, 2 * BALL + 2);
  c.restore();
}

function token(c: Brush, sprites: Sprites, x: number, y: number, tier: number) {
  const { num, radius: r, color } = tiers[tier];
  disk(c, x, y + 2, r + 1, "#0b0d39bd");
  disk(c, x, y, r - 1, color);
  disk(c, x, y - 1.5, r - 4, "#ffffff55");
  sprite(c, sprites.get(num)!, x, y - 3, 1.52 * r);
  c.beginPath();
  c.arc(x, y, r - 4, 3.6, 4.9);
  c.lineWidth = 2.5;
  c.strokeStyle = "#fff9";
  c.stroke();
  badge(c, x + r * .37, y + r * .66, `${num}`, color, r < 40 ? 11 : 15);
}

export function paintDrop(c: Brush, sim: SquadDrop, sprites: Sprites, aim: number) {
  c.fillStyle = "#14143488";
  c.fillRect(RAIL, 0, WIDTH - RAIL * 2, line);
  const danger = Math.min(1, sim.danger / 1.6);
  if (danger) {
    c.fillStyle = `rgba(255,55,94,${danger * .57})`;
    c.fillRect(RAIL, 0, (WIDTH - RAIL * 2) * danger, line);
  }
  for (let i = RAIL; i < WIDTH - RAIL; i += 19) rail(c, i, line, 12, 3, "#ff758a");
  const x = clampX(aim, sim.current);
  const { radius: r, color } = tiers[sim.current];
  if (!sim.result) {
    let stop = HEIGHT - RAIL - r;
    for (const p of sim.pieces) {
      const sum = tiers[p.tier].radius + r;
      if (Math.abs(p.x - x) < sum) stop = Math.min(stop, p.y - Math.sqrt(sum * sum - (p.x - x) ** 2));
    }
    c.globalAlpha = sim.cooldown ? .35 : 1;
    c.fillStyle = color + "18";
    c.fillRect(x - r, spawn, r * 2, Math.max(0, stop - spawn));
    for (let y = spawn; y < stop; y += 14) disk(c, x, y, 2.5, color);
    if (stop > spawn) disk(c, x, stop, r, color + "50");
    token(c, sprites, x, spawn, sim.current);
    c.globalAlpha = 1;
  }
  for (const p of sim.pieces) token(c, sprites, p.x, p.y, p.tier);
}

export function pop(c: Brush, effect: Effect, age: number) {
  c.globalAlpha = 1 - age;
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * i / 6;
    const distance = (effect.type === "bank" ? 12 : 30) + age * (35 + (i % 3) * 18);
    disk(c, effect.x + Math.cos(a) * distance, effect.y + Math.sin(a) * distance, 4 - age * 2,
      ["#ffde74", "#fff", "#68ffe4", "#fc749a"][i % 4]);
  }
  if (effect.points) badge(c, effect.x, effect.y - age * 65, `+${effect.points}`, "#ffdc56", 19);
  c.globalAlpha = 1;
}
