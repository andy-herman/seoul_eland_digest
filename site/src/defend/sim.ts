// Defend Mokdong: pure deterministic tower defense simulation engine.
// Zero DOM imports so the headless verification suite runs directly in Node.

import { OPPONENT_SLUGS, OPPONENTS, type OpponentSlug } from "../h2h/data";
import { cardFor } from "../h2h/ratings";

export const FIELD_W = 960;
export const FIELD_H = 540;
export const START_LIVES = 10;
export const START_GOLD = 185;
export const ROAR_MAX = 100;
export const EARLY_WAVE_BONUS = 18;

export type MapId = "mokdong" | "gauntlet" | "endless";
export type UnitId = "baek" | "osmar" | "gabriel" | "carius" | "euller" | "kimhyun";

export interface Point {
  x: number;
  y: number;
}

export interface UnitSpec {
  id: UnitId;
  num: number;
  name: string;
  ko: string;
  pos: string;
  cost: number;
  upgradeCosts: readonly [number, number]; // Lv1->2, Lv2->3
  range: number;
  damage: number;
  cooldown: number; // seconds
  kind: "slow" | "aoe" | "rapid" | "chain" | "splash" | "sniper";
  accent: string;
  slowFactor?: number;
  slowDuration?: number;
  stunDuration?: number;
  splashRadius?: number;
  chainCount?: number;
  bossMult?: number;
  ovr: number;
}

function buildUnitSpecs(): Record<UnitId, UnitSpec> {
  const cBaek = cardFor(6);
  const cOsmar = cardFor(5);
  const cGab = cardFor(90);
  const cCar = cardFor(10);
  const cEul = cardFor(7);
  const cKim = cardFor(16);

  return {
    baek: {
      id: "baek",
      num: 6,
      name: "Baek Ji-woong",
      ko: "백지웅",
      pos: cBaek.pos,
      ovr: cBaek.ovr,
      cost: 60,
      upgradeCosts: [55, 85],
      range: 142,
      damage: 14 + Math.round((cBaek.def - 60) * 0.4),
      cooldown: 0.78,
      kind: "slow",
      accent: "#38bdf8",
      slowFactor: 0.56,
      slowDuration: 2.3,
    },
    osmar: {
      id: "osmar",
      num: 5,
      name: "Osmar",
      ko: "오스마르",
      pos: cOsmar.pos,
      ovr: cOsmar.ovr,
      cost: 75,
      upgradeCosts: [65, 100],
      range: 112,
      damage: 28 + Math.round((cOsmar.phy - 70) * 0.45),
      cooldown: 1.25,
      kind: "aoe",
      accent: "#a855f7",
      stunDuration: 0.35,
    },
    gabriel: {
      id: "gabriel",
      num: 90,
      name: "Gabriel",
      ko: "가브리엘",
      pos: cGab.pos,
      ovr: cGab.ovr,
      cost: 80,
      upgradeCosts: [65, 105],
      range: 158,
      damage: 19 + Math.round((cGab.pac - 65) * 0.3),
      cooldown: 0.46,
      kind: "rapid",
      accent: "#4ade80",
    },
    carius: {
      id: "carius",
      num: 10,
      name: "Alan Cariús",
      ko: "알란 카리우스",
      pos: cCar.pos,
      ovr: cCar.ovr,
      cost: 95,
      upgradeCosts: [80, 120],
      range: 168,
      damage: 24 + Math.round((cCar.pas - 60) * 0.35),
      cooldown: 0.85,
      kind: "chain",
      accent: "#facc15",
      chainCount: 3,
    },
    euller: {
      id: "euller",
      num: 7,
      name: "Euller",
      ko: "에울레르",
      pos: cEul.pos,
      ovr: cEul.ovr,
      cost: 110,
      upgradeCosts: [90, 135],
      range: 192,
      damage: 36 + Math.round((cEul.sho - 70) * 0.6),
      cooldown: 1.15,
      kind: "splash",
      accent: "#f59e0b",
      splashRadius: 72,
    },
    kimhyun: {
      id: "kimhyun",
      num: 16,
      name: "Kim Hyun",
      ko: "김현",
      pos: cKim.pos,
      ovr: cKim.ovr,
      cost: 120,
      upgradeCosts: [95, 145],
      range: 225,
      damage: 58 + Math.round((cKim.sho - 70) * 0.8),
      cooldown: 1.38,
      kind: "sniper",
      accent: "#eb003b",
      bossMult: 1.4,
    },
  };
}

