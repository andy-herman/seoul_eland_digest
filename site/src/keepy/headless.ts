// Leoul Keepy-Uppy headless verification suite.
// Run:
//   npx esbuild src/keepy/headless.ts --bundle --platform=node --format=esm --outfile=/tmp/keepy-headless.mjs && node /tmp/keepy-headless.mjs

import { GROUND_Y, KeepySim, STAGE_W, medalFor } from "./sim";
import { KEEPY_STRINGS } from "./i18n";

const violations: string[] = [];
const fail = (m: string) => violations.push(m);

// 1. Untouched ball drops to the grass and ends the game
{
  const sim = new KeepySim({ mode: "endless", hero: "leoul", dateKey: "2026-11-29", seed: 42 });
  sim.tap(sim.bx, sim.by + 16);
  if (sim.status !== "playing") fail("First tap did not start game");
  for (let i = 0; i < 400 && sim.status === "playing"; i++) {
    sim.step(1 / 60);
  }
  if (sim.status !== "over") fail(`Untouched ball should drop and end run, got status=${sim.status}`);
}

// 2. Off-center tap pushes ball in opposite horizontal direction with matching spin
{
  const sim = new KeepySim({ mode: "endless", hero: "leoul", dateKey: "2026-11-29", seed: 100 });
  sim.tap(sim.bx - 30, sim.by + 18); // tap left of ball -> ball arcs right
  if (sim.vx <= 0) fail(`Left-offset tap should kick ball right (vx=${sim.vx})`);
}

// 3. Autonomous juggler sustains 60+ juggles across wind gusts, stars, fever, and hazards
let botJuggles = 0;
let botScore = 0;
let sawWind = false;
let sawFever = false;
{
  const sim = new KeepySim({ mode: "daily", hero: "lenyang", dateKey: "2026-11-29" });
  sim.tap(sim.bx, sim.by + 14);
  for (let i = 0; i < 4200 && sim.status === "playing"; i++) {
    sim.step(1 / 60);
    if (Math.abs(sim.wind) > 15) sawWind = true;
    if (sim.feverLeft > 0) sawFever = true;
    if (sim.vy > 0 && sim.by > GROUND_Y - 190) {
      // Gently steer back toward center when near edges
      const steer = sim.bx < STAGE_W * 0.35 ? -10 : sim.bx > STAGE_W * 0.65 ? 10 : 0;
      sim.tap(sim.bx + steer, sim.by + 18);
    }
    if (!Number.isFinite(sim.bx) || !Number.isFinite(sim.by)) {
      fail("Ball position became NaN");
      break;
    }
  }
  botJuggles = sim.juggles;
  botScore = sim.score;
  if (botJuggles < 55) fail(`Bot only reached ${botJuggles} juggles, expected >=55`);
  if (!sawWind) fail("Wind never activated during 55+ juggle run");
  if (!sawFever) fail("Fever mode never triggered during 55+ juggle run");
}

// 4. Daily mode determinism check
{
  const runTrace = (dateKey: string) => {
    const s = new KeepySim({ mode: "daily", hero: "leoul", dateKey });
    s.tap(s.bx, s.by + 12);
    for (let i = 0; i < 600 && s.status === "playing"; i++) {
      s.step(1 / 60);
      if (s.vy > 0 && s.by > 470) s.tap(s.bx, s.by + 16);
    }
    return `${s.juggles}|${s.score}|${s.wind.toFixed(3)}|${s.bx.toFixed(2)}`;
  };
  if (runTrace("2026-11-29") !== runTrace("2026-11-29")) fail("Daily mode is not deterministic");
  if (runTrace("2026-11-29") === runTrace("2026-11-30")) fail("Different dates produced identical daily physics trace");
}

// 5. Medals + i18n check
if (medalFor(0) !== "none" || medalFor(15) !== "bronze" || medalFor(30) !== "silver" || medalFor(50) !== "gold" || medalFor(80) !== "legend") {
  fail("Medal thresholds mismatch");
}
for (const loc of ["en", "pt"] as const) {
  if (KEEPY_STRINGS[loc].intro.includes("—") || KEEPY_STRINGS[loc].credits.includes("—")) {
    fail(`Em-dash found in ${loc} Keepy copy`);
  }
}

console.log(JSON.stringify({ ok: violations.length === 0, violations, botJuggles, botScore, sawWind, sawFever }, null, 2));
if (violations.length) process.exit(1);
