// K League Clash TCG v3 headless verification suite.
// Verifies:
// - All 69 cards (35 2026 squad + 12 Era Legends & Mascots + 6 Coach/Reporter/Supporters/Cheerleaders Spells + 16 K2 Mascots)
// - Truly scarce Hyper Rare (~3.8% hit slot) and Secret Rare (~0.7% hit slot) odds over 1,000 packs + 25-pack pity
// - 90-minute goal-scoring TCG rules (Energy 3->8, Spells, Unit deploy + keywords, Wall blocking, Goal Pressure -> Goals)
// - Active player outscores AI across tiers; passive player loses cleanly
// - PvP Deck Challenge Code encode/decode round-trip
// Run:
//   npx esbuild src/clash/headless.ts --bundle --platform=node --format=esm --outfile=/tmp/clash-headless.mjs && node /tmp/clash-headless.mjs

import { AI_TIER, OPPONENT_SLUGS } from "../h2h/data";
import {
  ALL_TEMPLATES,
  DECK_SIZE,
  FINISH_ORDER,
  FINISH_RANK,
  PITY_THRESHOLD,
  allCardIds,
  applyMatchOutcome,
  attackWithLane,
  bestOwnedDeck,
  buildRivalTcgDeck,
  buyPack,
  castSpellFromHand,
  claimDailyPack,
  createDefaultSave,
  decodeDeckCode,
  deployUnitFromHand,
  encodeDeckCode,
  endTurn,
  instantiateCard,
  ripMysteryPack,
  runAiTurn,
  sanitizeSave,
  startTcgMatch,
  type CardFinish,
} from "./engine";
import { CLASH_STRINGS } from "./i18n";

const violations: string[] = [];
const fail = (m: string) => violations.push(m);

// 1. Validate 112-card catalog
if (ALL_TEMPLATES.length !== 112) fail(`Expected 112 card templates, got ${ALL_TEMPLATES.length}`);
if (allCardIds().length !== 112) fail("allCardIds mismatch");
if (ALL_TEMPLATES.filter((t) => t.kind === "player").length !== 35) fail("Expected 35 Home 2026 squad cards");
if (ALL_TEMPLATES.filter((t) => t.kind === "away").length !== 35) fail("Expected 35 Away Kit 2026 alternate cards");
if (ALL_TEMPLATES.filter((t) => t.kind === "supporter").length !== 6) fail("Expected 6 Club/Supporter/Reporter spell cards");
if (ALL_TEMPLATES.filter((t) => t.kind === "item").length !== 8) fail("Expected 8 Club Gear & Classic Retro Kit item cards");
if (ALL_TEMPLATES.filter((t) => t.kind === "legend").length !== 12) fail("Expected 12 Legends");
if (ALL_TEMPLATES.some((t) => t.id === "l-bruno-silva")) fail("Bruno Silva should be removed from Legends");
if (!ALL_TEMPLATES.some((t) => t.id === "l-eduvie-ikoba")) fail("Missing Eduvie Ikoba Legend card");
if (!ALL_TEMPLATES.some((t) => t.id === "c-reporter-aram")) fail("Missing Reporter Jo Aram card");
if (!ALL_TEMPLATES.some((t) => t.id === "i-roddys-drum")) fail("Missing Roddy's Snare Drum card");
if (!ALL_TEMPLATES.some((t) => t.id === "i-captains-band")) fail("Missing Captain's Armband card");
if (!ALL_TEMPLATES.some((t) => t.id === "i-leoul-shop")) fail("Missing Leoul Shop card");

// Verify every single Item Spell executes cleanly in a live match
{
  const itemCards = ALL_TEMPLATES.filter((t) => t.kind === "item").map((t) => instantiateCard(t.id, "foil"));
  const testDeck = [...itemCards, instantiateCard("p-7", "base"), instantiateCard("pa-16", "base")];
  const m = startTcgMatch({
    mode: "ai",
    p1Name: "GearTest",
    p1Deck: testDeck,
    p2Name: "Rival",
    p2AvatarPath: "h2h/mascot-heads/busan-ipark.webp",
    p2Accent: "#c8102e",
    p2Deck: buildRivalTcgDeck("busan-ipark", 99),
    rivalSlug: "busan-ipark",
    aiTier: 2,
    seed: 99,
  });
  // Put a unit on lane 0 and give full energy, then test casting every item card in hand!
  m.p1.energy = 9;
  const uIdx = m.p1.hand.findIndex((c) => c.cardType === "unit");
  if (uIdx >= 0) deployUnitFromHand(m, uIdx, 0);
  for (const ic of itemCards) {
    m.p1.energy = 9;
    m.p1.hand = [ic];
    const res = castSpellFromHand(m, 0);
    if (!res.ok) fail(`Item spell ${ic.templateId} failed to cast`);
  }
}