export const UNITS: Record<UnitId, UnitSpec> = buildUnitSpecs();
export const UNIT_ORDER: readonly UnitId[] = ["baek", "osmar", "gabriel", "carius", "euller", "kimhyun"] as const;

export interface MapConfig {
  id: MapId;
  totalWaves: number; // 0 = endless
  path: readonly Point[];
  pads: readonly Point[];
}

export const MAPS: Record<MapId, MapConfig> = {
  mokdong: {
    id: "mokdong",
    totalWaves: 10,
    path: [
      { x: 24, y: 125 },
      { x: 235, y: 125 },
      { x: 235, y: 415 },
      { x: 515, y: 415 },
      { x: 515, y: 135 },
      { x: 755, y: 135 },
      { x: 755, y: 270 },
      { x: 892, y: 270 },
    ],
    pads: [
      { x: 145, y: 215 },
      { x: 325, y: 125 },
      { x: 325, y: 265 },
      { x: 145, y: 360 },
      { x: 380, y: 330 },
      { x: 425, y: 210 },
      { x: 610, y: 345 },
      { x: 615, y: 220 },
      { x: 645, y: 78 },
      { x: 830, y: 185 },
      { x: 710, y: 375 },
    ],
  },
  gauntlet: {
    id: "gauntlet",
    totalWaves: 12,
    path: [
      { x: 24, y: 270 },
      { x: 165, y: 270 },
      { x: 165, y: 100 },
      { x: 380, y: 100 },
      { x: 380, y: 430 },
      { x: 585, y: 430 },
      { x: 585, y: 110 },
      { x: 775, y: 110 },
      { x: 775, y: 270 },
      { x: 892, y: 270 },
    ],
    pads: [
      { x: 95, y: 175 },
      { x: 265, y: 185 },
      { x: 270, y: 325 },
      { x: 480, y: 180 },
      { x: 480, y: 345 },
      { x: 295, y: 445 },
      { x: 680, y: 200 },
      { x: 680, y: 350 },
      { x: 480, y: 72 },
      { x: 840, y: 180 },
      { x: 825, y: 360 },
      { x: 100, y: 375 },
    ],
  },
  endless: {
    id: "endless",
    totalWaves: 0,
    path: [
      { x: 24, y: 125 },
      { x: 235, y: 125 },
      { x: 235, y: 415 },
      { x: 515, y: 415 },
      { x: 515, y: 135 },
      { x: 755, y: 135 },
      { x: 755, y: 270 },
      { x: 892, y: 270 },
    ],
    pads: [
      { x: 145, y: 215 },
      { x: 325, y: 125 },
      { x: 325, y: 265 },
      { x: 145, y: 360 },
      { x: 380, y: 330 },
      { x: 425, y: 210 },
      { x: 610, y: 345 },
      { x: 615, y: 220 },
      { x: 645, y: 78 },
      { x: 830, y: 185 },
      { x: 710, y: 375 },
    ],
  },
};

export interface PlacedUnit {
  id: number;
  padIndex: number;
  unitId: UnitId;
  x: number;
  y: number;
  level: 1 | 2 | 3;
  cooldownLeft: number;
  attackFlash: number;
  facing: number; // 1 right, -1 left
  kills: number;
  totalDamage: number;
  invested: number;
}

export type EnemyTrait = "normal" | "swift" | "armored" | "boss";

export interface Enemy {
  id: number;
  slug: OpponentSlug;
  name: string;
  color: string;
  trait: EnemyTrait;
  maxHp: number;
  hp: number;
  speed: number;
  bounty: number;
  livesCost: number;
  dist: number; // distance along polyline
  x: number;
  y: number;
  facing: number;
  slowLeft: number;
  slowMult: number;
  stunLeft: number;
  hitFlash: number;
  animTime: number;
}

