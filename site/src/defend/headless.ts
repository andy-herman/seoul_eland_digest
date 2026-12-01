// Defend Mokdong headless verification suite.
// Run:
//   npx esbuild src/defend/headless.ts --bundle --platform=node --format=esm --outfile=/tmp/defend-headless.mjs && node /tmp/defend-headless.mjs

import { DefendSim, ROAR_MAX, UNITS, UNIT_ORDER, unitStatsAt, type MapId, type UnitId } from "./sim";
import { DEFEND_STRINGS } from "./i18n";

const violations: string[] = [];
const fail = (m: string) => violations.push(m);

// 1. Passive test: doing nothing must lose (cannot win without placing units)
{
  const sim = new DefendSim("mokdong");
  sim.startNextWave(false);
  for (let i = 0; i < 6000 && sim.status === "playing"; i++) {
    sim.step(0.05);
  }
  if (sim.status !== "lost") fail(`Passive run on mokdong ended with status=${sim.status}, expected lost`);
}

// 2. Active play test helper: builds a mixed squad of all 6 unit types, upgrades, and triggers Roar on bosses
function runSmartDefense(mapId: MapId, maxSteps: number): { status: string; wave: number; lives: number; kills: number; bossKills: number; score: number } {
  const sim = new DefendSim(mapId);
  const plan: { pad: number; unit: UnitId }[] =
    mapId === "gauntlet"
      ? [
          { pad: 1, unit: "baek" },
          { pad: 2, unit: "osmar" },
          { pad: 3, unit: "euller" },
          { pad: 4, unit: "carius" },
          { pad: 6, unit: "kimhyun" },
          { pad: 7, unit: "gabriel" },
          { pad: 9, unit: "euller" },
          { pad: 10, unit: "kimhyun" },
          { pad: 0, unit: "baek" },
          { pad: 8, unit: "carius" },
        ]
      : [
          { pad: 2, unit: "baek" },
          { pad: 4, unit: "osmar" },
          { pad: 5, unit: "euller" },
          { pad: 7, unit: "carius" },
          { pad: 9, unit: "kimhyun" },
          { pad: 6, unit: "gabriel" },
          { pad: 1, unit: "euller" },
          { pad: 10, unit: "kimhyun" },
          { pad: 0, unit: "baek" },
          { pad: 8, unit: "carius" },
        ];

  let nextBuild = 0;
  sim.startNextWave(false);

  for (let i = 0; i < maxSteps && sim.status === "playing"; i++) {
    if (nextBuild < plan.length) {
      const p = plan[nextBuild];
      if (sim.gold >= UNITS[p.unit].cost) {
        if (sim.placeUnit(p.pad, p.unit)) nextBuild++;
      }
    } else {
      // Upgrade lowest-level affordable unit (prioritizing euller, kimhyun, carius)
      const candidates = [...sim.units]
        .filter((u) => u.level < 3)
        .sort((a, b) => a.level - b.level || (unitStatsAt(a).upgradeCost ?? 999) - (unitStatsAt(b).upgradeCost ?? 999));
      for (const u of candidates) {
        const cost = unitStatsAt(u).upgradeCost;
        if (cost !== null && sim.gold >= cost) {
          sim.upgradeUnit(u.id);
          break;
        }
      }
    }

    // Trigger Leoul's Roar whenever charged and a boss or large pack is active
    if (sim.roarCharge >= ROAR_MAX && (sim.enemies.some((e) => e.trait === "boss") || sim.enemies.length >= 6)) {
      sim.triggerRoar();
    }

    sim.step(0.05);
  }

  return {
    status: sim.status,
    wave: sim.wave,
    lives: sim.lives,
    kills: sim.kills,
    bossKills: sim.bossKills,
    score: sim.score,
  };
}

const mokdongRes = runSmartDefense("mokdong", 15000);
if (mokdongRes.status !== "won") fail(`Smart defense failed mokdong (status=${mokdongRes.status}, wave=${mokdongRes.wave}, lives=${mokdongRes.lives})`);
if (mokdongRes.bossKills < 3) fail(`Expected >=3 boss kills in mokdong, got ${mokdongRes.bossKills}`);

const gauntletRes = runSmartDefense("gauntlet", 18000);
if (gauntletRes.status !== "won") fail(`Smart defense failed gauntlet (status=${gauntletRes.status}, wave=${gauntletRes.wave}, lives=${gauntletRes.lives})`);

const endlessRes = runSmartDefense("endless", 16000);
if (endlessRes.wave < 11) fail(`Endless defense only reached wave ${endlessRes.wave}, expected >=11`);

// 3. Unit upgrade + 75% sell refund check
{
  const sim = new DefendSim("mokdong");
  sim.gold = 500;
  const u = sim.placeUnit(0, "euller");
  if (!u) {
    fail("Failed to place Euller on pad 0");
  } else {
    const dmg1 = unitStatsAt(u).damage;
    if (!sim.upgradeUnit(u.id)) fail("Failed to upgrade Euller to Lv.2");
    const dmg2 = unitStatsAt(u).damage;
    if (dmg2 <= dmg1) fail(`Upgrade did not increase damage (${dmg1} -> ${dmg2})`);
    const expectedRefund = Math.round(u.invested * 0.75);
    const actualRefund = sim.sellUnit(u.id);
    if (actualRefund !== expectedRefund) fail(`Sell refund mismatch: expected ${expectedRefund}, got ${actualRefund}`);
    if (sim.units.length !== 0) fail("Unit was not removed after sell");
  }
}

// 4. Verify all 6 unit specs & EN/PT i18n strings
for (const loc of ["en", "pt"] as const) {
  const s = DEFEND_STRINGS[loc];
  for (const id of UNIT_ORDER) {
    if (!s.units[id]?.role || !s.units[id]?.desc) fail(`Missing i18n for unit ${loc}.${id}`);
  }
  if (s.intro.includes("—") || s.credits.includes("—")) fail(`Em-dash found in ${loc} Defend copy`);
}

console.log(JSON.stringify({ ok: violations.length === 0, violations, mokdongRes, gauntletRes, endlessRes }, null, 2));
if (violations.length) process.exit(1);
