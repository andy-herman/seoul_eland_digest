// K League Clash TCG headless verification suite.
// Run:
//   npx esbuild src/clash/headless.ts --bundle --platform=node --format=esm --outfile=/tmp/clash-headless.mjs && node /tmp/clash-headless.mjs

import { AI_TIER, OPPONENT_SLUGS } from "../h2h/data";
import {
  ALL_TEMPLATES,
  DECK_SIZE,
  FINISH_ORDER,
  FINISH_RANK,
  HAND_START,
  PACK_COST,
  PITY_THRESHOLD,
  STAT_KEYS,
  allCardIds,
  applyMatchOutcome,
  bestOwnedDeck,
  buyPack,
  claimDailyPack,
  createDefaultSave,
  instantiateCard,
  playHandCard,
  prepareTurn,
  previewCardStat,
  ripMysteryPack,
  sanitizeSave,
  startMatch,
  syncCrossGameRewards,
  useTacticalScout,
  type CardFinish,
  type StatKey,
} from "./engine";
import { CLASH_STRINGS } from "./i18n";

const violations: string[] = [];
const fail = (m: string) => violations.push(m);

if (ALL_TEMPLATES.length !== 68) fail(`Expected 68 card templates, got ${ALL_TEMPLATES.length}`);
if (allCardIds().length !== 68) fail("allCardIds length mismatch");
const supporterCount = ALL_TEMPLATES.filter((t) => t.kind === "supporter").length;
const legendCount = ALL_TEMPLATES.filter((t) => t.kind === "legend").length;
if (supporterCount !== 5) fail(`Expected 5 supporter/coach templates, got ${supporterCount}`);
if (legendCount !== 12) fail(`Expected 12 legend templates, got ${legendCount}`);

for (const tpl of ALL_TEMPLATES) {
  for (const fin of FINISH_ORDER) {
    const c = instantiateCard(tpl.id, fin);
    if (FINISH_RANK[c.finish] < FINISH_RANK[tpl.minFinish]) {
      fail(`${tpl.id} instantiated below minFinish (${c.finish} < ${tpl.minFinish})`);
    }
    for (const k of STAT_KEYS) {
      if (c.stats[k] < 24 || c.stats[k] > 99) fail(`${tpl.id}:${fin} stat ${k}=${c.stats[k]} out of range`);
    }
  }
}

{
  const baseEuller = instantiateCard("p-7", "base");
  const hyperEuller = instantiateCard("p-7", "hyper");
  const secretEuller = instantiateCard("p-7", "secret");
  if (hyperEuller.ovr <= baseEuller.ovr || secretEuller.ovr <= hyperEuller.ovr) {
    fail(`Rarity OVR progression broken: ${baseEuller.ovr} -> ${hyperEuller.ovr} -> ${secretEuller.ovr}`);
  }
}

const mysteryCounts: Record<CardFinish, number> = { base: 0, foil: 0, holo: 0, hyper: 0, secret: 0 };
{
  const simSave = createDefaultSave();
  simSave.packs.mystery = 200;
  for (let i = 0; i < 200; i++) {
    const pulls = ripMysteryPack(simSave, "mystery", 10000 + i * 31);
    if (pulls.length !== 5) fail(`Mystery pack returned ${pulls.length} cards`);
    if (FINISH_RANK[pulls[4].finish] < FINISH_RANK[pulls[0].finish]) {
      fail("Pack reveal order is not sorted ascending by rarity");
    }
    for (const p of pulls) mysteryCounts[p.finish]++;
  }
  if (mysteryCounts.hyper < 15) fail(`Too few Hyper Rares across 200 Mystery packs (${mysteryCounts.hyper})`);
  if (mysteryCounts.secret < 3) fail(`Too few Secret Rares across 200 Mystery packs (${mysteryCounts.secret})`);

  simSave.packs["hyper-vault"] = 40;
  for (let i = 0; i < 40; i++) {
    const pulls = ripMysteryPack(simSave, "hyper-vault", 50000 + i * 19);
    if (!pulls.some((p) => p.finish === "hyper" || p.finish === "secret")) {
      fail(`Hyper Vault #${i} failed guaranteed Hyper/Secret contract`);
    }
  }

  for (let i = 0; i < 15; i++) {
    simSave.packs.mystery = 1;
    simSave.pityCounter = PITY_THRESHOLD - 1;
    const pulls = ripMysteryPack(simSave, "mystery", 80000 + i * 13);
    if (!pulls.some((p) => p.finish === "hyper" || p.finish === "secret")) {
      fail(`Pity trigger failed on trial ${i}`);
    }
    if (simSave.pityCounter !== 0) fail("Pity counter did not reset after Hyper/Secret hit");
  }
}

const tierStats: Record<number, { wins: number; losses: number; draws: number }> = {
  1: { wins: 0, losses: 0, draws: 0 },
  2: { wins: 0, losses: 0, draws: 0 },
  3: { wins: 0, losses: 0, draws: 0 },
  4: { wins: 0, losses: 0, draws: 0 },
};

const starterSave = createDefaultSave();
if (starterSave.deck.length !== DECK_SIZE) fail(`Starter deck size ${starterSave.deck.length} !== ${DECK_SIZE}`);