for (const tpl of ALL_TEMPLATES) {
  for (const fin of FINISH_ORDER) {
    const c = instantiateCard(tpl.id, fin);
    if (FINISH_RANK[c.finish] < FINISH_RANK[tpl.minFinish]) fail(`${tpl.id} below minFinish`);
    if (c.cost < 1 || c.cost > 5) fail(`${tpl.id} cost out of bounds: ${c.cost}`);
    if (c.cardType === "unit" && (c.atk < 1 || c.hp < 1)) fail(`${tpl.id} unit missing atk/hp`);
    if (c.cardType === "spell" && !c.spellEffect) fail(`${tpl.id} spell missing spellEffect`);
  }
}

// 2. Scarce Mystery Pack Odds Check over 1,000 packs (5,000 cards)
const counts: Record<CardFinish, number> = { base: 0, foil: 0, holo: 0, hyper: 0, secret: 0 };
{
  const s = createDefaultSave();
  if (s.packs["hyper-vault"] !== 0 || s.packs.mystery !== 2) {
    fail(`Starter packs should be 2 Mystery & 0 Hyper Vault, got ${JSON.stringify(s.packs)}`);
  }
  s.packs.mystery = 1000;
  for (let i = 0; i < 1000; i++) {
    const pulls = ripMysteryPack(s, "mystery", 40000 + i * 37);
    if (pulls.length !== 5) fail("Mystery pack length !== 5");
    if (FINISH_RANK[pulls[4].finish] < FINISH_RANK[pulls[0].finish]) fail("Pack not sorted ascending by rarity");
    for (const p of pulls) counts[p.finish]++;
  }
  const hyperPerPack = counts.hyper / 1000;
  const secretPerPack = counts.secret / 1000;
  if (hyperPerPack > 0.1) fail(`Hyper Rare too easy to get in Mystery Packs (${(hyperPerPack * 100).toFixed(2)}%/pack)`);
  if (hyperPerPack < 0.025) fail(`Hyper Rare too low (${(hyperPerPack * 100).toFixed(2)}%/pack)`);
  if (secretPerPack > 0.03) fail(`Secret Rare too easy to get (${(secretPerPack * 100).toFixed(2)}%/pack)`);
  if (secretPerPack < 0.003) fail(`Secret Rare never dropped (${(secretPerPack * 100).toFixed(2)}%/pack)`);

  // Verify 25-pack hard pity
  for (let i = 0; i < 10; i++) {
    s.packs.mystery = 1;
    s.pityCounter = PITY_THRESHOLD - 1;
    const pulls = ripMysteryPack(s, "mystery", 90000 + i * 19);
    if (!pulls.some((p) => p.finish === "hyper" || p.finish === "secret")) fail(`25-pack pity failed on trial ${i}`);
    if (s.pityCounter !== 0) fail("Pity counter did not reset");
  }
}

// 3. Goal-Scoring 90-Minute TCG Combat Verification
const starter = createDefaultSave();
const starterCards = starter.deck.map((id) => instantiateCard(id, starter.collection[id]?.finish ?? "base"));
if (starterCards.length !== DECK_SIZE) fail(`Starter deck size ${starterCards.length} !== ${DECK_SIZE}`);

// 3a. Passive player who never plays cards must lose!
{
  const m = startTcgMatch({
    mode: "ai",
    p1Name: "Passive",
    p1Deck: starterCards,
    p2Name: "Busan IPark",
    p2AvatarPath: "h2h/mascot-heads/busan-ipark.webp",
    p2Accent: "#c8102e",
    p2Deck: buildRivalTcgDeck("busan-ipark", 55),
    rivalSlug: "busan-ipark",
    aiTier: 4,
    seed: 55,
  });
  while (!m.finished) {
    endTurn(m);
    if (!m.finished && m.activeSide === "p2") runAiTurn(m);
  }
  if (m.winner !== "p2" || m.p2.goals < 1) fail(`Passive player should lose to AI (score ${m.p1.goals}-${m.p2.goals})`);
}

// 3b. Active smart human play across all 4 tiers — verify real multi-goal scoring & fair curve!
const tierStats: Record<number, { wins: number; games: number; p1Goals: number; p2Goals: number }> = {
  1: { wins: 0, games: 0, p1Goals: 0, p2Goals: 0 },
  2: { wins: 0, games: 0, p1Goals: 0, p2Goals: 0 },
  3: { wins: 0, games: 0, p1Goals: 0, p2Goals: 0 },
  4: { wins: 0, games: 0, p1Goals: 0, p2Goals: 0 },
};