export interface Projectile {
  id: number;
  unitId: UnitId;
  x: number;
  y: number;
  targetId: number;
  tx: number;
  ty: number;
  speed: number;
  damage: number;
  kind: UnitSpec["kind"];
  color: string;
  splashRadius: number;
  slowFactor: number;
  slowDuration: number;
  bossMult: number;
  chainCount: number;
  level: number;
}

export interface FxEvent {
  id: number;
  kind: "ring" | "chain" | "roar" | "text";
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  radius?: number;
  color: string;
  text?: string;
  life: number;
  maxLife: number;
}

export interface SpawnTicket {
  at: number;
  slug: OpponentSlug;
  trait: EnemyTrait;
  hp: number;
  speed: number;
  bounty: number;
}

export interface SimEvent {
  type: "shoot" | "aoe" | "chain" | "ko" | "leak" | "boss" | "wave-clear" | "roar" | "win" | "lose";
  unitId?: UnitId;
  slug?: OpponentSlug;
}

export interface UnitComputedStats {
  damage: number;
  range: number;
  cooldown: number;
  upgradeCost: number | null;
  sellValue: number;
}

export function unitStatsAt(unit: PlacedUnit): UnitComputedStats {
  const spec = UNITS[unit.unitId];
  const lvlMult = unit.level === 1 ? 1 : unit.level === 2 ? 1.48 : 2.12;
  const rangeMult = unit.level === 1 ? 1 : unit.level === 2 ? 1.12 : 1.24;
  const cdMult = unit.level === 1 ? 1 : unit.level === 2 ? 0.9 : 0.8;
  const upgradeCost = unit.level === 1 ? spec.upgradeCosts[0] : unit.level === 2 ? spec.upgradeCosts[1] : null;
  return {
    damage: Math.round(spec.damage * lvlMult),
    range: Math.round(spec.range * rangeMult),
    cooldown: Number((spec.cooldown * cdMult).toFixed(2)),
    upgradeCost,
    sellValue: Math.round(unit.invested * 0.75),
  };
}

interface PolySegment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  len: number;
  acc: number;
}

function buildSegments(pts: readonly Point[]): { segments: PolySegment[]; totalLen: number } {
  const segments: PolySegment[] = [];
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i].x;
    const ay = pts[i].y;
    const bx = pts[i + 1].x;
    const by = pts[i + 1].y;
    const len = Math.hypot(bx - ax, by - ay);
    segments.push({ ax, ay, bx, by, len, acc });
    acc += len;
  }
  return { segments, totalLen: acc };
}

const WAVE_THEMES: readonly { slug: OpponentSlug; trait: EnemyTrait; bossSlug?: OpponentSlug }[] = [
  { slug: "paju-frontier", trait: "normal" },
  { slug: "yongin-fc", trait: "normal" },
  { slug: "ansan-greeners", trait: "swift" },
  { slug: "gimhae-fc", trait: "armored" },
  { slug: "daegu-fc", trait: "swift", bossSlug: "daegu-fc" },
  { slug: "cheonan-city", trait: "normal" },
  { slug: "hwaseong-fc", trait: "swift" },
  { slug: "busan-ipark", trait: "armored", bossSlug: "busan-ipark" },
  { slug: "jeonnam-dragons", trait: "armored" },
  { slug: "suwon-samsung-bluewings", trait: "normal", bossSlug: "suwon-samsung-bluewings" },
  { slug: "seongnam-fc", trait: "swift" },
  { slug: "suwon-samsung-bluewings", trait: "armored", bossSlug: "jeonnam-dragons" },
];

