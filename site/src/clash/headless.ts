// K League Clash headless verification suite.
// Run:
//   npx esbuild src/clash/headless.ts --bundle --platform=node --format=esm --outfile=/tmp/clash-headless.mjs && node /tmp/clash-headless.mjs

import { AI_TIER, OPPONENT_SLUGS, SQUAD } from "../h2h/data";
import {
  PLAYER_CLASH_CARDS,
  ROAR_BONUS,
  STARTER_PLAYER_NUMS,
  STARS_FOR_NEW_PACK,
  STAT_KEYS,
  STYLE_BONUS,
  allStickerIds,
  applyMatchOutcome,
  bestOwnedDeck,
  buildRivalAlbumCard,
  buildRivalDeck,
  claimDailyPack,
  craftNewPack,
  createDefaultSave,
  effectiveStat,
  openPack,
  playRound,
  sanitizeSave,
  startMatch,
  syncCrossGameRewards,
  type StatKey,
} from "./engine";
import { CLASH_STRINGS } from "./i18n";

const violations: string[] = [];
const fail = (m: string) => violations.push(m);

if (SQUAD.length !== 35) fail(`Expected 35 squad players, got ${SQUAD.length}`);
if (allStickerIds().length !== 51) fail(`Expected 51 total stickers, got ${allStickerIds().length}`);

for (const p of SQUAD) {
  const card = PLAYER_CLASH_CARDS[p.num];
  if (!card) {
    fail(`Missing clash card for #${p.num}`);
    continue;
  }
  for (const k of STAT_KEYS) {
    const v = card.stats[k];
    if (!Number.isFinite(v) || v < 18 || v > 99) fail(`Player #${p.num} stat ${k}=${v} out of range`);
  }
}

for (const slug of OPPONENT_SLUGS) {
  const deck = buildRivalDeck(slug, 42);
  if (deck.length !== 5) fail(`Rival ${slug} deck length ${deck.length} !== 5`);
  for (const c of deck) {
    for (const k of STAT_KEYS) {
      if (c.stats[k] < 20 || c.stats[k] > 95) fail(`Rival ${slug} ${c.archetype} stat ${k}=${c.stats[k]} out of range`);
    }
  }
  const album = buildRivalAlbumCard(slug);
  if (album.id !== `m-${slug}`) fail(`Rival album card id mismatch: ${album.id}`);
}

{
  const euller = PLAYER_CLASH_CARDS[7];
  const shoNoRoar = effectiveStat(euller, "sho", false);
  const shoRoar = effectiveStat(euller, "sho", true);
  if (shoNoRoar.styleBonus !== STYLE_BONUS) fail(`Euller SHO should get +${STYLE_BONUS} style bonus, got ${shoNoRoar.styleBonus}`);
  if (shoRoar.total !== shoNoRoar.total + ROAR_BONUS) fail(`Roar boost should add +${ROAR_BONUS}`);

  const m = startMatch([7, 16, 5, 10, 1], "paju-frontier", 100);
  const r1 = playRound(m, "sho", true);
  if (!r1.roarUsed) fail("First round roar did not trigger");
  if (m.roarAvailable) fail("Roar should be spent after first use");
  const r2 = playRound(m, "sho", true);
  if (r2.roarUsed) fail("Roar should not trigger a second time in the same match");
}

const tierStats: Record<number, { wins: number; losses: number; draws: number }> = {
  1: { wins: 0, losses: 0, draws: 0 },
  2: { wins: 0, losses: 0, draws: 0 },
  3: { wins: 0, losses: 0, draws: 0 },
  4: { wins: 0, losses: 0, draws: 0 },
};

const starterDeck = bestOwnedDeck(STARTER_PLAYER_NUMS.map((n) => `p-${n}`));
if (starterDeck.length !== 5) fail(`Starter bestOwnedDeck returned ${starterDeck.length} cards`);