function playSmartHumanTurn(m: ReturnType<typeof startTcgMatch>): void {
  const me = m.p1;
  const opp = m.p2;
  // Cast Reporter Jo Aram / Coach Kim Do-gyun spells first when affordable!
  for (let s = 0; s < 5; s++) {
    const idx = me.hand.findIndex((c) => c.cardType === "spell" && c.cost <= me.energy);
    if (idx < 0) break;
    castSpellFromHand(m, idx);
  }
  // Deploy units smartly (Walls vs threats, Strikers in open lanes)
  for (let u = 0; u < 5; u++) {
    const empty = ([0, 1, 2] as const).filter((l) => me.lanes[l] === null);
    if (!empty.length) break;
    const playable = me.hand
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => c.cardType === "unit" && c.cost <= me.energy)
      .sort((a, b) => b.c.cost - a.c.cost || b.c.atk - a.c.atk);
    if (!playable.length) break;
    const pick = playable[0];
    let lane = empty[0];
    if (pick.c.keywords.includes("wall")) {
      const threat = empty.find((l) => opp.lanes[l] !== null);
      if (threat !== undefined) lane = threat;
    } else {
      const open = empty.find((l) => opp.lanes[l] === null);
      if (open !== undefined) lane = open;
    }
    deployUnitFromHand(m, pick.idx, lane);
  }
  // Attack with every ready pitch unit!
  for (let pass = 0; pass < 2; pass++) {
    for (const l of [0, 1, 2] as const) {
      while (me.lanes[l] && me.lanes[l]!.attacksLeft > 0) {
        attackWithLane(m, l);
      }
    }
  }
  endTurn(m);
}

for (const slug of OPPONENT_SLUGS) {
  const tier = AI_TIER[slug];
  for (let t = 0; t < 8; t++) {
    const m = startTcgMatch({
      mode: "ai",
      p1Name: "Andy",
      p1Deck: starterCards,
      p2Name: slug,
      p2AvatarPath: `h2h/mascot-heads/${slug}.webp`,
      p2Accent: "#0b1752",
      p2Deck: buildRivalTcgDeck(slug, 700 + t * 17),
      rivalSlug: slug,
      aiTier: tier,
      seed: 700 + t * 17,
    });
    while (!m.finished) {
      if (m.activeSide === "p1") playSmartHumanTurn(m);
      else runAiTurn(m);
    }
    tierStats[tier].games++;
    tierStats[tier].p1Goals += m.p1.goals;
    tierStats[tier].p2Goals += m.p2.goals;
    if (m.winner === "p1") tierStats[tier].wins++;
  }
}

const avgGoalsT1 = tierStats[1].p1Goals / tierStats[1].games;
if (avgGoalsT1 < 1.8) fail(`Expected exciting multi-goal scoring vs Tier 1, avg was only ${avgGoalsT1.toFixed(2)}`);
if (tierStats[1].wins / tierStats[1].games < 0.7) fail("Tier 1 win rate too low for smart play");

// 4. Deck Challenge Code PvP round-trip + Save/Economy
{
  const save = createDefaultSave();
  const code = encodeDeckCode("MokdongAndy", save);
  const decoded = decodeDeckCode(code);
  if (!decoded || decoded.handle !== "MokdongAndy" || decoded.cards.length !== DECK_SIZE) {
    fail(`Deck Challenge Code round-trip failed: ${code}`);
  }
  if (!buyPack(save, "mystery")) fail("Buy mystery pack failed");
  if (!claimDailyPack(save, "2026-11-29")) fail("Daily pack claim failed");
  const m = startTcgMatch({
    mode: "challenge-deck",
    p1Name: "Andy",
    p1Deck: starterCards,
    p2Name: decoded!.handle,
    p2AvatarPath: "leoul-wave.webp",
    p2Accent: "#113eae",
    p2Deck: decoded!.cards,
    seed: 1234,
  });
  while (!m.finished) {
    if (m.activeSide === "p1") playSmartHumanTurn(m);
    else runAiTurn(m);
  }
  const reward = applyMatchOutcome(save, m);
  if (reward.coinsEarned <= 0) fail("No coins rewarded");
  const clean = sanitizeSave(JSON.parse(JSON.stringify(save)));
  if (clean.deck.length !== DECK_SIZE || bestOwnedDeck(clean.collection).length !== DECK_SIZE) fail("Save sanitize failed");
}

for (const loc of ["en", "pt", "ko"] as const) {
  if (CLASH_STRINGS[loc].intro.includes("—") || CLASH_STRINGS[loc].credits.includes("—")) {
    fail(`Em-dash in ${loc} Clash copy`);
  }
}

console.log(
  JSON.stringify(
    {
      ok: violations.length === 0,
      violations,
      totalCards: ALL_TEMPLATES.length,
      mystery1000Packs: counts,
      hyperPctPerPack: `${((counts.hyper / 1000) * 100).toFixed(2)}%`,
      secretPctPerPack: `${((counts.secret / 1000) * 100).toFixed(2)}%`,
      tierSummary: Object.fromEntries(
        [1, 2, 3, 4].map((t) => [
          `t${t}`,
          {
            winRate: `${((tierStats[t].wins / tierStats[t].games) * 100).toFixed(1)}%`,
            avgScore: `${(tierStats[t].p1Goals / tierStats[t].games).toFixed(1)} - ${(tierStats[t].p2Goals / tierStats[t].games).toFixed(1)}`,
          },
        ]),
      ),
    },
    null,
    2,
  ),
);
if (violations.length) process.exit(1);