export function buildWaveQueue(wave: number, mapId: MapId): SpawnTicket[] {
  const themeIdx = (wave - 1) % WAVE_THEMES.length;
  const theme = WAVE_THEMES[themeIdx];
  const altSlug = OPPONENT_SLUGS[(wave * 3 + 2) % OPPONENT_SLUGS.length];
  const endlessBoost = wave > 10 ? 1 + (wave - 10) * 0.16 : 1;
  const mapMult = mapId === "gauntlet" ? 1.07 : 1;
  const baseHp = Math.round((62 + wave * 24 + wave * wave * 3.1) * endlessBoost * mapMult);
  const count = Math.min(22, 6 + Math.floor(wave * 1.15));
  const gap = Math.max(0.42, 1.08 - wave * 0.045);

  const tickets: SpawnTicket[] = [];
  for (let i = 0; i < count; i++) {
    const useAlt = i % 3 === 2;
    const slug = useAlt ? altSlug : theme.slug;
    const trait: EnemyTrait = useAlt && wave >= 4 ? (wave % 2 === 0 ? "swift" : "armored") : theme.trait;
    const hpMult = trait === "armored" ? 1.45 : trait === "swift" ? 0.78 : 1;
    const speedBase = trait === "swift" ? 96 : trait === "armored" ? 56 : 74;
    const speed = Math.min(132, speedBase + wave * 1.5);
    const bounty = Math.round(13 + wave * 1.4 + (trait === "armored" ? 4 : 0));
    tickets.push({
      at: i * gap,
      slug,
      trait,
      hp: Math.round(baseHp * hpMult),
      speed,
      bounty,
    });
  }

  const isBossWave = Boolean(theme.bossSlug) || (wave > 10 && wave % 5 === 0);
  if (isBossWave) {
    const bossSlug = theme.bossSlug ?? OPPONENT_SLUGS[(wave * 5) % OPPONENT_SLUGS.length];
    tickets.push({
      at: count * gap + 0.9,
      slug: bossSlug,
      trait: "boss",
      hp: Math.round(baseHp * 5.2),
      speed: Math.min(72, 48 + wave * 0.9),
      bounty: 60 + wave * 6,
    });
  }
  return tickets;
}

export class DefendSim {
  readonly map: MapConfig;
  readonly segments: PolySegment[];
  readonly pathLen: number;

  gold = START_GOLD;
  lives = START_LIVES;
  score = 0;
  wave = 0;
  waveActive = false;
  waveTimer = 0;
  betweenWavesTimer = 2.5;
  roarCharge = 35;
  roarFlash = 0;
  time = 0;
  kills = 0;
  bossKills = 0;
  status: "playing" | "won" | "lost" = "playing";

  units: PlacedUnit[] = [];
  enemies: Enemy[] = [];
  projectiles: Projectile[] = [];
  fx: FxEvent[] = [];
  queue: SpawnTicket[] = [];
  private nextId = 1;

  constructor(mapId: MapId = "mokdong") {
    this.map = MAPS[mapId];
    const built = buildSegments(this.map.path);
    this.segments = built.segments;
    this.pathLen = built.totalLen;
  }

  samplePath(dist: number): { x: number; y: number; facing: number } {
    const d = Math.max(0, Math.min(this.pathLen, dist));
    for (const seg of this.segments) {
      if (d <= seg.acc + seg.len || seg === this.segments[this.segments.length - 1]) {
        const t = seg.len > 0 ? Math.max(0, Math.min(1, (d - seg.acc) / seg.len)) : 0;
        const dx = seg.bx - seg.ax;
        return {
          x: seg.ax + dx * t,
          y: seg.ay + (seg.by - seg.ay) * t,
          facing: dx >= -0.01 ? 1 : -1,
        };
      }
    }
    const last = this.map.path[this.map.path.length - 1];
    return { x: last.x, y: last.y, facing: 1 };
  }

  unitOnPad(padIndex: number): PlacedUnit | undefined {
    return this.units.find((u) => u.padIndex === padIndex);
  }

  placeUnit(padIndex: number, unitId: UnitId): PlacedUnit | null {
    if (this.status !== "playing") return null;
    if (padIndex < 0 || padIndex >= this.map.pads.length) return null;
    if (this.unitOnPad(padIndex)) return null;
    const spec = UNITS[unitId];
    if (this.gold < spec.cost) return null;
    this.gold -= spec.cost;
    const pad = this.map.pads[padIndex];
    const unit: PlacedUnit = {
      id: this.nextId++,
      padIndex,
      unitId,
      x: pad.x,
      y: pad.y,
      level: 1,
      cooldownLeft: 0,
      attackFlash: 0,
      facing: 1,
      kills: 0,
      totalDamage: 0,
      invested: spec.cost,
    };
    this.units.push(unit);
    this.fx.push({ id: this.nextId++, kind: "ring", x: pad.x, y: pad.y, radius: 34, color: spec.accent, life: 0.35, maxLife: 0.35 });
    return unit;
  }