for (const slug of OPPONENT_SLUGS) {
  const tier = AI_TIER[slug];
  for (let trial = 0; trial < 20; trial++) {
    const m = startMatch(starterDeck, slug, 1000 + trial * 17);
    while (!m.finished) {
      const myCard = m.seoulHand[m.round - 1];
      let bestStat: StatKey = "pac";
      let bestVal = -1;
      for (const k of STAT_KEYS) {
        const tot = effectiveStat(myCard, k).total;
        if (tot > bestVal) {
          bestVal = tot;
          bestStat = k;
        }
      }
      const useRoar = m.roarAvailable && m.round >= 3 && m.seoulScore <= m.rivalScore;
      playRound(m, bestStat, useRoar);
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
if (winRate(4) < 0.25 || winRate(4) > 0.78) fail(`Tier 4 win rate out of healthy competitive band (${(winRate(4) * 100).toFixed(1)}%)`);
if (winRate(4) >= winRate(1)) fail(`Tier 4 should be harder than Tier 1 (${(winRate(4) * 100).toFixed(1)}% vs ${(winRate(1) * 100).toFixed(1)}%)`);

{
  const save = createDefaultSave();
  const m = startMatch(starterDeck, "busan-ipark", 777);
  while (!m.finished) {
    const myCard = m.seoulHand[m.round - 1];
    const best = [...STAT_KEYS].sort((a, b) => effectiveStat(myCard, b).total - effectiveStat(myCard, a).total)[0];
    playRound(m, best, m.roarAvailable && m.round === 1);
  }
  const reward = applyMatchOutcome(save, m);
  if (m.winner === "seoul" && (!reward.packEarned || reward.mascotUnlocked !== "busan-ipark")) {
    fail("First win vs Busan IPark should award a pack and unlock Busan mascot sticker");
  }

  if (!claimDailyPack(save, "2026-11-29")) fail("First daily claim should succeed");
  if (claimDailyPack(save, "2026-11-29")) fail("Duplicate daily claim on same day should fail");
  if (!claimDailyPack(save, "2026-11-30")) fail("Next day daily claim should succeed");

  const fakeStore: Record<string, string> = { "dd-save-v1": '{"best":42}', "yut-fc-v2": '{"wins":1}', "paw-hunt-v1": "{}" };
  const firstClaim = syncCrossGameRewards(save, (k) => fakeStore[k] ?? null);
  if (firstClaim.length !== 2) fail(`Expected 2 cross-game rewards, got ${firstClaim.length}`);
  const secondClaim = syncCrossGameRewards(save, (k) => fakeStore[k] ?? null);
  if (secondClaim.length !== 0) fail("Cross-game rewards double-claimed");

  save.stars = STARS_FOR_NEW_PACK * 30;
  let safety = 0;
  while (save.owned.length < 51 && safety < 40) {
    safety++;
    if (!craftNewPack(save)) break;
    const before = save.owned.length;
    const pulls = openPack(save, "new-gold", 5000 + safety);
    if (pulls.length !== 5) fail(`new-gold pack returned ${pulls.length} pulls instead of 5`);
    const expectedGain = Math.min(2, 51 - before);
    if (save.owned.length - before < expectedGain) {
      fail(`new-gold pack failed guaranteed-new contract: had ${before}, gained ${save.owned.length - before}`);
    }
  }
  if (save.owned.length !== 51) fail(`Could not complete 51-sticker album via guaranteed-new packs (reached ${save.owned.length})`);

  const clean = sanitizeSave(JSON.parse(JSON.stringify(save)));
  if (clean.owned.length !== 51) fail(`sanitizeSave dropped owned stickers (${clean.owned.length})`);
}

for (const loc of ["en", "pt"] as const) {
  const str = CLASH_STRINGS[loc];
  for (const k of STAT_KEYS) {
    if (!str.stats[k]?.short || !str.stats[k]?.full) fail(`Missing stat string ${loc}.${k}`);
  }
  if (str.intro.includes("—") || str.credits.includes("—")) fail(`Em-dash found in ${loc} Clash copy`);
}

const summary = {
  ok: violations.length === 0,
  violations,
  tierWinRates: {
    t1: `${(winRate(1) * 100).toFixed(1)}%`,
    t2: `${(winRate(2) * 100).toFixed(1)}%`,
    t3: `${(winRate(3) * 100).toFixed(1)}%`,
    t4: `${(winRate(4) * 100).toFixed(1)}%`,
  },
};
console.log(JSON.stringify(summary, null, 2));
if (violations.length) process.exit(1);
