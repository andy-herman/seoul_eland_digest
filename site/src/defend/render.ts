// Defend Mokdong: 60fps Canvas pitch renderer with striped Mokdong turf, rival mascot walk sheets,
// 2026 squad 띠부씰 stickers, curved ball shots, chain lightning passes, and Leoul's Roar wave.

import { MASCOT_METRICS, type OpponentSlug } from "../h2h/data";
import { FIELD_H, FIELD_W, UNITS, unitStatsAt, type DefendSim, type UnitId } from "./sim";

export interface DefendImages {
  stickers: Map<number, HTMLImageElement>;
  mascots: Map<OpponentSlug, HTMLImageElement>;
  ball: HTMLImageElement | null;
  leoul: HTMLImageElement | null;
  keeper: HTMLImageElement | null;
}

export interface RenderSelection {
  buildUnit: UnitId | null;
  selectedUnitId: number | null;
  hoverPad: number;
}

export function renderDefend(
  ctx: CanvasRenderingContext2D,
  sim: DefendSim,
  imgs: DefendImages,
  sel: RenderSelection,
): void {
  ctx.save();
  ctx.clearRect(0, 0, FIELD_W, FIELD_H);

  // 1. Striped stadium pitch
  const stripeCount = 12;
  const stripeW = FIELD_W / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#138464" : "#10765d";
    ctx.fillRect(i * stripeW, 0, stripeW + 1, FIELD_H);
  }
  const lights = ctx.createRadialGradient(FIELD_W / 2, FIELD_H / 2, 70, FIELD_W / 2, FIELD_H / 2, 560);
  lights.addColorStop(0, "#adffc415");
  lights.addColorStop(1, "#031b416b");
  ctx.fillStyle = lights;
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);

  // Stadium pitch markings
  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 18, FIELD_W - 44, FIELD_H - 36);
  ctx.beginPath();
  ctx.moveTo(FIELD_W / 2, 18);
  ctx.lineTo(FIELD_W / 2, FIELD_H - 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(FIELD_W / 2, FIELD_H / 2, 74, 0, Math.PI * 2);
  ctx.stroke();
  // Penalty box near defended right goal
  ctx.strokeRect(FIELD_W - 165, FIELD_H / 2 - 125, 143, 250);
  ctx.strokeRect(FIELD_W - 88, FIELD_H / 2 - 64, 66, 128);

  // 2. Rival dribble lane (carved path with subtle navy border + animated chevrons)
  const pts = sim.map.path;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = "rgba(9, 12, 32, 0.45)";
  ctx.lineWidth = 54;
  ctx.stroke();

  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = "#86c6a5";
  ctx.lineWidth = 44;
  ctx.stroke();

  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 14]);
  ctx.lineDashOffset = -sim.time * 42;
  ctx.stroke();
  ctx.setLineDash([]);

  // Away entry arrow on left
  const entry = pts[0];
  ctx.fillStyle = "#eb003b";
  ctx.beginPath();
  ctx.arc(entry.x, entry.y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "900 15px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("▶", entry.x + 1, entry.y + 1);

  // 3. Seoul E-Land defended goal on right + Min Sung-jun (#1) keeper
  const goal = pts[pts.length - 1];
  const gx = goal.x + 12;
  const gy = goal.y;
  ctx.save();
  // Net mesh
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(gx - 6, gy - 58, 38, 116, 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 1;
  for (let y = gy - 46; y <= gy + 46; y += 14) {
    ctx.beginPath();
    ctx.moveTo(gx - 4, y);
    ctx.lineTo(gx + 30, y);
    ctx.stroke();
  }
  for (let x = gx + 4; x <= gx + 26; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, gy - 56);
    ctx.lineTo(x, gy + 56);
    ctx.stroke();
  }
  // Min Sung-jun guarding the goal line
  const keeperImg = imgs.keeper;
  if (keeperImg && keeperImg.complete && keeperImg.naturalWidth > 0) {
    const bob = Math.sin(sim.time * 4.2) * 2.5;
    const kh = 81;
    const kw = (keeperImg.naturalWidth / keeperImg.naturalHeight) * kh;
    ctx.drawImage(keeperImg, gx - kw * 0.55, gy - kh * 0.55 + bob, kw, kh);
  }
  ctx.restore();

  // 4. Tactical build pads
  sim.map.pads.forEach((pad, idx) => {
    const occupied = sim.unitOnPad(idx);
    const isHover = sel.hoverPad === idx;
    const canBuildHere = !occupied && sel.buildUnit !== null && sim.gold >= UNITS[sel.buildUnit].cost;
    const isSelectedPad = occupied && occupied.id === sel.selectedUnitId;

    // Range preview if hovering empty pad with a build unit, OR if unit is selected
    if (isHover && !occupied && sel.buildUnit) {
      const spec = UNITS[sel.buildUnit];
      ctx.save();
      ctx.fillStyle = canBuildHere ? "rgba(255, 227, 138, 0.16)" : "rgba(235, 0, 59, 0.14)";
      ctx.strokeStyle = canBuildHere ? "rgba(255, 227, 138, 0.7)" : "rgba(235, 0, 59, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pad.x, pad.y, spec.range, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (isSelectedPad && occupied) {
      const st = unitStatsAt(occupied);
      ctx.save();
      ctx.fillStyle = "rgba(255, 227, 138, 0.14)";
      ctx.strokeStyle = "#ffe38a";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(occupied.x, occupied.y, st.range, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Pad disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, 24, 0, Math.PI * 2);
    if (occupied) {
      ctx.fillStyle = isSelectedPad ? "rgba(255, 227, 138, 0.42)" : "rgba(11, 23, 82, 0.72)";
      ctx.strokeStyle = isSelectedPad ? "#ffe38a" : UNITS[occupied.unitId].accent;
      ctx.lineWidth = isSelectedPad ? 3.5 : 2.5;
    } else {
      const pulse = 0.55 + Math.sin(sim.time * 4 + idx) * 0.2;
      ctx.fillStyle = canBuildHere
        ? `rgba(255, 227, 138, ${isHover ? 0.55 : 0.25 * pulse})`
        : "rgba(11, 23, 82, 0.36)";
      ctx.strokeStyle = canBuildHere ? "#ffe38a" : "rgba(255, 255, 255, 0.38)";
      ctx.lineWidth = isHover ? 3 : 2;
    }
    ctx.fill();
    ctx.stroke();

    if (!occupied) {
      ctx.fillStyle = canBuildHere ? "#ffe38a" : "rgba(255, 255, 255, 0.55)";
      ctx.font = "900 18px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+", pad.x, pad.y + 1);
    }
    ctx.restore();
  });

  // 5. Placed Seoul E-Land squad defenders
  for (const u of sim.units) {
    const spec = UNITS[u.unitId];
    const sticker = imgs.stickers.get(spec.num);
    const kickPop = u.attackFlash > 0 ? 1 + u.attackFlash * 0.42 : 1;
    ctx.save();
    ctx.translate(u.x, u.y);

    // Shadow
    ctx.fillStyle = "rgba(9, 12, 32, 0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 18, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    // A printed shirt, crest and number must not face backwards when aiming left.
    ctx.rotate(u.facing * (u.attackFlash > 0 ? .105 : .035));
    ctx.scale(kickPop, kickPop);
    if (sticker && sticker.complete && sticker.naturalWidth > 0) {
      const h = 72;
      const w = (sticker.naturalWidth / sticker.naturalHeight) * h;
      ctx.drawImage(sticker, -w / 2, -h * 0.72, w, h);
    } else {
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(0, -10, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Level star badge + squad number pill
    ctx.fillStyle = "#0b1752";
    ctx.strokeStyle = "#ffe38a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-27, 14, 54, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe38a";
    ctx.font = "900 12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`#${spec.num} ${"★".repeat(u.level)}`, 0, 24, 48);
    ctx.restore();
  }

  // 6. Rival K League 2 mascots (sorted by y for depth)
  const sortedEnemies = [...sim.enemies].sort((a, b) => a.y - b.y);
  const cell = MASCOT_METRICS.cell;
  const foot = MASCOT_METRICS.foot;

  for (const e of sortedEnemies) {
    const isBoss = e.trait === "boss";
    const sheet = imgs.mascots.get(e.slug);
    const targetH = isBoss ? 86 : e.trait === "armored" ? 58 : 50;

    ctx.save();
    ctx.translate(e.x, e.y);

    // Ground shadow
    ctx.fillStyle = "rgba(9, 12, 32, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 4, isBoss ? 28 : 17, isBoss ? 10 : 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Slow / Stun status aura
    if (e.slowLeft > 0) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 4, isBoss ? 31 : 20, isBoss ? 12 : 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (e.stunLeft > 0) {
      ctx.fillStyle = "#ffe38a";
      ctx.font = "900 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✦", Math.cos(sim.time * 12) * 14, -targetH - 4);
    }

    // Sprite frame (walk0=0, walk1=1; mascots face left natively so flip when moving right)
    const frameIdx = e.stunLeft > 0 ? 2 : Math.floor(e.animTime * 6) % 2;
    ctx.save();
    if (e.facing > 0) ctx.scale(-1, 1);
    if (e.hitFlash > 0) ctx.globalAlpha = 0.65;
    if (sheet && sheet.complete && sheet.naturalWidth > 0) {
      const box = MASCOT_METRICS.clubs[e.slug]?.boxes[2] ?? [70, 70, 240, 300];
      const scale = targetH / Math.max(1, box[3]);
      ctx.drawImage(sheet, frameIdx * cell, 0, cell, cell, -(cell / 2) * scale, -foot * scale + 6, cell * scale, cell * scale);
    } else {
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(0, -targetH / 2, targetH / 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Boss crown + HP bar
    const barW = isBoss ? 64 : 36;
    const barH = isBoss ? 7 : 5;
    const barY = -targetH - (isBoss ? 14 : 8);
    if (isBoss) {
      ctx.fillStyle = "#ffe38a";
      ctx.font = "900 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("👑", 0, barY - 6);
    }
    ctx.fillStyle = "rgba(9, 12, 32, 0.85)";
    ctx.fillRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2);
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = isBoss ? "#eb003b" : ratio > 0.5 ? "#4ade80" : ratio > 0.25 ? "#fbbf24" : "#f87171";
    ctx.fillRect(-barW / 2, barY, barW * ratio, barH);
    ctx.restore();
  }

  // 7. Projectiles (soccer balls & golden curlers from 4x4 ball.webp sheet)
  for (const p of sim.projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.kind === "sniper" ? 9 : p.kind === "splash" ? 10 : 7, 0, Math.PI * 2);
    ctx.fill();
    if (imgs.ball && imgs.ball.complete && imgs.ball.naturalWidth > 0) {
      const fw = imgs.ball.naturalWidth / 4;
      const fh = imgs.ball.naturalHeight / 4;
      const frame = Math.floor(sim.time * 18 + p.id) % 16;
      const sx = (frame % 4) * fw;
      const sy = Math.floor(frame / 4) * fh;
      const sz = p.kind === "splash" ? 20 : 16;
      ctx.drawImage(imgs.ball, sx, sy, fw, fh, -sz / 2, -sz / 2, sz, sz);
    }
    ctx.restore();
  }

  // 8. Visual FX (shockwave rings, chain lightning passes, Leoul's Roar wave, floating +gold)
  for (const fx of sim.fx) {
    const prog = 1 - fx.life / fx.maxLife;
    ctx.save();
    if (fx.kind === "ring" && fx.radius) {
      ctx.globalAlpha = Math.max(0, 1 - prog);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 4 * (1 - prog * 0.6);
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius * (0.25 + 0.75 * prog), 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === "chain" && fx.x2 !== undefined && fx.y2 !== undefined) {
      ctx.globalAlpha = Math.max(0, 1 - prog);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo((fx.x + fx.x2) / 2, (fx.y + fx.y2) / 2 - 12);
      ctx.lineTo(fx.x2, fx.y2);
      ctx.stroke();
    } else if (fx.kind === "roar" && fx.radius) {
      ctx.globalAlpha = Math.max(0, (1 - prog) * 0.75);
      ctx.strokeStyle = "#ffe38a";
      ctx.lineWidth = 10 * (1 - prog);
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius * prog, 0, Math.PI * 2);
      ctx.stroke();
      if (imgs.leoul && imgs.leoul.complete && imgs.leoul.naturalWidth > 0) {
        const lh = 130;
        const lw = (imgs.leoul.naturalWidth / imgs.leoul.naturalHeight) * lh;
        ctx.drawImage(imgs.leoul, fx.x - lw / 2, fx.y - lh / 2, lw, lh);
      }
    } else if (fx.kind === "text" && fx.text) {
      ctx.globalAlpha = Math.max(0, 1 - prog);
      ctx.font = "900 13px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#090c20";
      ctx.lineWidth = 3;
      ctx.strokeText(fx.text, fx.x, fx.y - prog * 24);
      ctx.fillStyle = fx.color;
      ctx.fillText(fx.text, fx.x, fx.y - prog * 24);
    }
    ctx.restore();
  }

  // Top boss health banner when a boss is active
  const boss = sim.enemies.find((e) => e.trait === "boss");
  if (boss) {
    const bw = 320;
    const bx = FIELD_W / 2 - bw / 2;
    const by = 12;
    ctx.save();
    ctx.fillStyle = "rgba(9, 12, 32, 0.86)";
    ctx.strokeStyle = "#ffe38a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - 12, by, bw + 24, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe38a";
    ctx.font = "900 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`👑 ${boss.name}`, bx, by + 13);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${Math.max(0, boss.hp)} / ${boss.maxHp}`, bx + bw, by + 13);
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(bx, by + 19, bw, 8);
    ctx.fillStyle = "#eb003b";
    ctx.fillRect(bx, by + 19, bw * Math.max(0, boss.hp / boss.maxHp), 8);
    ctx.restore();
  }

  ctx.restore();
}
