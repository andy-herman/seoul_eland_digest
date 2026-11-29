// K League Clash: pure card-duel engine, pack economy, 51-sticker album, and cross-game rewards.
// Zero DOM dependencies so the headless verification suite runs directly in Node.

import { AI_TIER, OPPONENT_SLUGS, OPPONENTS, RIVAL_STRENGTH, SQUAD, rng, seedFromString, type OpponentSlug, type SquadPlayer } from "../h2h/data";
import { CARDS, RIVAL_OVR, cardFor, type CardColor, type FcCard, type FcPos } from "../h2h/ratings";

export type StatKey = "pac" | "sho" | "pas" | "dri" | "def" | "phy";
export const STAT_KEYS: readonly StatKey[] = ["pac", "sho", "pas", "dri", "def", "phy"] as const;

export type PackTier = "bronze" | "silver" | "gold" | "new-gold";
export type RoundWinner = "seoul" | "rival" | "draw";
export type StickerKind = "player" | "rival";

export interface ClashCard {
  id: string;
  kind: StickerKind;
  name: string;
  korean: string;
  sublabel: string;
  ovr: number;
  pos: FcPos;
  color: CardColor;
  stats: Record<StatKey, number>;
  styles: string[];
  accent: string;
  num?: number;
  slug?: OpponentSlug;
  isGk?: boolean;
  archetype?: RivalArchetype;
}

export type RivalArchetype = "keeper" | "wall" | "engine" | "wing" | "captain";

export interface RoundRecord {
  round: number;
  seoulCard: ClashCard;
  rivalCard: ClashCard;
  chooser: "seoul" | "rival";
  stat: StatKey;
  seoulBase: number;
  rivalBase: number;
  seoulStyleBonus: number;
  rivalStyleBonus: number;
  seoulStyleName: string | null;
  rivalStyleName: string | null;
  roarUsed: boolean;
  seoulTotal: number;
  rivalTotal: number;
  winner: RoundWinner;
}

export interface MatchState {
  rival: OpponentSlug;
  tier: 1 | 2 | 3 | 4;
  round: number;
  initiative: "seoul" | "rival";
  seoulHand: ClashCard[];
  rivalHand: ClashCard[];
  seoulScore: number;
  rivalScore: number;
  seoulMargin: number;
  roarAvailable: boolean;
  history: RoundRecord[];
  finished: boolean;
  winner: RoundWinner | null;
  seed: number;
}

export interface PackPull {
  stickerId: string;
  kind: StickerKind;
  isNew: boolean;
  starsAwarded: number;
  rarity: CardColor | "mascot";
}

export interface CrossGameDef {
  id: string;
  keys: readonly string[];
  tier: PackTier;
}

export const CROSS_GAMES: readonly CrossGameDef[] = [
  { id: "penalty-party", keys: ["pp-best-v1", "pp-cards-v1"], tier: "bronze" },
  { id: "dribble-dash", keys: ["dd-save-v1"], tier: "bronze" },
  { id: "balloon-battle", keys: ["bb-save-v1"], tier: "silver" },
  { id: "head-to-head", keys: ["h2h-save-v1"], tier: "silver" },
  { id: "mascot-kart", keys: ["kart-save-v1"], tier: "silver" },
  { id: "seoul-song", keys: ["seoul-song-v1"], tier: "bronze" },
  { id: "take-five", keys: ["take5-v1"], tier: "silver" },
  { id: "paw-hunt", keys: ["paw-hunt-v1"], tier: "gold" },
  { id: "clap-for-seoul", keys: ["clap-v1"], tier: "bronze" },
  { id: "yut-nori", keys: ["yut-fc-v2"], tier: "silver" },
  { id: "tifo-master", keys: ["tifo-master-v1", "tifo-card-check-v1"], tier: "silver" },
  { id: "defend-mokdong", keys: ["defend-mokdong-v1"], tier: "silver" },
  { id: "quiz-night", keys: ["quiz-night-v1"], tier: "bronze" },
  { id: "keepy-uppy", keys: ["keepy-uppy-v1"], tier: "bronze" },
] as const;