  upgradeUnit(unitEntityId: number): boolean {
    if (this.status !== "playing") return false;
    const u = this.units.find((x) => x.id === unitEntityId);
    if (!u || u.level >= 3) return false;
    const st = unitStatsAt(u);
    if (st.upgradeCost === null || this.gold < st.upgradeCost) return false;
    this.gold -= st.upgradeCost;
    u.invested += st.upgradeCost;
    u.level = (u.level + 1) as 2 | 3;
    this.fx.push({ id: this.nextId++, kind: "ring", x: u.x, y: u.y, radius: 48, color: "#ffe38a", life: 0.45, maxLife: 0.45 });
    return true;
  }

  sellUnit(unitEntityId: number): number {
    if (this.status !== "playing") return 0;
    const idx = this.units.findIndex((x) => x.id === unitEntityId);
    if (idx < 0) return 0;
    const u = this.units[idx];
    const refund = unitStatsAt(u).sellValue;
    this.gold += refund;
    this.units.splice(idx, 1);
    this.fx.push({ id: this.nextId++, kind: "text", x: u.x, y: u.y - 18, color: "#ffe38a", text: `+${refund}⚡`, life: 0.8, maxLife: 0.8 });
    return refund;
  }

  startNextWave(early = false): SimEvent[] {
    if (this.status !== "playing" || this.waveActive) return [];
    if (this.map.totalWaves > 0 && this.wave >= this.map.totalWaves) return [];
    const events: SimEvent[] = [];
    if (early && this.wave > 0) {
      this.gold += EARLY_WAVE_BONUS;
      this.score += 30;
    }
    this.wave++;
    this.waveActive = true;
    this.waveTimer = 0;
    this.queue = buildWaveQueue(this.wave, this.map.id);
    if (this.queue.some((q) => q.trait === "boss")) {
      events.push({ type: "boss", slug: this.queue[this.queue.length - 1].slug });
    }
    return events;
  }

  triggerRoar(): SimEvent[] {
    if (this.status !== "playing" || this.roarCharge < ROAR_MAX) return [];
    this.roarCharge = 0;
    this.roarFlash = 0.85;
    const events: SimEvent[] = [{ type: "roar" }];
    const dmg = 55 + this.wave * 18;
    this.fx.push({ id: this.nextId++, kind: "roar", x: FIELD_W / 2, y: FIELD_H / 2, radius: 520, color: "#ffe38a", life: 0.75, maxLife: 0.75 });
    for (const enemy of [...this.enemies]) {
      enemy.slowLeft = Math.max(enemy.slowLeft, 3.0);
      enemy.slowMult = Math.min(enemy.slowMult, 0.45);
      this.damageEnemy(enemy, dmg, null, events);
    }
    return events;
  }

  private damageEnemy(enemy: Enemy, rawDamage: number, attacker: PlacedUnit | null, events: SimEvent[]): void {
    if (enemy.hp <= 0) return;
    const armorFactor = enemy.trait === "armored" ? 0.86 : 1;
    const dmg = Math.max(1, Math.round(rawDamage * armorFactor));
    enemy.hp -= dmg;
    enemy.hitFlash = 0.14;
    if (attacker) attacker.totalDamage += dmg;

    if (enemy.hp <= 0) {
      this.gold += enemy.bounty;
      this.score += enemy.trait === "boss" ? 350 : 25 + this.wave * 4;
      this.kills++;
      if (enemy.trait === "boss") this.bossKills++;
      this.roarCharge = Math.min(ROAR_MAX, this.roarCharge + (enemy.trait === "boss" ? 30 : 6));
      if (attacker) attacker.kills++;
      this.fx.push({ id: this.nextId++, kind: "text", x: enemy.x, y: enemy.y - 26, color: "#ffe38a", text: `+${enemy.bounty}⚡`, life: 0.7, maxLife: 0.7 });
      events.push({ type: "ko", slug: enemy.slug });
      const idx = this.enemies.indexOf(enemy);
      if (idx >= 0) this.enemies.splice(idx, 1);
    }
  }

