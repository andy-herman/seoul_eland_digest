// Leoul Keepy-Uppy: deterministic 60fps physics juggling simulation with spin, Mokdong wind gusts,
// golden star pickups, flying K League 2 rival mascot hazards, and Daily Challenge seeding.
// Zero DOM imports so the headless verification suite runs directly in Node.

import { OPPONENT_SLUGS, rng, seedFromString, type OpponentSlug } from "../h2h/data";

export const STAGE_W = 560;
export const STAGE_H = 720;
export const GROUND_Y = 636;
export const BALL_R = 30;
export const TAP_REACH = 96;

const GRAVITY = 1280;
const WALL_PAD = 14;
const MAX_VX = 520;

export type KeepyMode = "endless" | "daily";
export type KeepyHero = "leoul" | "lenyang";
export type MedalRank = "none" | "bronze" | "silver" | "gold" | "legend";

export interface Pickup {
  id: number;
  x: number;
  y: number;
  kind: "star" | "treat";
  r: number;
  life: number;
  bob: number;
}

export interface Hazard {
  id: number;
  slug: OpponentSlug;
  x: number;
  y: number;
  vx: number;
  r: number;
  hitCooldown: number;
  knocked: boolean;
  vy: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface FloatPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface KeepyEvent {
  type: "kick" | "perfect" | "clutch" | "star" | "wall" | "hazard-bump" | "hazard-ko" | "drop" | "fever";
  points?: number;
}

export interface KeepySave {
  bestJuggles: number;
  bestScore: number;
  dailyBest: Record<string, { juggles: number; score: number }>;
}

export function createDefaultKeepySave(): KeepySave {
  return { bestJuggles: 0, bestScore: 0, dailyBest: {} };
}

export function sanitizeKeepySave(raw: Partial<KeepySave> | null | undefined): KeepySave {
  if (!raw || typeof raw !== "object") return createDefaultKeepySave();
  return {
    bestJuggles: Math.max(0, Number(raw.bestJuggles) || 0),
    bestScore: Math.max(0, Number(raw.bestScore) || 0),
    dailyBest: raw.dailyBest && typeof raw.dailyBest === "object" ? { ...raw.dailyBest } : {},
  };
}

export function medalFor(juggles: number): MedalRank {
  if (juggles >= 80) return "legend";
  if (juggles >= 50) return "gold";
  if (juggles >= 30) return "silver";
  if (juggles >= 15) return "bronze";
  return "none";
}

export function localKeepyDateYmd(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export class KeepySim {
  readonly mode: KeepyMode;
  readonly hero: KeepyHero;
  readonly dateKey: string;
  private readonly rand: () => number;

  status: "ready" | "playing" | "over" = "ready";
  time = 0;

  // Ball state
  bx = STAGE_W / 2;
  by = 360;
  vx = 0;
  vy = 0;
  angle = 0;
  spin = 0;
  kickCooldown = 0;

  // Hero state (follows beneath the ball on the grass)
  hx = STAGE_W / 2;
  heroFacing = 1;
  heroKickTimer = 0;
  heroJumpY = 0;

  // Score & streak
  juggles = 0;
  score = 0;
  combo = 0;
  bestCombo = 0;
  stars = 0;
  fever = 0; // 0..100; at 100 enters fever mode for 6s
  feverLeft = 0;

  // Mokdong wind (px/s^2 horizontal accel)
  wind = 0;
  targetWind = 0;
  windTimer = 4;

  // World entities
  pickups: Pickup[] = [];
  hazards: Hazard[] = [];
  particles: Particle[] = [];
  popups: FloatPopup[] = [];
  private nextPickupAt = 3.2;
  private nextHazardAt = 6.5;
  private nextId = 1;

  constructor(opts: { mode: KeepyMode; hero: KeepyHero; dateKey: string; seed?: number }) {
    this.mode = opts.mode;
    this.hero = opts.hero;
    this.dateKey = opts.dateKey;
    const baseSeed = opts.mode === "daily" ? seedFromString(`keepy-daily:${opts.dateKey}`) : opts.seed ?? Date.now();
    this.rand = rng(baseSeed);
  }

  get multiplier(): number {
    if (this.feverLeft > 0) return 5;
    if (this.combo >= 12) return 4;
    if (this.combo >= 7) return 3;
    if (this.combo >= 3) return 2;
    return 1;
  }

  private burstParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + this.rand() * 0.4;
      const spd = 90 + this.rand() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        color,
        size: 3 + this.rand() * 4,
        life: 0.45 + this.rand() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  private addPopup(x: number, y: number, text: string, color: string): void {
    this.popups.push({ x, y, text, color, life: 0.75, maxLife: 0.75 });
  }

  /** Player taps/clicks at stage coordinates (tx, ty). Returns events if the ball was struck. */
  tap(tx: number, ty: number): KeepyEvent[] {
    if (this.status === "over") return [];
    if (this.kickCooldown > 0) return [];

    const dx = this.bx - tx;
    const dy = this.by - ty;
    const dist = Math.hypot(dx, dy);

    // First tap on ready screen always kicks off cleanly even if slightly loose
    const reach = this.status === "ready" ? TAP_REACH * 1.5 : TAP_REACH;
    if (dist > reach) return [];

    if (this.status === "ready") {
      this.status = "playing";
    }

    const events: KeepyEvent[] = [];
    this.kickCooldown = 0.085;
    this.juggles++;

    // Sweet-spot check: tapping nicely underneath the ball near center
    const absOffsetX = Math.abs(dx);
    const isPerfect = absOffsetX <= 22 && dy <= 18;
    const isClutch = this.by >= GROUND_Y - 76 && this.vy > 80;

    if (isPerfect) {
      this.combo++;
    } else if (absOffsetX > 48) {
      this.combo = Math.max(0, this.combo - 1);
    } else {
      this.combo++;
    }
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;

    // Horizontal impulse pushes away from tap point; vertical bounce scales with slight variety
    const horizPush = Math.max(-MAX_VX, Math.min(MAX_VX, dx * 5.2 + (this.rand() - 0.5) * 28));
    this.vx = this.vx * 0.28 + horizPush;
    this.vy = -(640 + Math.min(85, this.juggles * 1.2) + (isClutch ? 55 : 0));
    this.spin = Math.max(-14, Math.min(14, this.vx / 38));

    // Hero visual kick animation
    this.hx = Math.max(56, Math.min(STAGE_W - 56, this.bx));
    this.heroFacing = this.vx >= 0 ? 1 : -1;
    this.heroKickTimer = 0.24;
    this.heroJumpY = Math.max(0, Math.min(58, GROUND_Y - this.by - 40));

    let pts = 10 * this.multiplier;
    if (isPerfect) pts += 8 * this.multiplier;
    if (isClutch) pts += 25;
    this.score += pts;

    // Build Fever meter
    if (this.feverLeft <= 0) {
      this.fever = Math.min(100, this.fever + (isPerfect ? 14 : 8));
      if (this.fever >= 100) {
        this.fever = 0;
        this.feverLeft = 6.5;
        events.push({ type: "fever" });
        this.addPopup(STAGE_W / 2, 160, "FEVER x5!", "#ffe38a");
        this.burstParticles(this.bx, this.by, "#ffe38a", 18);
      }
    }

    events.push({ type: isClutch ? "clutch" : isPerfect ? "perfect" : "kick", points: pts });
    this.burstParticles(this.bx, this.by + BALL_R * 0.6, isPerfect || this.feverLeft > 0 ? "#ffe38a" : "#ffffff", isPerfect ? 10 : 6);
    if (isClutch) {
      this.addPopup(this.bx, this.by - 38, `CLUTCH +${pts}`, "#4ade80");
    } else if (isPerfect && this.combo >= 3) {
      this.addPopup(this.bx, this.by - 36, `PERFECT x${this.multiplier}!`, "#ffe38a");
    } else {
      this.addPopup(this.bx, this.by - 30, `+${pts}`, "#f7f8ff");
    }
    return events;
  }

  /** Keyboard kick helper: biasLeft (-1 left, 0 center, +1 right) taps directly under the ball with optional steer. */
  keyKick(bias = 0): KeepyEvent[] {
    const offset = -bias * 24;
    return this.tap(this.bx + offset, this.by + 22);
  }

  step(dtRaw: number): KeepyEvent[] {
    const dt = Math.min(0.05, Math.max(0, dtRaw));
    this.time += dt;
    const events: KeepyEvent[] = [];

    if (this.kickCooldown > 0) this.kickCooldown = Math.max(0, this.kickCooldown - dt);
    if (this.heroKickTimer > 0) this.heroKickTimer = Math.max(0, this.heroKickTimer - dt);
    if (this.heroJumpY > 0) this.heroJumpY = Math.max(0, this.heroJumpY - 220 * dt);

    // Decay particles & popups even after game over
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y -= 36 * dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }

    if (this.status !== "playing") {
      // Gentle idle hover before first tap
      if (this.status === "ready") {
        this.by = 360 + Math.sin(this.time * 3.4) * 14;
      }
      return events;
    }

    if (this.feverLeft > 0) {
      this.feverLeft = Math.max(0, this.feverLeft - dt);
    }

    // Wind progression starting at 6 juggles
    this.windTimer -= dt;
    if (this.windTimer <= 0) {
      this.windTimer = 3.8 + this.rand() * 2.5;
      if (this.juggles >= 6) {
        const strength = Math.min(230, 70 + this.juggles * 3.2);
        this.targetWind = (this.rand() * 2 - 1) * strength;
      } else {
        this.targetWind = 0;
      }
    }
    this.wind += (this.targetWind - this.wind) * Math.min(1, dt * 1.8);

    // Ball physics integration
    this.vx += this.wind * dt;
    this.vx *= Math.pow(0.992, dt * 60);
    this.vy += GRAVITY * dt;
    this.bx += this.vx * dt;
    this.by += this.vy * dt;
    this.angle += this.spin * dt;

    // Wall bounces
    if (this.bx - BALL_R < WALL_PAD) {
      this.bx = WALL_PAD + BALL_R;
      this.vx = Math.abs(this.vx) * 0.82 + 45;
      this.spin = -this.spin * 0.7;
      this.score += 5;
      events.push({ type: "wall" });
    } else if (this.bx + BALL_R > STAGE_W - WALL_PAD) {
      this.bx = STAGE_W - WALL_PAD - BALL_R;
      this.vx = -Math.abs(this.vx) * 0.82 - 45;
      this.spin = -this.spin * 0.7;
      this.score += 5;
      events.push({ type: "wall" });
    }

    // Soft ceiling bounce so big kicks never leave canvas
    if (this.by - BALL_R < 52) {
      this.by = 52 + BALL_R;
      this.vy = Math.abs(this.vy) * 0.45;
    }

    // Hero smoothly tracks ball x on the turf
    const targetHx = Math.max(58, Math.min(STAGE_W - 58, this.bx));
    this.hx += (targetHx - this.hx) * Math.min(1, dt * 10);

    // Spawn golden stars / treats
    this.nextPickupAt -= dt;
    if (this.nextPickupAt <= 0 && this.pickups.length < 2) {
      this.nextPickupAt = 3.4 + this.rand() * 2.2;
      this.pickups.push({
        id: this.nextId++,
        x: 90 + this.rand() * (STAGE_W - 180),
        y: 150 + this.rand() * 250,
        kind: this.rand() < 0.7 ? "star" : "treat",
        r: 24,
        life: 8.5,
        bob: this.rand() * Math.PI * 2,
      });
    }

    // Pickup collection
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= dt;
      pk.bob += dt * 4;
      if (pk.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }
      if (Math.hypot(this.bx - pk.x, this.by - pk.y) <= BALL_R + pk.r) {
        const bonus = (pk.kind === "star" ? 40 : 60) * this.multiplier;
        this.score += bonus;
        this.stars++;
        if (this.feverLeft <= 0) this.fever = Math.min(100, this.fever + 22);
        this.burstParticles(pk.x, pk.y, "#ffe38a", 12);
        this.addPopup(pk.x, pk.y - 16, `★ +${bonus}`, "#ffe38a");
        events.push({ type: "star", points: bonus });
        this.pickups.splice(i, 1);
      }
    }

    // Spawn flying rival mascots starting at 10 juggles
    this.nextHazardAt -= dt;
    if (this.juggles >= 10 && this.nextHazardAt <= 0 && this.hazards.length < 2) {
      this.nextHazardAt = Math.max(3.2, 6.4 - this.juggles * 0.05) + this.rand() * 2;
      const fromLeft = this.rand() < 0.5;
      const slug = OPPONENT_SLUGS[Math.floor(this.rand() * OPPONENT_SLUGS.length)];
      const spd = 125 + Math.min(115, this.juggles * 2.2);
      this.hazards.push({
        id: this.nextId++,
        slug,
        x: fromLeft ? -45 : STAGE_W + 45,
        y: 165 + this.rand() * 240,
        vx: fromLeft ? spd : -spd,
        vy: 0,
        r: 30,
        hitCooldown: 0,
        knocked: false,
      });
    }

    // Update hazards & check ball collisions
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const hz = this.hazards[i];
      if (hz.hitCooldown > 0) hz.hitCooldown = Math.max(0, hz.hitCooldown - dt);
      hz.x += hz.vx * dt;
      hz.y += hz.vy * dt;
      if (hz.knocked) hz.vy += 800 * dt;

      if (hz.x < -100 || hz.x > STAGE_W + 100 || hz.y > STAGE_H + 100) {
        this.hazards.splice(i, 1);
        continue;
      }

      if (!hz.knocked && hz.hitCooldown <= 0 && Math.hypot(this.bx - hz.x, this.by - hz.y) <= BALL_R + hz.r) {
        if (this.feverLeft > 0) {
          // Fever knocks rival mascot out of the air for bonus points!
          hz.knocked = true;
          hz.vy = -340;
          hz.vx = -hz.vx * 1.4;
          const pts = 75;
          this.score += pts;
          this.burstParticles(hz.x, hz.y, "#eb003b", 14);
          this.addPopup(hz.x, hz.y - 24, `KNOCKOUT +${pts}`, "#ffe38a");
          events.push({ type: "hazard-ko", points: pts });
        } else {
          // Deflect the ball upward slightly & sideways so skilled players can recover!
          hz.hitCooldown = 0.45;
          this.vx = (hz.vx > 0 ? 1 : -1) * (190 + this.rand() * 80);
          this.vy = Math.min(this.vy, -240);
          this.combo = 0;
          this.burstParticles(hz.x, hz.y, "#eb003b", 8);
          this.addPopup(hz.x, hz.y - 20, "DEFLECTED!", "#f87171");
          events.push({ type: "hazard-bump" });
        }
      }
    }

    // Ground drop = game over
    if (this.by + BALL_R >= GROUND_Y) {
      this.by = GROUND_Y - BALL_R;
      this.status = "over";
      this.burstParticles(this.bx, GROUND_Y, "#4ade80", 12);
      events.push({ type: "drop" });
    }

    return events;
  }
}