export const STARTER_PLAYER_NUMS: readonly number[] = [1, 5, 6, 7, 10, 13, 16, 20, 30, 90] as const;
export const STARS_FOR_NEW_PACK = 10;
export const ROAR_BONUS = 4;
export const STYLE_BONUS = 3;

export interface ClashSave {
  owned: string[];
  beaten: OpponentSlug[];
  packs: Record<PackTier, number>;
  stars: number;
  wins: number;
  losses: number;
  draws: number;
  streak: number;
  bestStreak: number;
  lastDaily: string | null;
  claimedGames: string[];
  deck: number[];
}

const STYLE_STAT_MAP: Record<string, StatKey> = {
  Rapid: "pac",
  "Quick Step": "pac",
  "Dead Ball": "sho",
  "Power Shot": "sho",
  "Finesse Shot": "sho",
  "Power Header": "sho",
  "Pinged Pass": "pas",
  "Incisive Pass": "pas",
  "Whipped Pass": "pas",
  "Long Ball Pass": "pas",
  Technical: "dri",
  Intercept: "def",
  Anticipate: "def",
  Jockey: "def",
  "Quick Reflexes": "def",
  Footwork: "def",
  Aerial: "phy",
  Bruiser: "phy",
  Relentless: "phy",
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function playerStickerId(num: number): string {
  return `p-${num}`;
}

export function rivalStickerId(slug: OpponentSlug): string {
  return `m-${slug}`;
}

export function allStickerIds(): string[] {
  return [...SQUAD.map((p) => playerStickerId(p.num)), ...OPPONENT_SLUGS.map((s) => rivalStickerId(s))];
}

/** Convert a real 2026 squad FC card into a playable ClashCard. Keepers map their GK reflexes/diving onto duel stats so they remain tactically valuable. */
export function buildPlayerClashCard(p: SquadPlayer): ClashCard {
  const c: FcCard = cardFor(p.num);
  const stats: Record<StatKey, number> = c.gk
    ? {
        pac: clamp(c.gk.spd, 28, 95),
        sho: clamp(Math.round(c.gk.kic * 0.68), 28, 95),
        pas: clamp(c.gk.kic, 32, 95),
        dri: clamp(Math.round((c.gk.ref + c.gk.han) / 2), 34, 95),
        def: clamp(Math.round((c.gk.div + c.gk.ref) / 2) + 2, 36, 95),
        phy: clamp(Math.round((c.gk.pos + c.gk.han) / 2) + 1, 36, 95),
      }
    : {
        pac: c.pac,
        sho: c.sho,
        pas: c.pas,
        dri: c.dri,
        def: c.def,
        phy: c.phy,
      };
  return {
    id: playerStickerId(p.num),
    kind: "player",
    name: p.en,
    korean: p.ko,
    sublabel: `#${p.num} · ${c.pos}`,
    ovr: c.ovr,
    pos: c.pos,
    color: c.color,
    stats,
    styles: c.styles,
    accent: "#0B1752",
    num: p.num,
    isGk: Boolean(c.gk),
  };
}

export const PLAYER_CLASH_CARDS: Record<number, ClashCard> = Object.fromEntries(SQUAD.map((p) => [p.num, buildPlayerClashCard(p)]));

const RIVAL_ARCHETYPES: {
  archetype: RivalArchetype;
  pos: FcPos;
  ovrOffset: number;
  deltas: Record<StatKey, number>;
  style: string;
}[] = [
  { archetype: "keeper", pos: "GK", ovrOffset: 0, deltas: { pac: -14, sho: -22, pas: 2, dri: 2, def: 9, phy: 7 }, style: "Quick Reflexes" },
  { archetype: "wall", pos: "CB", ovrOffset: 0, deltas: { pac: -6, sho: -20, pas: -2, dri: -8, def: 9, phy: 10 }, style: "Bruiser" },
  { archetype: "engine", pos: "CM", ovrOffset: 0, deltas: { pac: 1, sho: -2, pas: 9, dri: 6, def: 3, phy: 3 }, style: "Pinged Pass" },
  { archetype: "wing", pos: "LW", ovrOffset: 1, deltas: { pac: 10, sho: 4, pas: 1, dri: 9, def: -22, phy: -4 }, style: "Rapid" },
  { archetype: "captain", pos: "ST", ovrOffset: 2, deltas: { pac: 5, sho: 10, pas: 0, dri: 5, def: -22, phy: 7 }, style: "Power Shot" },
];

const CLASH_TIER_OVR: Record<1 | 2 | 3 | 4, number> = { 1: 64, 2: 66, 3: 68, 4: 70 };

/** Build a rival K League 2 club's 5-card mascot squad calibrated to its AI tier and club strength. */
export function buildRivalDeck(slug: OpponentSlug, seed = 1): ClashCard[] {
  const opp = OPPONENTS[slug];
  const tier = AI_TIER[slug];
  const baseOvr = CLASH_TIER_OVR[tier];
  const strengthNudge = Math.round((RIVAL_STRENGTH[slug] - 73) / 14);
  const rand = rng(seedFromString(`${slug}:${seed}`));

  const cards: ClashCard[] = RIVAL_ARCHETYPES.map((arch) => {
    const ovr = clamp(baseOvr + arch.ovrOffset + strengthNudge, 54, 76);
    const stats = {} as Record<StatKey, number>;
    for (const k of STAT_KEYS) {
      stats[k] = clamp(ovr + arch.deltas[k], 24, 92);
    }
    const color: CardColor = ovr >= 75 ? "gold" : ovr >= 65 ? "silver" : "bronze";
    return {
      id: `${rivalStickerId(slug)}:${arch.archetype}`,
      kind: "rival",
      name: opp.name,
      korean: opp.korean,
      sublabel: opp.club,
      ovr,
      pos: arch.pos,
      color,
      stats,
      styles: [arch.style],
      accent: opp.color,
      slug,
      isGk: arch.archetype === "keeper",
      archetype: arch.archetype,
    };
  });

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

/** Build the single flagship collectible card shown in the Sticker Album for each rival mascot. */
export function buildRivalAlbumCard(slug: OpponentSlug): ClashCard {
  const opp = OPPONENTS[slug];
  const tier = AI_TIER[slug];
  const ovr = RIVAL_OVR[tier] + 2;
  return {
    id: rivalStickerId(slug),
    kind: "rival",
    name: opp.name,
    korean: opp.korean,
    sublabel: opp.club,
    ovr,
    pos: "ST",
    color: tier === 4 ? "gold" : tier >= 2 ? "silver" : "bronze",
    stats: {
      pac: clamp(ovr + 3, 40, 92),
      sho: clamp(ovr + 5, 40, 92),
      pas: clamp(ovr - 2, 40, 92),
      dri: clamp(ovr + 2, 40, 92),
      def: clamp(ovr - 6, 40, 92),
      phy: clamp(ovr + 3, 40, 92),
    },
    styles: [tier >= 3 ? "Power Shot" : "Rapid"],
    accent: opp.color,
    slug,
    archetype: "captain",
  };
}

export function matchingStyle(card: ClashCard, stat: StatKey): string | null {
  for (const st of card.styles) {
    if (STYLE_STAT_MAP[st] === stat) return st;
  }
  return null;
}

export function effectiveStat(card: ClashCard, stat: StatKey, roar = false): { base: number; styleBonus: number; styleName: string | null; total: number } {
  const base = card.stats[stat];
  const styleName = matchingStyle(card, stat);
  const styleBonus = styleName ? STYLE_BONUS : 0;
  return { base, styleBonus, styleName, total: base + styleBonus + (roar ? ROAR_BONUS : 0) };
}

export function createDefaultSave(): ClashSave {
  return {
    owned: STARTER_PLAYER_NUMS.map(playerStickerId),
    beaten: [],
    packs: { bronze: 1, silver: 0, gold: 0, "new-gold": 0 },
    stars: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    streak: 0,
    bestStreak: 0,
    lastDaily: null,
    claimedGames: [],
    deck: [7, 16, 5, 10, 1],
  };
}

export function sanitizeSave(raw: Partial<ClashSave> | null | undefined): ClashSave {
  const def = createDefaultSave();
  if (!raw || typeof raw !== "object") return def;
  const validIds = new Set(allStickerIds());
  const ownedSet = new Set<string>(def.owned);
  if (Array.isArray(raw.owned)) {
    for (const id of raw.owned) {
      if (typeof id === "string" && validIds.has(id)) ownedSet.add(id);
    }
  }
  const validSlugs = new Set<string>(OPPONENT_SLUGS);
  const beaten: OpponentSlug[] = Array.isArray(raw.beaten)
    ? [...new Set(raw.beaten.filter((s): s is OpponentSlug => typeof s === "string" && validSlugs.has(s)))]
    : [];
  const packs: Record<PackTier, number> = {
    bronze: Math.max(0, Number(raw.packs?.bronze ?? def.packs.bronze) || 0),
    silver: Math.max(0, Number(raw.packs?.silver ?? 0) || 0),
    gold: Math.max(0, Number(raw.packs?.gold ?? 0) || 0),
    "new-gold": Math.max(0, Number(raw.packs?.["new-gold"] ?? 0) || 0),
  };
  const validDeck = Array.isArray(raw.deck)
    ? [...new Set(raw.deck.filter((n): n is number => typeof n === "number" && Boolean(CARDS[n]) && ownedSet.has(playerStickerId(n))))]
    : [];
  const deck = validDeck.length === 5 ? validDeck : bestOwnedDeck([...ownedSet]);
  return {
    owned: [...ownedSet],
    beaten,
    packs,
    stars: Math.max(0, Number(raw.stars) || 0),
    wins: Math.max(0, Number(raw.wins) || 0),
    losses: Math.max(0, Number(raw.losses) || 0),
    draws: Math.max(0, Number(raw.draws) || 0),
    streak: Math.max(0, Number(raw.streak) || 0),
    bestStreak: Math.max(0, Number(raw.bestStreak) || 0),
    lastDaily: typeof raw.lastDaily === "string" ? raw.lastDaily : null,
    claimedGames: Array.isArray(raw.claimedGames) ? [...new Set(raw.claimedGames.filter((g): g is string => typeof g === "string"))] : [],
    deck,
  };
}

export function bestOwnedDeck(ownedIds: readonly string[]): number[] {
  const ownedNums = SQUAD.filter((p) => ownedIds.includes(playerStickerId(p.num)))
    .sort((a, b) => cardFor(b.num).ovr - cardFor(a.num).ovr)
    .map((p) => p.num);
  const chosen: number[] = [];
  const want = [
    (p: SquadPlayer) => p.gk,
    (p: SquadPlayer) => p.pos === "DF",
    (p: SquadPlayer) => p.pos === "MF" || p.pos === "AM",
    (p: SquadPlayer) => p.pos === "FW",
  ];
  for (const pred of want) {
    const pick = ownedNums.find((n) => !chosen.includes(n) && pred(SQUAD.find((s) => s.num === n)!));
    if (pick !== undefined) chosen.push(pick);
  }
  for (const n of ownedNums) {
    if (chosen.length >= 5) break;
    if (!chosen.includes(n)) chosen.push(n);
  }
  return chosen.slice(0, 5);
}

export function startMatch(deckNums: readonly number[], rival: OpponentSlug, seed = Date.now()): MatchState {
  const cleanDeck = deckNums.filter((n) => Boolean(PLAYER_CLASH_CARDS[n])).slice(0, 5);
  const handNums = cleanDeck.length === 5 ? cleanDeck : [7, 16, 5, 10, 1];
  const seoulHand = handNums.map((n) => PLAYER_CLASH_CARDS[n]);
  const rivalHand = buildRivalDeck(rival, seed);
  return {
    rival,
    tier: AI_TIER[rival],
    round: 1,
    initiative: "seoul",
    seoulHand,
    rivalHand,
    seoulScore: 0,
    rivalScore: 0,
    seoulMargin: 0,
    roarAvailable: true,
    history: [],
    finished: false,
    winner: null,
    seed,
  };
}

export function chooseRivalStat(state: MatchState): StatKey {
  const rCard = state.rivalHand[state.round - 1];
  const ranked = [...STAT_KEYS].sort((a, b) => effectiveStat(rCard, b).total - effectiveStat(rCard, a).total);
  const rand = rng(seedFromString(`ai:${state.seed}:${state.round}:${state.rival}`));
  const roll = rand();
  if (state.tier === 1) {
    if (roll < 0.45) return ranked[0];
    if (roll < 0.8) return ranked[1];
    return ranked[2];
  }
  if (state.tier === 2) {
    if (roll < 0.68) return ranked[0];
    return ranked[1];
  }
  if (state.tier === 3) {
    if (roll < 0.86) return ranked[0];
    return ranked[1];
  }
  return ranked[0];
}

export function playRound(state: MatchState, chosenStat: StatKey | null, useRoar = false): RoundRecord {
  if (state.finished || state.round > 5) {
    throw new Error("Match is already finished");
  }
  const idx = state.round - 1;
  const seoulCard = state.seoulHand[idx];
  const rivalCard = state.rivalHand[idx];
  const chooser = state.initiative;
  const stat: StatKey = chooser === "seoul" ? (chosenStat ?? STAT_KEYS[0]) : chooseRivalStat(state);
  const roarUsed = Boolean(useRoar && state.roarAvailable);
  if (roarUsed) state.roarAvailable = false;

  const sEff = effectiveStat(seoulCard, stat, roarUsed);
  const rEff = effectiveStat(rivalCard, stat, false);

  let winner: RoundWinner = "draw";
  if (sEff.total > rEff.total) {
    winner = "seoul";
    state.seoulScore++;
    state.initiative = "seoul";
  } else if (rEff.total > sEff.total) {
    winner = "rival";
    state.rivalScore++;
    state.initiative = "rival";
  } else {
    state.initiative = chooser === "seoul" ? "rival" : "seoul";
  }

  state.seoulMargin += sEff.total - rEff.total;

  const rec: RoundRecord = {
    round: state.round,
    seoulCard,
    rivalCard,
    chooser,
    stat,
    seoulBase: sEff.base,
    rivalBase: rEff.base,
    seoulStyleBonus: sEff.styleBonus,
    rivalStyleBonus: rEff.styleBonus,
    seoulStyleName: sEff.styleName,
    rivalStyleName: rEff.styleName,
    roarUsed,
    seoulTotal: sEff.total,
    rivalTotal: rEff.total,
    winner,
  };
  state.history.push(rec);
  state.round++;

  if (state.round > 5) {
    state.finished = true;
    if (state.seoulScore > state.rivalScore) {
      state.winner = "seoul";
    } else if (state.rivalScore > state.seoulScore) {
      state.winner = "rival";
    } else if (state.seoulMargin > 0) {
      state.winner = "seoul";
    } else if (state.seoulMargin < 0) {
      state.winner = "rival";
    } else {
      state.winner = "draw";
    }
  }
  return rec;
}

export interface MatchReward {
  packEarned: PackTier | null;
  mascotUnlocked: OpponentSlug | null;
  starsEarned: number;
}

export function applyMatchOutcome(save: ClashSave, state: MatchState): MatchReward {
  if (!state.finished || !state.winner) {
    throw new Error("Cannot apply outcome of unfinished match");
  }
  let packEarned: PackTier | null = null;
  let mascotUnlocked: OpponentSlug | null = null;
  let starsEarned = 0;

  if (state.winner === "seoul") {
    save.wins++;
    save.streak++;
    if (save.streak > save.bestStreak) save.bestStreak = save.streak;
    packEarned = state.tier >= 4 ? "gold" : state.tier >= 2 ? "silver" : "bronze";
    save.packs[packEarned]++;
    starsEarned = state.tier >= 3 ? 3 : 2;
    save.stars += starsEarned;
    if (!save.beaten.includes(state.rival)) {
      save.beaten.push(state.rival);
    }
    const mId = rivalStickerId(state.rival);
    if (!save.owned.includes(mId)) {
      save.owned.push(mId);
      mascotUnlocked = state.rival;
    }
  } else if (state.winner === "draw") {
    save.draws++;
    packEarned = "bronze";
    save.packs.bronze++;
    starsEarned = 1;
    save.stars += starsEarned;
  } else {
    save.losses++;
    save.streak = 0;
    starsEarned = 1;
    save.stars += starsEarned;
  }
  return { packEarned, mascotUnlocked, starsEarned };
}

export function openPack(save: ClashSave, tier: PackTier, seed = Date.now()): PackPull[] {
  if (save.packs[tier] <= 0) return [];
  save.packs[tier]--;
  const rand = rng(seed);

  const count = tier === "bronze" ? 3 : tier === "silver" ? 4 : 5;
  const allPlayers = SQUAD.map((p) => ({ id: playerStickerId(p.num), ovr: cardFor(p.num).ovr, color: cardFor(p.num).color }));
  const silverPlusPlayers = allPlayers.filter((p) => p.ovr >= 64);
  const starPlayers = allPlayers.filter((p) => p.ovr >= 66);
  const allRivals = OPPONENT_SLUGS.map((s) => ({ id: rivalStickerId(s), slug: s }));
  const allIds = allStickerIds();

  const chosen = new Set<string>();
  const pulls: PackPull[] = [];

  const pushId = (id: string) => {
    chosen.add(id);
    const kind: StickerKind = id.startsWith("m-") ? "rival" : "player";
    const isNew = !save.owned.includes(id);
    let starsAwarded = 0;
    if (isNew) {
      save.owned.push(id);
    } else {
      starsAwarded = kind === "rival" ? 3 : 2;
      save.stars += starsAwarded;
    }
    let rarity: CardColor | "mascot" = "mascot";
    if (kind === "player") {
      const num = Number(id.slice(2));
      rarity = cardFor(num).color;
    }
    pulls.push({ stickerId: id, kind, isNew, starsAwarded, rarity });
  };

  const pickFrom = (pool: string[], preferUnowned: boolean): string => {
    const unchosen = pool.filter((id) => !chosen.has(id));
    const list = unchosen.length ? unchosen : pool;
    if (preferUnowned) {
      const missing = list.filter((id) => !save.owned.includes(id));
      if (missing.length) return missing[Math.floor(rand() * missing.length)];
    }
    return list[Math.floor(rand() * list.length)];
  };

  if (tier === "new-gold") {
    const missing = allIds.filter((id) => !save.owned.includes(id));
    const guaranteed = Math.min(2, missing.length);
    for (let i = 0; i < guaranteed; i++) {
      pushId(pickFrom(allIds, true));
    }
  } else if (tier === "gold") {
    pushId(pickFrom(starPlayers.map((p) => p.id), rand() < 0.75));
    pushId(pickFrom(allRivals.map((r) => r.id), rand() < 0.75));
  } else if (tier === "silver") {
    pushId(pickFrom(silverPlusPlayers.map((p) => p.id), rand() < 0.65));
  }

  while (pulls.length < count) {
    const roll = rand();
    if (roll < 0.24) {
      pushId(pickFrom(allRivals.map((r) => r.id), rand() < 0.55));
    } else if (roll < 0.52) {
      pushId(pickFrom(silverPlusPlayers.map((p) => p.id), rand() < 0.55));
    } else {
      pushId(pickFrom(allPlayers.map((p) => p.id), rand() < 0.6));
    }
  }
  return pulls;
}

export function craftNewPack(save: ClashSave): boolean {
  if (save.stars < STARS_FOR_NEW_PACK) return false;
  save.stars -= STARS_FOR_NEW_PACK;
  save.packs["new-gold"]++;
  return true;
}

export function claimDailyPack(save: ClashSave, todayYmd: string): boolean {
  if (save.lastDaily === todayYmd) return false;
  save.lastDaily = todayYmd;
  save.packs.silver++;
  return true;
}

export function syncCrossGameRewards(save: ClashSave, readKey: (key: string) => string | null): { gameId: string; tier: PackTier }[] {
  const newlyClaimed: { gameId: string; tier: PackTier }[] = [];
  for (const game of CROSS_GAMES) {
    if (save.claimedGames.includes(game.id)) continue;
    const played = game.keys.some((k) => {
      const val = readKey(k);
      return Boolean(val && val !== "{}" && val !== "[]");
    });
    if (played) {
      save.claimedGames.push(game.id);
      save.packs[game.tier]++;
      newlyClaimed.push({ gameId: game.id, tier: game.tier });
    }
  }
  return newlyClaimed;
}

export function totalPacks(save: ClashSave): number {
  return save.packs.bronze + save.packs.silver + save.packs.gold + save.packs["new-gold"];
}

export function localDateYmd(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