  step(dtRaw: number): SimEvent[] {
    if (this.status !== "playing") return [];
    const dt = Math.min(0.05, Math.max(0, dtRaw));
    this.time += dt;
    if (this.roarFlash > 0) this.roarFlash = Math.max(0, this.roarFlash - dt);
    const events: SimEvent[] = [];

    // Auto-start countdown between waves
    if (!this.waveActive) {
      this.betweenWavesTimer -= dt;
      if (this.betweenWavesTimer <= 0) {
        events.push(...this.startNextWave(false));
      }
    }

    // Spawn scheduled wave tickets
    if (this.waveActive) {
      this.waveTimer += dt;
      while (this.queue.length > 0 && this.queue[0].at <= this.waveTimer) {
        const ticket = this.queue.shift()!;
        const pos = this.samplePath(0);
        const opp = OPPONENTS[ticket.slug];
        this.enemies.push({
          id: this.nextId++,
          slug: ticket.slug,
          name: opp.name,
          color: opp.color,
          trait: ticket.trait,
          maxHp: ticket.hp,
          hp: ticket.hp,
          speed: ticket.speed,
          bounty: ticket.bounty,
          livesCost: ticket.trait === "boss" ? 3 : 1,
          dist: 0,
          x: pos.x,
          y: pos.y,
          facing: pos.facing,
          slowLeft: 0,
          slowMult: 1,
          stunLeft: 0,
          hitFlash: 0,
          animTime: 0,
        });
      }
    }

    // Advance enemies along pitch path
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.slowLeft > 0) {
        e.slowLeft = Math.max(0, e.slowLeft - dt);
        if (e.slowLeft === 0) e.slowMult = 1;
      }
      if (e.stunLeft > 0) {
        e.stunLeft = Math.max(0, e.stunLeft - dt);
        continue;
      }
      const effSpeed = e.speed * e.slowMult;
      e.dist += effSpeed * dt;
      e.animTime += dt * (effSpeed / 65);
      const p = this.samplePath(e.dist);
      e.x = p.x;
      e.y = p.y;
      e.facing = p.facing;

