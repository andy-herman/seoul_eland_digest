// Leoul Keepy-Uppy: crisp 60fps Mokdong Stadium canvas renderer with sky floodlights, animated wind
// ribbons, swooping rival mascots, floating stars/treats, spinning soccer ball, and Leoul/Lenyang hero.

import type { OpponentSlug } from "../h2h/data";
import { BALL_R, GROUND_Y, STAGE_H, STAGE_W, type KeepySim } from "./sim";

export interface KeepyImages {
  backdrop: HTMLImageElement | null;
  ball: HTMLImageElement | null;
  star: HTMLImageElement | null;
  treat: HTMLImageElement | null;
  leoulReady: HTMLImageElement | null;
  leoulKick: HTMLImageElement | null;
  leoulCelebrate: HTMLImageElement | null;
  lenyangReady: HTMLImageElement | null;
  lenyangJump: HTMLImageElement | null;
  rivals: Map<OpponentSlug, HTMLImageElement>;
}

export function renderKeepy(
  ctx: CanvasRenderingContext2D,
  sim: KeepySim,
  imgs: KeepyImages,
  readyHint: string,
): void {
  ctx.save();
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);

  // 1. Stadium sky gradient (warms to electric gold aura in Fever mode!)
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  if (sim.feverLeft > 0) {
    sky.addColorStop(0, "#142473");
    sky.addColorStop(0.55, "#2b4eb8");
    sky.addColorStop(1, "#e5b869");
  } else {
    sky.addColorStop(0, "#09133f");
    sky.addColorStop(0.52, "#19439e");
    sky.addColorStop(1, "#6ec0f5");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, GROUND_Y);

  // Soft stadium backdrop silhouette if loaded
  if (imgs.backdrop && imgs.backdrop.complete && imgs.backdrop.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = sim.feverLeft > 0 ? .48 : .76;
    const scale = Math.max(STAGE_W / imgs.backdrop.naturalWidth, GROUND_Y / imgs.backdrop.naturalHeight);
    const dw = imgs.backdrop.naturalWidth * scale;
    const dh = imgs.backdrop.naturalHeight * scale;
    ctx.drawImage(imgs.backdrop, (STAGE_W - dw) * .9, GROUND_Y - dh, dw, dh);
    ctx.restore();
  }

  // Stadium floodlight towers & beams
  for (const fx of [72, STAGE_W - 72]) {
    const beam = ctx.createRadialGradient(fx, 44, 6, fx, 140, 200);
    beam.addColorStop(0, "rgba(255, 245, 205, 0.5)");
    beam.addColorStop(1, "rgba(255, 245, 205, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, STAGE_W, 340);
    ctx.fillStyle = "#fff7d6";
    ctx.beginPath();
    ctx.arc(fx, 40, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stadium advertising boards along the grass edge
  ctx.fillStyle = "#0b1752";
  ctx.fillRect(0, GROUND_Y - 34, STAGE_W, 34);
  ctx.fillStyle = "#b38259";
  ctx.fillRect(0, GROUND_Y - 34, STAGE_W, 4);
  ctx.fillStyle = "rgba(255, 227, 138, 0.78)";
  ctx.font = "900 11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SEOUL E-LAND FC  ·  MOKDONG STADIUM  ·  서울 이랜드 FC", STAGE_W / 2, GROUND_Y - 16);

  // 2. Mokdong Pitch Grass
  const grass = ctx.createLinearGradient(0, GROUND_Y, 0, STAGE_H);
  grass.addColorStop(0, "#3a9c50");
  grass.addColorStop(1, "#236c35");
  ctx.fillStyle = grass;
  ctx.fillRect(0, GROUND_Y, STAGE_W, STAGE_H - GROUND_Y);

  // Subtle mowed grass stripes + white touchline
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.fillRect(i * (STAGE_W / 8), GROUND_Y, STAGE_W / 8, STAGE_H - GROUND_Y);
    }
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fillRect(0, GROUND_Y, STAGE_W, 4);

  // 3. Wind ribbons when Mokdong wind is blowing
  if (Math.abs(sim.wind) > 12) {
    const dir = sim.wind > 0 ? 1 : -1;
    const mag = Math.min(1, Math.abs(sim.wind) / 200);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 + mag * 0.25})`;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const y = 120 + i * 74;
      const travel = ((sim.time * (160 + mag * 220) + i * 117) % (STAGE_W + 140)) - 70;
      const x0 = dir > 0 ? travel : STAGE_W - travel;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.quadraticCurveTo(x0 + dir * 24, y - 6, x0 + dir * 52, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Big faint background juggle counter (classic keepy-uppy style!)
  if (sim.status === "playing") {
    ctx.save();
    ctx.fillStyle = sim.feverLeft > 0 ? "rgba(255, 227, 138, 0.24)" : "rgba(255, 255, 255, 0.14)";
    ctx.font = "900 132px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(sim.juggles), STAGE_W / 2, 235);
    ctx.restore();
  }

  // 5. Floating Pickups (Stars & Treats)
  for (const pk of sim.pickups) {
    const by = pk.y + Math.sin(pk.bob) * 6;
    ctx.save();
    ctx.translate(pk.x, by);
    // Warm glow
    ctx.fillStyle = "rgba(255, 227, 138, 0.28)";
    ctx.beginPath();
    ctx.arc(0, 0, pk.r + 7, 0, Math.PI * 2);
    ctx.fill();
    const img = pk.kind === "star" ? imgs.star : imgs.treat;
    if (img && img.complete && img.naturalWidth > 0) {
      const sz = pk.r * 2.1;
      ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
    } else {
      ctx.fillStyle = "#ffe38a";
      ctx.beginPath();
      ctx.arc(0, 0, pk.r * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 6. Flying Rival Mascot Hazards
  for (const hz of sim.hazards) {
    const img = imgs.rivals.get(hz.slug);
    ctx.save();
    ctx.translate(hz.x, hz.y);
    if (hz.knocked) {
      ctx.rotate(sim.time * 12);
    } else if (hz.vx > 0) {
      ctx.scale(-1, 1);
    }
    if (img && img.complete && img.naturalWidth > 0) {
      const h = 68;
      const w = (img.naturalWidth / img.naturalHeight) * h;
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      ctx.fillStyle = "#eb003b";
      ctx.beginPath();
      ctx.arc(0, 0, hz.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. Hero on the Mokdong grass (Leoul or Lenyang tracking beneath the ball)
  ctx.save();
  const heroGroundY = GROUND_Y + 26 - sim.heroJumpY;
  // Shadow on turf
  ctx.fillStyle = "rgba(9, 12, 32, 0.34)";
  ctx.beginPath();
  ctx.ellipse(sim.hx, GROUND_Y + 26, 36, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  let heroImg: HTMLImageElement | null;
  if (sim.hero === "lenyang") {
    heroImg = sim.heroKickTimer > 0 ? imgs.lenyangJump : imgs.lenyangReady;
  } else {
    heroImg = sim.feverLeft > 0 ? imgs.leoulCelebrate : sim.heroKickTimer > 0 ? imgs.leoulKick : imgs.leoulReady;
  }
  ctx.translate(sim.hx, heroGroundY);
  if (sim.heroFacing < 0) ctx.scale(-1, 1);
  if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
    const hh = sim.hero === "lenyang" ? 129 : 146;
    const hw = (heroImg.naturalWidth / heroImg.naturalHeight) * hh;
    ctx.drawImage(heroImg, -hw / 2, -hh + 10, hw, hh);
  }
  ctx.restore();

  // 8. Ball shadow on turf (shrinks with height so depth is instantly readable!)
  const heightRatio = Math.max(0, Math.min(1, (GROUND_Y - sim.by) / 520));
  ctx.fillStyle = `rgba(9, 12, 32, ${0.42 * (1 - heightRatio * 0.65)})`;
  ctx.beginPath();
  ctx.ellipse(sim.bx, GROUND_Y + 6, BALL_R * (1 - heightRatio * 0.55), 8 * (1 - heightRatio * 0.5), 0, 0, Math.PI * 2);
  ctx.fill();

  // 9. Soccer Ball (with Fever gold halo & 4x4 sprite-sheet spin)
  ctx.save();
  ctx.translate(sim.bx, sim.by);
  ctx.fillStyle = "#0b153f88";
  ctx.beginPath();
  ctx.arc(0, 2, BALL_R + 3, 0, Math.PI * 2);
  ctx.fill();
  if (sim.feverLeft > 0) {
    ctx.fillStyle = "rgba(255, 227, 138, 0.38)";
    ctx.beginPath();
    ctx.arc(0, 0, BALL_R + 12 + Math.sin(sim.time * 18) * 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (sim.status === "ready") {
    ctx.strokeStyle = "rgba(255, 227, 138, 0.85)";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, BALL_R + 14 + Math.sin(sim.time * 5) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.rotate(sim.angle * 0.35);
  if (imgs.ball && imgs.ball.complete && imgs.ball.naturalWidth > 0) {
    const fw = imgs.ball.naturalWidth / 4;
    const fh = imgs.ball.naturalHeight / 4;
    const frame = ((Math.floor(Math.abs(sim.angle) * 3.5) % 16) + 16) % 16;
    const sx = (frame % 4) * fw;
    const sy = Math.floor(frame / 4) * fh;
    ctx.drawImage(imgs.ball, sx, sy, fw, fh, -BALL_R, -BALL_R, BALL_R * 2, BALL_R * 2);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#0b1752";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, BALL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 10. Particles & floating popups
  for (const p of sim.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const pop of sim.popups) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
    ctx.font = "900 18px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#090c20";
    ctx.lineWidth = 4;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }

  // 11. Ready prompt pill
  if (sim.status === "ready") {
    ctx.save();
    const py = 468;
    ctx.fillStyle = "rgba(11, 23, 82, 0.88)";
    ctx.strokeStyle = "#ffe38a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(48, py - 24, STAGE_W - 96, 48, 24);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe38a";
    ctx.font = "900 16px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(readyHint, STAGE_W / 2, py);
    ctx.restore();
  }

  // 12. Fever bar across the top edge of the stage
  const barW = STAGE_W - 40;
  const pct = sim.feverLeft > 0 ? sim.feverLeft / 6.5 : sim.fever / 100;
  ctx.fillStyle = "rgba(9, 12, 32, 0.55)";
  ctx.fillRect(20, 12, barW, 8);
  ctx.fillStyle = sim.feverLeft > 0 ? "#eb003b" : "#ffe38a";
  ctx.fillRect(20, 12, barW * Math.max(0, Math.min(1, pct)), 8);

  ctx.restore();
}