for (const slug of OPPONENT_SLUGS) {
  const tier = AI_TIER[slug];
  for (let trial = 0; trial < 18; trial++) {
    const m = startMatch(starterSave, slug, 2000 + trial * 29);
    if (m.seoulHand.length !== HAND_START) fail(`Starting hand size ${m.seoulHand.length} !== ${HAND_START}`);
    if (m.seoulDrawPile.length !== DECK_SIZE - HAND_START) fail("Bench draw pile count mismatch");

    if (trial === 0 && !useTacticalScout(m)) fail("Tactical Scout failed on round 1");

    while (!m.finished) {
      prepareTurn(m);
      let bestCardIdx = 0;
      let bestStat: StatKey = "sho";
      let bestVal = -1;

      if (m.initiative === "seoul") {
        m.seoulHand.forEach((card, idx) => {
          for (const k of STAT_KEYS) {
            const val = previewCardStat(card, k, { carry: m.seoulCarryBonus }).total;
            if (val > bestVal) {
              bestVal = val;
              bestCardIdx = idx;
              bestStat = k;
            }
          }
        });
      } else {
        const called = m.pendingRivalStat!;
        bestStat = called;
        m.seoulHand.forEach((card, idx) => {
          const val = previewCardStat(card, called, { carry: m.seoulCarryBonus }).total;
          if (val > bestVal) {
            bestVal = val;
            bestCardIdx = idx;
          }
        });
      }
      const useRoar = m.roarAvailable && m.round >= 3 && m.seoulScore <= m.rivalScore;
      playHandCard(m, bestCardIdx, bestStat, useRoar);
    }

    if (m.winner === "seoul") tierStats[tier].wins++;
    else if (m.winner === "rival") tierStats[tier].losses++;
    else tierStats[tier].draws++;
  }
}

const winRate = (t: number) => {
  const s = tierStats[t];
  return s.wins / Math.max(1, s.wins + s.losses + s.draws);
};
if (winRate(1) < 0.7) fail(`Tier 1 win rate too low (${(winRate(1) * 100).toFixed(1)}%)`);
if (winRate(4) < 0.15 || winRate(4) > 0.85) fail(`Tier 4 starter-deck win rate out of band (${(winRate(4) * 100).toFixed(1)}%)`);
if (winRate(4) >= winRate(1)) fail("Tier 4 should be harder than Tier 1");

{
  const save = createDefaultSave();
  if (save.packs["hyper-vault"] !== 1) fail("Starter save should include 1 Welcome Hyper Mystery Vault");
  if (!buyPack(save, "mystery")) fail("Should be able to buy Mystery Pack with 100 starter coins");
  if (save.coins !== 100 - PACK_COST.mystery) fail("Coins not deducted properly");
  if (!claimDailyPack(save, "2026-11-29")) fail("Daily pack claim failed");
  if (claimDailyPack(save, "2026-11-29")) fail("Duplicate daily claim should fail");

  const fakeStore: Record<string, string> = { "dd-save-v1": '{"best":55}', "paw-hunt-v1": '{"found":[1]}' };
  if (syncCrossGameRewards(save, (k) => fakeStore[k] ?? null).length !== 2) fail("Cross-game rewards mismatch");

  // Verify Deck Synergies & Tactical Switch hijack!
  const m = startMatch(save, "busan-ipark", 999);
  if (!m.activeSynergies.includes("squad-2026")) fail("Starter 7-card deck should trigger squad-2026 synergy");
  if (!m.activeSynergies.includes("brazil-flair")) fail("Starter deck with Euller/Carius/Gabriel should trigger brazil-flair synergy");

  // Force rival initiative to test Tactical Switch overriding rival's stat
  m.initiative = "rival";
  prepareTurn(m);
  const rivalCalled = m.pendingRivalStat!;
  const overrideStat: StatKey = rivalCalled === "sho" ? "pac" : "sho";
  const swRec = playHandCard(m, 0, overrideStat, false, true);
  if (!swRec.switchUsed || swRec.stat !== overrideStat || m.switchAvailable) {
    fail(`Tactical Switch failed: switchUsed=${swRec.switchUsed}, stat=${swRec.stat}, expected=${overrideStat}`);
  }

  while (!m.finished) {
    prepareTurn(m);
    playHandCard(m, 0, m.pendingRivalStat ?? "sho", false);
  }
  const reward = applyMatchOutcome(save, m);
  if (reward.coinsEarned <= 0) fail("Match did not award coins");

  const migrated = sanitizeSave({ owned: ["p-7", "p-16", "m-busan-ipark"], deck: [7, 16, 5, 10, 1], wins: 4 });
  if (!migrated.collection["m-busan-ipark"]) fail("v1 migration dropped rival mascot card");
  if (migrated.deck.length !== DECK_SIZE) fail(`v1 migrated deck length ${migrated.deck.length} !== ${DECK_SIZE}`);
  if (bestOwnedDeck(migrated.collection).length !== DECK_SIZE) fail("bestOwnedDeck failed");
}

for (const loc of ["en", "pt"] as const) {
  const s = CLASH_STRINGS[loc];
  if (s.intro.includes("—") || s.credits.includes("—")) fail(`Em-dash in ${loc} copy`);
}

console.log(
  JSON.stringify(
    {
      ok: violations.length === 0,
      violations,
      totalCards: ALL_TEMPLATES.length,
      mystery200PackDistribution: mysteryCounts,
      starterDeckTierWinRates: {
        t1: `${(winRate(1) * 100).toFixed(1)}%`,
        t2: `${(winRate(2) * 100).toFixed(1)}%`,
        t3: `${(winRate(3) * 100).toFixed(1)}%`,
        t4: `${(winRate(4) * 100).toFixed(1)}%`,
      },
    },
    null,
    2,
  ),
);
if (violations.length) process.exit(1);