      if (e.dist >= this.pathLen) {
        this.lives = Math.max(0, this.lives - e.livesCost);
        this.enemies.splice(i, 1);
        events.push({ type: "leak", slug: e.slug });
        if (this.lives <= 0) {
          this.status = "lost";
          events.push({ type: "lose" });
          return events;
        }
      }
    }

    // Units acquire targets & fire
    for (const u of this.units) {
      if (u.attackFlash > 0) u.attackFlash = Math.max(0, u.attackFlash - dt);
      if (u.cooldownLeft > 0) u.cooldownLeft = Math.max(0, u.cooldownLeft - dt);
      if (u.cooldownLeft > 0) continue;

      const spec = UNITS[u.unitId];
      const st = unitStatsAt(u);

      // Find in-range enemies sorted furthest along path (for sniper: prefer boss/highest HP)
      const inRange = this.enemies.filter((e) => Math.hypot(e.x - u.x, e.y - u.y) <= st.range);
      if (inRange.length === 0) continue;

      if (spec.kind === "aoe") {
        // Osmar shockwave hits every enemy in range
        u.cooldownLeft = st.cooldown;
        u.attackFlash = 0.25;
        this.fx.push({ id: this.nextId++, kind: "ring", x: u.x, y: u.y, radius: st.range, color: spec.accent, life: 0.3, maxLife: 0.3 });
        events.push({ type: "aoe", unitId: u.unitId });
        for (const e of [...inRange]) {
          if (spec.stunDuration) {
            const stunTime = e.trait === "boss" ? spec.stunDuration * 0.4 : spec.stunDuration;
            e.stunLeft = Math.max(e.stunLeft, stunTime);
          }
          this.damageEnemy(e, st.damage, u, events);
        }
        continue;
      }

      let target: Enemy;
      if (spec.kind === "sniper") {
        target = [...inRange].sort((a, b) => (b.trait === "boss" ? 1 : 0) - (a.trait === "boss" ? 1 : 0) || b.hp - a.hp)[0];
      } else {
        target = [...inRange].sort((a, b) => b.dist - a.dist)[0];
      }
      u.facing = target.x >= u.x ? 1 : -1;
      u.cooldownLeft = st.cooldown;
      u.attackFlash = 0.2;

      if (spec.kind === "chain") {
        // Alan Cariús chain-bounce pass
        const bounces = (spec.chainCount ?? 3) + (u.level === 3 ? 1 : 0);
        const hitIds = new Set<number>();
        let prevX = u.x;
        let prevY = u.y;
        let cur: Enemy | undefined = target;
        let dmg = st.damage;
        events.push({ type: "chain", unitId: u.unitId });
        for (let b = 0; b < bounces && cur; b++) {
          hitIds.add(cur.id);
          this.fx.push({ id: this.nextId++, kind: "chain", x: prevX, y: prevY, x2: cur.x, y2: cur.y, color: spec.accent, life: 0.22, maxLife: 0.22 });
          prevX = cur.x;
          prevY = cur.y;
          this.damageEnemy(cur, dmg, u, events);
          dmg = Math.round(dmg * 0.82);
          // Find nearest unhit enemy within 125px
          cur = this.enemies
            .filter((e) => !hitIds.has(e.id) && Math.hypot(e.x - prevX, e.y - prevY) <= 130)
            .sort((a, b) => Math.hypot(a.x - prevX, a.y - prevY) - Math.hypot(b.x - prevX, b.y - prevY))[0];
        }
        continue;
      }

      // Launch projectile
      events.push({ type: "shoot", unitId: u.unitId });
      this.projectiles.push({
        id: this.nextId++,
        unitId: u.unitId,
        x: u.x,
        y: u.y - 10,
        targetId: target.id,
        tx: target.x,
        ty: target.y,
        speed: spec.kind === "sniper" ? 680 : spec.kind === "rapid" ? 560 : 470,
        damage: st.damage,
        kind: spec.kind,
        color: spec.accent,
        splashRadius: (spec.splashRadius ?? 0) * (u.level === 3 ? 1.15 : 1),
        slowFactor: spec.slowFactor ?? 1,
        slowDuration: (spec.slowDuration ?? 0) + (u.level >= 2 ? 0.5 : 0),
        bossMult: spec.bossMult ?? 1,
        chainCount: spec.chainCount ?? 0,
        level: u.level,
      });
    }

    // Move projectiles & resolve impacts
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const liveTarget = this.enemies.find((e) => e.id === p.targetId);
      if (liveTarget) {
        p.tx = liveTarget.x;
        p.ty = liveTarget.y - 14;
      }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      const stepDist = p.speed * dt;
      if (dist <= stepDist + 8) {
        const owner = this.units.find((u) => u.unitId === p.unitId) ?? null;
        if (p.splashRadius > 0) {
          this.fx.push({ id: this.nextId++, kind: "ring", x: p.tx, y: p.ty, radius: p.splashRadius, color: p.color, life: 0.28, maxLife: 0.28 });
          for (const e of [...this.enemies]) {
            if (Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splashRadius) {
              this.damageEnemy(e, p.damage, owner, events);
            }
          }
        } else if (liveTarget) {
          if (p.slowDuration > 0 && p.slowFactor < 1) {
            liveTarget.slowLeft = Math.max(liveTarget.slowLeft, p.slowDuration);
            liveTarget.slowMult = Math.min(liveTarget.slowMult, p.slowFactor);
          }
          const finalDmg = liveTarget.trait === "boss" ? Math.round(p.damage * p.bossMult) : p.damage;
          this.damageEnemy(liveTarget, finalDmg, owner, events);
        }
        this.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * stepDist;
        p.y += (dy / dist) * stepDist;
      }
    }

    // Decay FX
    for (let i = this.fx.length - 1; i >= 0; i--) {
      this.fx[i].life -= dt;
      if (this.fx[i].life <= 0) this.fx.splice(i, 1);
    }

    // Check wave completion
    if (this.waveActive && this.queue.length === 0 && this.enemies.length === 0) {
      this.waveActive = false;
      const waveBonus = 28 + this.wave * 6;
      this.gold += waveBonus;
      this.score += 100 + this.wave * 25;
      this.roarCharge = Math.min(ROAR_MAX, this.roarCharge + 18);
      events.push({ type: "wave-clear" });

      if (this.map.totalWaves > 0 && this.wave >= this.map.totalWaves) {
        this.status = "won";
        this.score += this.lives * 120;
        events.push({ type: "win" });
      } else {
        this.betweenWavesTimer = 3.2;
      }
    }

    return events;
  }
}
