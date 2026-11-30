// K League Clash TCG: true 90-minute goal-scoring Trading Card Game engine.
// Features 112 collectible cards (35 2026 Home Squad + 35 2026 Away Kit Alternates +
// 12 Era Legends & Mascot Icons + 6 Coach/Reporter/Supporters/Cheerleaders Spells +
// 8 Club Gear & Classic Retro Kit Item Spells + 16 K League 2 Rival Mascots),
// Energy (3->8), 3 Pitch Lanes, ATK/HP combat, TCG keywords (Rush, Wall, Dead Ball,
// Playmaker, Double Strike, Clean Sheet, Roar, Lucky Paw), Goal Pressure scoring,
// Deck Challenge Codes for PvP, and scarce Hyper (3.8%) / Secret (0.7%) mystery pack odds.
// Zero DOM dependencies so the headless verification suite runs directly in Node.

import { AI_TIER, OPPONENT_SLUGS, OPPONENTS, SQUAD, rng, seedFromString, type OpponentSlug, type SquadPlayer } from "../h2h/data";
import { cardFor, type CardColor, type FcCard, type FcPos } from "../h2h/ratings";
import { koTeam } from "../lib/teamNamesKo";

export type CardFinish = "base" | "foil" | "holo" | "hyper" | "secret";
export const FINISH_ORDER: readonly CardFinish[] = ["base", "foil", "holo", "hyper", "secret"] as const;
export const FINISH_RANK: Record<CardFinish, number> = { base: 0, foil: 1, holo: 2, hyper: 3, secret: 4 };

/** Small tactical bonus for rare holographic finishes (keeps gameplay fair & skill-driven). */
export const FINISH_ATK_BONUS: Record<CardFinish, number> = { base: 0, foil: 0, holo: 1, hyper: 1, secret: 2 };
export const FINISH_HP_BONUS: Record<CardFinish, number> = { base: 0, foil: 1, holo: 1, hyper: 2, secret: 2 };
export const FINISH_OVR_BONUS: Record<CardFinish, number> = { base: 0, foil: 1, holo: 3, hyper: 5, secret: 7 };

export type PackTier = "mystery" | "holo-box" | "hyper-vault";
export const PACK_TIERS: readonly PackTier[] = ["mystery", "holo-box", "hyper-vault"] as const;
export const PACK_COST: Record<PackTier, number> = { mystery: 40, "holo-box": 120, "hyper-vault": 280 };

export type CardKind = "player" | "away" | "rival" | "legend" | "supporter" | "item";
export type CardType = "unit" | "spell";
export type BattleRole = "FWD" | "MID" | "DEF" | "GK" | "MASCOT" | "STAFF" | "SUP" | "ITEM";
export type SynergyId = "founders" | "mokdong-icons" | "brazil-flair" | "squad-2026" | "mascot-pack" | "leoul-park";
export type SideId = "p1" | "p2";

export type KeywordId =
  | "rush"
  | "wall"
  | "dead-ball"
  | "playmaker"
  | "double-strike"
  | "clean-sheet"
  | "roar"
  | "lucky-paw";

export type SpellEffectId =
  | "coach-plan"
  | "aram-interview"
  | "nuevo-voice"
  | "guncheong-drums"
  | "leoul-girls-spark"
  | "cheer-captain-roar"
  | "roddys-drum"
  | "captains-band"
  | "leoul-shop"
  | "muffler-classic"
  | "muffler-leopard"
  | "kit-2015"
  | "kit-2022"
  | "kit-2024";

export interface CardTemplate {
  id: string;
  kind: CardKind;
  cardType: CardType;
  name: string;
  korean: string;
  sublabel: string;
  baseOvr: number;
  pos: FcPos;
  role: BattleRole;
  baseColor: CardColor;
  /** Energy cost to deploy or cast (1..5). */
  cost: number;
  /** Base Attack power (0 for Spell cards). */
  baseAtk: number;
  /** Base Defense / Stamina HP (0 for Spell cards). */
  baseHp: number;
  keywords: readonly KeywordId[];
  spellEffect?: SpellEffectId;
  synergies: readonly SynergyId[];
  accent: string;
  artPath: string;
  altArtPath?: string;
  thumbPath: string;
  era?: string;
  eraKo?: string;
  sublabelKo?: string;
  bio?: { en: string; pt: string; ko?: string };
  minFinish: CardFinish;
  serial?: string;
  num?: number;
  slug?: OpponentSlug;
  isGk?: boolean;
}

export interface ClashCard {
  id: string;
  templateId: string;
  kind: CardKind;
  cardType: CardType;
  finish: CardFinish;
  name: string;
  korean: string;
  sublabel: string;
  ovr: number;
  pos: FcPos;
  role: BattleRole;
  color: CardColor;
  cost: number;
  atk: number;
  hp: number;
  keywords: readonly KeywordId[];
  spellEffect?: SpellEffectId;
  synergies: readonly SynergyId[];
  accent: string;
  artPath: string;
  thumbPath: string;
  era?: string;
  eraKo?: string;
  sublabelKo?: string;
  bio?: { en: string; pt: string; ko?: string };
  serial?: string;
  num?: number;
  slug?: OpponentSlug;
  isGk?: boolean;
}

export interface CollectionEntry {
  finish: CardFinish;
  copies: number;
}

export interface CrossGameDef {
  id: string;
  keys: readonly string[];
  tier: PackTier;
}

export const CROSS_GAMES: readonly CrossGameDef[] = [
  { id: "penalty-party", keys: ["pp-best-v1", "pp-cards-v1"], tier: "mystery" },
  { id: "dribble-dash", keys: ["dd-save-v1"], tier: "mystery" },
  { id: "balloon-battle", keys: ["bb-save-v1"], tier: "holo-box" },
  { id: "head-to-head", keys: ["h2h-save-v1"], tier: "holo-box" },
  { id: "mascot-kart", keys: ["kart-save-v1"], tier: "holo-box" },
  { id: "seoul-song", keys: ["seoul-song-v1"], tier: "mystery" },
  { id: "take-five", keys: ["take5-v1"], tier: "holo-box" },
  { id: "paw-hunt", keys: ["paw-hunt-v1"], tier: "holo-box" },
  { id: "clap-for-seoul", keys: ["clap-v1"], tier: "mystery" },
  { id: "yut-nori", keys: ["yut-fc-v2"], tier: "holo-box" },
  { id: "tifo-master", keys: ["tifo-master-v1", "tifo-card-check-v1"], tier: "holo-box" },
  { id: "defend-mokdong", keys: ["defend-mokdong-v1"], tier: "holo-box" },
  { id: "quiz-night", keys: ["quiz-night-v1"], tier: "mystery" },
  { id: "keepy-uppy", keys: ["keepy-uppy-v1"], tier: "mystery" },
] as const;

export const DECK_SIZE = 10;
export const START_HAND_SIZE = 4;
export const MAX_HAND_SIZE = 6;
export const TOTAL_ROUNDS = 6; // 15', 30', 45', 60', 75', 90'
export const GOAL_THRESHOLD = 10; // Every 10 Goal Pressure beats the keeper for a GOAL!
export const PITY_THRESHOLD = 25; // Hard Hyper/Secret pity after 24 dry packs
export const TURN_MINUTES = [15, 30, 45, 60, 75, 90] as const;

export const STARTER_CARD_IDS: readonly string[] = [
  "p-1",
  "p-5",
  "p-6",
  "p-7",
  "p-10",
  "p-13",
  "p-16",
  "p-20",
  "p-30",
  "p-90",
  "c-kim-do-gyun",
  "c-reporter-aram",
] as const;

export interface ClashSave {
  collection: Record<string, CollectionEntry>;
  beaten: OpponentSlug[];
  packs: Record<PackTier, number>;
  coins: number;
  pityCounter: number;
  packsOpened: number;
  wins: number;
  losses: number;
  draws: number;
  streak: number;
  bestStreak: number;
  totalGoals: number;
  bestMatchGoals: number;
  lastDaily: string | null;
  claimedGames: string[];
  deck: string[];
}

export interface PackPull {
  templateId: string;
  card: ClashCard;
  finish: CardFinish;
  isNewCard: boolean;
  isFinishUpgrade: boolean;
  previousFinish: CardFinish | null;
  coinsAwarded: number;
  slotIndex: number;
}

export interface BoardUnit {
  uid: number;
  card: ClashCard;
  lane: 0 | 1 | 2;
  atk: number;
  tempAtk: number;
  hp: number;
  maxHp: number;
  attacksLeft: number;
  shield: boolean; // Blocks first instance of damage completely
  summonedTurn: number;
}

export interface GoalLog {
  minute: number;
  side: SideId;
  scorer: string;
  cardId: string;
}

export interface SideState {
  id: SideId;
  name: string;
  avatarPath: string;
  accent: string;
  energy: number;
  maxEnergy: number;
  goals: number;
  goalPressure: number; // 0..GOAL_THRESHOLD-1; every GOAL_THRESHOLD scores a Goal!
  goalShield: number; // Extra keeper resistance added by Clean Sheet / Spells
  hand: ClashCard[];
  deck: ClashCard[];
  discard: ClashCard[];
  lanes: [BoardUnit | null, BoardUnit | null, BoardUnit | null];
  synergies: SynergyId[];
  nextUnitRushBuff: boolean;
  nextUnitAtkBuff: number;
}

export interface BattleLogEntry {
  minute: number;
  side: SideId;
  kind: "deploy" | "spell" | "clash" | "shot" | "goal" | "turn";
  text: string;
}

export interface TcgMatchState {
  mode: "ai" | "local-pvp" | "online-pvp" | "challenge-deck";
  rivalSlug: OpponentSlug | null;
  aiTier: 1 | 2 | 3 | 4;
  round: number; // 1..6 (15' to 90')
  activeSide: SideId;
  p1: SideState;
  p2: SideState;
  goalLog: GoalLog[];
  battleLog: BattleLogEntry[];
  finished: boolean;
  winner: SideId | "draw" | null;
  seed: number;
  nextUid: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function playerCardId(num: number): string {
  return `p-${num}`;
}

export function awayPlayerCardId(num: number): string {
  return `pa-${num}`;
}

export function rivalCardId(slug: OpponentSlug): string {
  return `m-${slug}`;
}

function posToRole(pos: FcPos): BattleRole {
  if (pos === "GK") return "GK";
  if (pos === "CB" || pos === "LB" || pos === "RB" || pos === "LWB" || pos === "RWB") return "DEF";
  if (pos === "CDM" || pos === "CM" || pos === "CAM" || pos === "LM" || pos === "RM") return "MID";
  return "FWD";
}

function buildPlayerTemplate(p: SquadPlayer): CardTemplate {
  const c: FcCard = cardFor(p.num);
  const role = posToRole(c.pos);
  const syn: SynergyId[] = ["squad-2026"];
  if (p.nationality === "Brazil") syn.push("brazil-flair");

  // Derive authentic balanced TCG Cost (1-5), ATK, HP & Keywords from each player's real FC profile!
  const cost = c.ovr >= 70 ? 4 : c.ovr >= 65 ? 3 : c.ovr >= 60 ? 2 : 1;
  let baseAtk: number;
  let baseHp: number;
  const keywords: KeywordId[] = [];

  if (role === "GK") {
    baseAtk = clamp(Math.round((c.ovr - 44) / 6), 2, 5);
    baseHp = clamp(Math.round((c.ovr - 36) / 4.5), 5, 10);
    keywords.push("wall", "clean-sheet");
  } else if (role === "DEF") {
    baseAtk = clamp(Math.round((c.ovr - 42) / 5.5), 3, 6);
    baseHp = clamp(Math.round((c.ovr - 38) / 4.6), 4, 9);
    keywords.push("wall");
    if (c.styles.includes("Pinged Pass") || c.styles.includes("Long Ball Pass")) keywords.push("playmaker");
  } else if (role === "MID") {
    baseAtk = clamp(Math.round((c.ovr - 40) / 5.0), 3, 7);
    baseHp = clamp(Math.round((c.ovr - 42) / 5.2), 3, 7);
    if (c.styles.some((s) => s.includes("Pass") || s === "Technical")) keywords.push("playmaker");
    if (c.styles.includes("Dead Ball")) keywords.push("dead-ball");
    if (c.styles.includes("Rapid") || c.styles.includes("Quick Step")) keywords.push("rush");
    if (keywords.length === 0) keywords.push("playmaker");
  } else {
    baseAtk = clamp(Math.round((c.ovr - 36) / 4.6), 4, 9);
    baseHp = clamp(Math.round((c.ovr - 44) / 5.4), 3, 7);
    if (c.styles.includes("Rapid") || c.styles.includes("Quick Step")) keywords.push("rush");
    if (c.styles.includes("Dead Ball") || c.styles.includes("Power Shot") || c.styles.includes("Finesse Shot")) {
      keywords.push("dead-ball");
    }
    if (c.styles.includes("Power Header") && c.ovr >= 68) keywords.push("double-strike");
    if (keywords.length === 0) keywords.push("rush");
  }

  return {
    id: playerCardId(p.num),
    kind: "player",
    cardType: "unit",
    name: p.en,
    korean: p.ko,
    sublabel: `#${p.num} · ${c.pos}`,
    baseOvr: c.ovr,
    pos: c.pos,
    role,
    baseColor: c.color,
    cost,
    baseAtk,
    baseHp,
    keywords: keywords.slice(0, 2),
    synergies: syn,
    accent: "#0B1752",
    artPath: `h2h/stickers/${p.num}-home.webp`,
    thumbPath: `h2h/heads/${p.num}.webp`,
    era: "2026 · Home Navy Kit",
    eraKo: "2026 · 홈 네이비 유니폼",
    sublabelKo: `#${p.num} · ${c.pos}`,
    minFinish: "base",
    num: p.num,
    isGk: Boolean(c.gk),
  };
}

/** 2026 Away White Kit Alternate version for every squad player — distinct road-warrior stat/keyword twist! */
function buildAwayPlayerTemplate(p: SquadPlayer): CardTemplate {
  const home = buildPlayerTemplate(p);
  const awayKeywords: KeywordId[] = [...home.keywords];
  let baseAtk = home.baseAtk;
  let baseHp = home.baseHp;
  if (home.role === "GK") {
    baseAtk = Math.min(6, baseAtk + 1);
    if (!awayKeywords.includes("playmaker")) awayKeywords[1] = "playmaker";
  } else if (home.role === "DEF") {
    baseAtk = Math.min(7, baseAtk + 1);
    baseHp = Math.max(3, baseHp - 1);
    if (!awayKeywords.includes("clean-sheet")) awayKeywords[1] = "clean-sheet";
  } else if (home.role === "MID") {
    baseAtk = Math.min(8, baseAtk + 1);
    baseHp = Math.max(3, baseHp - 1);
    if (!awayKeywords.includes("rush")) awayKeywords[0] = "rush";
  } else {
    baseAtk = Math.min(10, baseAtk + 1);
    baseHp = Math.max(2, baseHp - 1);
    if (!awayKeywords.includes("dead-ball")) awayKeywords[1] = "dead-ball";
  }

  return {
    ...home,
    id: awayPlayerCardId(p.num),
    kind: "away",
    name: `${p.en} (Away)`,
    korean: `${p.ko} (원정)`,
    sublabel: `#${p.num} · AWAY ${home.pos}`,
    sublabelKo: `#${p.num} · 원정 ${home.pos}`,
    baseAtk,
    baseHp,
    keywords: [...new Set(awayKeywords)].slice(0, 2),
    accent: "#113EAE",
    artPath: `h2h/stickers/${p.num}-away.webp`,
    era: "2026 · Away White Road Kit",
    eraKo: "2026 · 원정 화이트 유니폼",
  };
}

function buildRivalTemplate(slug: OpponentSlug): CardTemplate {
  const opp = OPPONENTS[slug];
  const tier = AI_TIER[slug];
  const ovr = 63 + tier * 2;
  const cost = tier === 4 ? 4 : tier === 3 ? 3 : 2;
  const baseAtk = 4 + tier;
  const baseHp = 4 + tier;
  const kw: KeywordId[] = tier === 4 ? ["rush", "dead-ball"] : tier === 3 ? ["rush"] : tier === 2 ? ["wall"] : ["playmaker"];
  const clubKo = koTeam(opp.club, "full");
  return {
    id: rivalCardId(slug),
    kind: "rival",
    cardType: "unit",
    name: opp.name,
    korean: opp.korean,
    sublabel: opp.club,
    sublabelKo: clubKo,
    bio: {
      en: opp.fact.en,
      pt: opp.fact.pt,
      ko: `${clubKo}의 공식 마스코트 ${opp.korean}. K리그2 2026시즌 솔로 리그에서 맞붙는 라이벌 카드입니다.`,
    },
    baseOvr: ovr,
    pos: tier >= 3 ? "ST" : "CM",
    role: "MASCOT",
    baseColor: tier === 4 ? "gold" : tier >= 2 ? "silver" : "bronze",
    cost,
    baseAtk,
    baseHp,
    keywords: kw,
    synergies: ["mascot-pack"],
    accent: opp.color,
    artPath: `h2h/mascot-heads/${slug}.webp`,
    thumbPath: `h2h/mascot-heads/${slug}.webp`,
    minFinish: "base",
    slug,
  };
}

/** 12 Exclusive Club Legends — 10 Historic Era Icons (2015–2024) + Leoul & Lenyang Mascot Icons! */
const LEGEND_TEMPLATES: readonly CardTemplate[] = [
  {
    id: "l-joo-min-kyu",
    kind: "legend",
    cardType: "unit",
    name: "Joo Min-kyu",
    korean: "주민규",
    sublabel: "#18 · 2015 LEGEND ST",
    baseOvr: 80,
    pos: "ST",
    role: "FWD",
    baseColor: "gold",
    cost: 4,
    baseAtk: 8,
    baseHp: 6,
    keywords: ["double-strike", "dead-ball"],
    synergies: ["founders"],
    accent: "#B38259",
    artPath: "clash/legends/joo-min-kyu-2015.webp",
    thumbPath: "clash/legends/joo-min-kyu-2015.webp",
    era: "2015 · Wild Leoul Inaugural Kit",
    eraKo: "2015 · 창단 와일드 레울 유니폼",
    sublabelKo: "#18 · 2015 레전드 FW",
    bio: {
      en: "Seoul E-Land FC's all-time top goalscorer (39+ goals in 75 matches), wearing the iconic 2015 all-over leopard-spot inaugural home kit.",
      pt: "Maior artilheiro da história do Seoul E-Land FC (39+ gols em 75 jogos), vestindo a lendária camisa inaugural de estampa de leopardo de 2015.",
      ko: "서울 이랜드 FC 역대 최다 득점자(75경기 39골 이상). 2015년 창단 첫 해 표범 무늬 '와일드 레울' 유니폼 버전입니다.",
    },
    minFinish: "hyper",
    serial: "01/12",
    num: 18,
  },
  {
    id: "l-kim-young-kwang",
    kind: "legend",
    cardType: "unit",
    name: "Kim Young-kwang",
    korean: "김영광 · 글로리",
    sublabel: "#1 · 2018 LEGEND GK",
    baseOvr: 80,
    pos: "GK",
    role: "GK",
    baseColor: "gold",
    cost: 4,
    baseAtk: 5,
    baseHp: 10,
    keywords: ["wall", "clean-sheet"],
    synergies: ["founders"],
    accent: "#eab308",
    artPath: "clash/legends/kim-young-kwang-2018.webp",
    thumbPath: "clash/legends/kim-young-kwang-2018.webp",
    era: "2018-19 · Checkered Gold GK Captain",
    eraKo: "2018-19 · 황금 체크 주장 GK",
    sublabelKo: "#1 · 2018 레전드 GK",
    bio: {
      en: "Club all-time appearances leader (187 matches, 2015-2019), captain and 2018 K League 2 Best XI goalkeeper, in the golden checkered keeper shirt.",
      pt: "Recordista histórico de jogos pelo clube (187 partidas, 2015-2019), capitão e goleiro da Seleção da K League 2 de 2018, com a camisa quadriculada dourada.",
      ko: "구단 역대 최다 출전(187경기, 2015-2019) 주장이자 2018 K리그2 베스트11 골키퍼. 황금 체크 골키퍼 유니폼 버전입니다.",
    },
    minFinish: "hyper",
    serial: "02/12",
    num: 1,
    isGk: true,
  },
  {
    id: "l-tarabai",
    kind: "legend",
    cardType: "unit",
    name: "Edison Tarabai",
    korean: "타라바이",
    sublabel: "#11 · 2016 LEGEND FW",
    baseOvr: 79,
    pos: "ST",
    role: "FWD",
    baseColor: "gold",
    cost: 4,
    baseAtk: 8,
    baseHp: 5,
    keywords: ["rush", "dead-ball"],
    synergies: ["founders", "brazil-flair"],
    accent: "#B38259",
    artPath: "clash/legends/tarabai-2016.webp",
    thumbPath: "clash/legends/tarabai-2016.webp",
    era: "2016 · New Balance Leopard Panel Kit",
    eraKo: "2016 · 뉴발란스 표범 패널 유니폼",
    sublabelKo: "#11 · 2016 레전드 FW",
    bio: {
      en: "Seoul E-Land's all-time top foreign scorer (33 goals in 76 games, 2015-16) in the 2016 gold leopard-panel New Balance shirt.",
      pt: "Maior artilheiro estrangeiro da história do Seoul E-Land (33 gols em 76 jogos, 2015-16) com o manto New Balance de 2016 com painéis de leopardo.",
      ko: "서울 이랜드 역대 외국인 최다 득점자(76경기 33골, 2015-16). 2016년 뉴발란스 표범 패널 유니폼 버전입니다.",
    },
    minFinish: "hyper",
    serial: "03/12",
    num: 11,
  },
  {
    id: "l-kim-jae-sung",
    kind: "legend",
    cardType: "unit",
    name: "Kim Jae-sung",
    korean: "김재성",
    sublabel: "#7 · 2015 FIRST CAPTAIN",
    baseOvr: 78,
    pos: "CM",
    role: "MID",
    baseColor: "gold",
    cost: 3,
    baseAtk: 6,
    baseHp: 6,
    keywords: ["playmaker", "dead-ball"],
    synergies: ["founders"],
    accent: "#B38259",
    artPath: "clash/legends/kim-jae-sung-2015.webp",
    thumbPath: "clash/legends/kim-jae-sung-2015.webp",
    era: "2015 · Inaugural Captain Wild Leoul",
    eraKo: "2015 · 초대 주장 와일드 레울",
    sublabelKo: "#7 · 2015 초대 주장",
    bio: {
      en: "Seoul E-Land's inaugural 2015 Club Captain, 2010 World Cup midfielder, and assist pioneer in the first-ever leopard-print kit.",
      pt: "Primeiro capitão da história do Seoul E-Land em 2015, meio-campista da Copa de 2010 e líder de assistências, vestindo a camisa inaugural de leopardo.",
      ko: "2015년 창단 초대 주장이자 2010 월드컵 미드필더. 구단 첫 표범 무늬 유니폼과 주장 완장을 착용한 카드입니다.",
    },
    minFinish: "hyper",
    serial: "04/12",
    num: 7,
  },
  {
    id: "l-cho-won-hee",
    kind: "legend",
    cardType: "unit",
    name: "Cho Won-hee",
    korean: "조원희",
    sublabel: "#4 · 2015 ICON CDM",
    baseOvr: 78,
    pos: "CDM",
    role: "DEF",
    baseColor: "gold",
    cost: 3,
    baseAtk: 5,
    baseHp: 8,
    keywords: ["wall", "roar"],
    synergies: ["founders"],
    accent: "#113EAE",
    artPath: "clash/legends/cho-won-hee-2015.webp",
    thumbPath: "clash/legends/cho-won-hee-2015.webp",
    era: "2015 · 2nd-Half Classic NB Kit",
    eraKo: "2015 · 후반기 클래식 NB 유니폼",
    sublabelKo: "#4 · 2015 레전드 CDM",
    bio: {
      en: "Inaugural 2015 marquee signing and former Premier League & 2006 World Cup midfielder in New Balance's clean late-2015 navy & gold kit.",
      pt: "Contratação de peso da estreia em 2015, ex-Premier League e Copa de 2006, com o clássico uniforme New Balance azul-marinho e dourado de 2015.",
      ko: "2015 창단 멤버이자 전 프리미어리그·2006 월드컵 국가대표 미드필더. 2015년 후반기 클래식 뉴발란스 유니폼 버전입니다.",
    },
    minFinish: "hyper",
    serial: "05/12",
    num: 4,
  },
  {
    id: "l-jeon-min-gwang",
    kind: "legend",
    cardType: "unit",
    name: "Jeon Min-gwang",
    korean: "전민광",
    sublabel: "#22 · 2017 LEGEND CB",
    baseOvr: 78,
    pos: "CB",
    role: "DEF",
    baseColor: "gold",
    cost: 3,
    baseAtk: 5,
    baseHp: 9,
    keywords: ["wall", "clean-sheet"],
    synergies: ["founders"],
    accent: "#B38259",
    artPath: "clash/legends/jeon-min-gwang-2017.webp",
    thumbPath: "clash/legends/jeon-min-gwang-2017.webp",
    era: "2017 · Blended Leopard Home Kit",
    eraKo: "2017 · 숄더 표범 홈 유니폼",
    sublabelKo: "#22 · 2017 레전드 CB",
    bio: {
      en: "2015 draft pick who made 107 club appearances (2015-2018) and anchored the backline in the 2017 gold leopard-shoulder New Balance jersey.",
      pt: "Revelado no draft de 2015 com 107 jogos pelo clube (2015-2018), paredão na zaga com a camisa New Balance de 2017 de ombros de leopardo.",
      ko: "2015년 입단 후 107경기(2015-2018)를 지키며 수비 중심을 맡았던 센터백. 2017년 홈 유니폼 버전입니다.",
    },
    minFinish: "hyper",
    serial: "06/12",
    num: 22,
  },
  {
    id: "l-leandro",
    kind: "legend",
    cardType: "unit",
    name: "Leandro Ribeiro",
    korean: "레안드로",
    sublabel: "#70 · 2020 BEST XI LW",
    baseOvr: 79,
    pos: "LW",
    role: "FWD",
    baseColor: "gold",
    cost: 4,
    baseAtk: 8,
    baseHp: 5,
    keywords: ["rush", "double-strike"],
    synergies: ["mokdong-icons", "brazil-flair"],
    accent: "#38bdf8",
    artPath: "clash/legends/leandro-2020.webp",
    thumbPath: "clash/legends/leandro-2020.webp",
    era: "2020 · Wild Leoul Reboot Kit",
    eraKo: "2020 · 와일드 레울 리부트 유니폼",
    sublabelKo: "#70 · 2020 베스트11 LW",
    bio: {
      en: "Club-record signing and 2020 K League 2 Best XI electric winger (10 goals, 9 assists) in the beloved 2020 leopard-chest reboot uniform.",
      pt: "Contratação recorde do clube e destaque da Seleção da K League 2 em 2020 (10 gols e 9 assistências), vestindo o uniforme de 2020 com o leopardo no peito.",
      ko: "2020 K리그2 베스트11에 선정된 폭발적 윙어(10골 9도움). 2020년 표범 리부트 유니폼 버전입니다.",
    },
    minFinish: "hyper",
    serial: "07/12",
    num: 70,
  },
  {
    id: "l-cadenazzi",
    kind: "legend",
    cardType: "unit",
    name: "Felipe Cadenazzi",
    korean: "까데나시",
    sublabel: "#9 · 2022 MOKDONG ST",
    baseOvr: 78,
    pos: "ST",
    role: "FWD",
    baseColor: "gold",
    cost: 4,
    baseAtk: 8,
    baseHp: 7,
    keywords: ["dead-ball", "wall"],
    synergies: ["mokdong-icons"],
    accent: "#38bdf8",
    artPath: "clash/legends/cadenazzi-2022.webp",
    thumbPath: "clash/legends/cadenazzi-2022.webp",
    era: "2022 · Mokdong Debut Polo Collar",
    eraKo: "2022 · 목동 개장 화이트 카라",
    sublabelKo: "#9 · 2022 목동 FW",
    bio: {
      en: "Towering Argentine #9 who led the line during Seoul E-Land's first season at Mokdong Stadium in 2022, sporting the white polo-collar leopard kit.",
      pt: "Centroavante argentino #9 que liderou o ataque na estreia em Mokdong em 2022, com a elegante camisa de gola polo branca.",
      ko: "2022년 목동종합운동장 개장 첫 시즌 최전방을 이끈 아르헨티나 스트라이커. 화이트 카라 원정 유니폼 버전입니다.",
    },
    minFinish: "hyper",
    serial: "08/12",
    num: 9,
  },
  {
    id: "l-byun-kyung-jun",
    kind: "legend",
    cardType: "unit",
    name: "Byun Kyung-jun",
    korean: "변경준 · Change Jun",
    sublabel: "#16 · 2023 ICON LW",
    baseOvr: 78,
    pos: "LW",
    role: "FWD",
    baseColor: "gold",
    cost: 3,
    baseAtk: 7,
    baseHp: 5,
    keywords: ["rush", "playmaker"],
    synergies: ["mokdong-icons"],
    accent: "#f97316",
    artPath: "clash/legends/byun-kyung-jun-2023.webp",
    thumbPath: "clash/legends/byun-kyung-jun-2023.webp",
    era: "2023 · Han River Bridge Stripes Kit",
    eraKo: "2023 · 한강 다리 스트라이프 유니폼",
    sublabelKo: "#16 · 2023 아이콘 LW",
    bio: {
      en: "Fan-favorite 'Change Jun' (118+ appearances, 25 goals, 2023-26) in the 2023 vertical leopard-stripe kit inspired by Seoul's Han River bridges.",
      pt: "Xodó da torcida 'Change Jun' (118+ jogos e 25 gols, 2023-26), com a camisa de listras verticais de 2023 inspirada nas pontes do Rio Han.",
      ko: "팬들의 사랑을 받는 '체인지 준'(118경기 이상, 25골). 서울 한강 다리에서 영감을 받은 2023 스트라이프 유니폼 버전입니다.",
    },
    minFinish: "hyper",
    serial: "09/12",
    num: 16,
  },
  {
    id: "l-eduvie-ikoba",
    kind: "legend",
    cardType: "unit",
    name: "Eduvie Ikoba",
    korean: "이코바",
    sublabel: "#9 · 2024 ROUND 12 MVP",
    baseOvr: 79,
    pos: "ST",
    role: "FWD",
    baseColor: "gold",
    cost: 4,
    baseAtk: 8,
    baseHp: 7,
    keywords: ["double-strike", "dead-ball"],
    synergies: ["mokdong-icons"],
    accent: "#B38259",
    artPath: "clash/legends/eduvie-ikoba-2024.webp",
    thumbPath: "clash/legends/eduvie-ikoba-2024.webp",
    era: "2024 · 10th-Anniversary Home Kit",
    eraKo: "2024 · 창단 10주년 홈 유니폼",
    sublabelKo: "#9 · 2024 12R MVP",
    bio: {
      en: "6'4\" American striker (#9) who bagged 6 goals and 2 assists in 17 matches during the 2024 10th-anniversary campaign, winning Round 12 MVP with a brace that sealed Seoul E-Land's historic 100th K League win.",
      pt: "Atacante americano de 1,93m (#9) que marcou 6 gols e 2 assistências em 17 jogos na temporada do 10º aniversário em 2024, eleito MVP da Rodada 12 com dois gols na histórica 100ª vitória do clube na K League.",
      ko: "2024 창단 10주년 시즌 17경기 6골 2도움을 기록한 장신(193cm) 미국인 공격수(#9). 천안 원정 멀티골로 12라운드 MVP와 구단 통산 100승을 이끌었습니다.",
    },
    minFinish: "hyper",
    serial: "10/12",
    num: 9,
  },
  {
    id: "s-leoul",
    kind: "legend",
    cardType: "unit",
    name: "Leoul · King of Mokdong",
    korean: "레울 · 목동의 왕",
    sublabel: "ICON · MASCOT",
    baseOvr: 79,
    pos: "ST",
    role: "MASCOT",
    baseColor: "gold",
    cost: 4,
    baseAtk: 7,
    baseHp: 7,
    keywords: ["roar", "rush"],
    synergies: ["mokdong-icons", "mascot-pack"],
    accent: "#B38259",
    artPath: "leoul-celebrate.webp",
    thumbPath: "leoul-ready.webp",
    era: "2026 · Mokdong Crown Edition",
    eraKo: "2026 · 목동의 왕 에디션",
    sublabelKo: "아이콘 · 마스코트",
    bio: {
      en: "Seoul E-Land FC's royal leopard mascot. Enters the pitch with a stadium Roar that damages every enemy defender!",
      pt: "O leopardo mascote do Seoul E-Land FC. Entra em campo com um Rugido que atinge todos os defensores rivais!",
      ko: "서울 이랜드 FC의 대표 표범 마스코트 레울. 배치 즉시 포효로 상대 수비수 전원에게 2 피해를 줍니다.",
    },
    minFinish: "hyper",
    serial: "11/12",
  },
  {
    id: "s-lenyang",
    kind: "legend",
    cardType: "unit",
    name: "Lenyang · Starry Charm",
    korean: "레냥 · 별빛 마스코트",
    sublabel: "ICON · MASCOT",
    baseOvr: 78,
    pos: "CAM",
    role: "MASCOT",
    baseColor: "gold",
    cost: 3,
    baseAtk: 6,
    baseHp: 6,
    keywords: ["lucky-paw", "playmaker"],
    synergies: ["mokdong-icons", "mascot-pack"],
    accent: "#113EAE",
    artPath: "lenyang-starry.webp",
    thumbPath: "lenyang-ready.webp",
    era: "2026 · Starry Mokdong Edition",
    eraKo: "2026 · 별빛 목동 에디션",
    sublabelKo: "아이콘 · 마스코트",
    bio: {
      en: "Leoul's mischievous kitten sidekick. Draws a bonus card, adds +1 Energy, and boosts teammates on deploy!",
      pt: "A mascote felina parceira do Leoul. Compra carta extra, gera +1 de Energia e fortalece companheiros ao entrar!",
      ko: "레울의 장난꾸러기 파트너 레냥. 배치 시 카드 1장을 뽑고 에너지 +1⚡을 얻으며 동료를 강화합니다.",
    },
    minFinish: "hyper",
    serial: "12/12",
  },
];

/** 6 Matchday Action / Supporter SPELL Cards: Head Coach, Seoul E-Land Reporter, NUEVO, Guncheong, Leoul Girls & Leader! */
const SUPPORTER_TEMPLATES: readonly CardTemplate[] = [
  {
    id: "c-kim-do-gyun",
    kind: "supporter",
    cardType: "spell",
    name: "Kim Do-gyun · Head Coach",
    korean: "김도균 감독",
    sublabel: "COACH SPELL · 2⚡",
    sublabelKo: "감독 스펠 · 2⚡",
    baseOvr: 76,
    pos: "CAM",
    role: "STAFF",
    baseColor: "gold",
    cost: 2,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "coach-plan",
    synergies: ["leoul-park", "squad-2026"],
    accent: "#0B1752",
    artPath: "clash/club/kim-do-gyun-coach.webp",
    thumbPath: "clash/club/kim-do-gyun-coach.webp",
    era: "2024-26 · Touchline Architect",
    eraKo: "2024-26 · 터치라인 지략가",
    bio: {
      en: "Seoul E-Land FC head coach since Dec 2023. Cast to draw 2 cards and rally every friendly player on the pitch with +2 ATK / +2 HP!",
      pt: "Técnico do Seoul E-Land FC desde dez/2023. Jogue para comprar 2 cartas e dar +2 ATQ / +2 DEF a todo seu time em campo!",
      ko: "2023년 12월 부임한 서울 이랜드 FC 감독. 발동 시 카드 2장을 뽑고 그라운드의 모든 아군 선수에게 공격력 +2 / 체력 +2를 부여합니다.",
    },
    minFinish: "base",
    serial: "S1/06",
  },
  {
    id: "c-reporter-aram",
    kind: "supporter",
    cardType: "spell",
    name: "Seoul E-Land Reporter",
    korean: "서울 이랜드 리포터",
    sublabel: "PRESS SPELL · 1⚡",
    sublabelKo: "리포터 스펠 · 1⚡",
    baseOvr: 75,
    pos: "CM",
    role: "STAFF",
    baseColor: "gold",
    cost: 1,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "aram-interview",
    synergies: ["leoul-park", "squad-2026"],
    accent: "#113EAE",
    artPath: "clash/club/reporter-jo-aram.webp",
    thumbPath: "clash/club/reporter-jo-aram.webp",
    era: "2026 · Pitchside Reporter",
    eraKo: "2026 · 구단 현장 리포터",
    bio: {
      en: "Seoul E-Land FC's pitchside club reporter holding the matchday mic and Leoul plush. Cast to draw 2 cards and give your next player Rush and +2 ATK!",
      pt: "A repórter oficial de campo do Seoul E-Land FC com microfone do clube e chaveiro do Leoul. Compre 2 cartas e dê Ímpeto e +2 ATQ ao próximo jogador!",
      ko: "서울 이랜드 마이크와 레울 인형을 들고 현장을 누비는 구단 리포터. 발동 시 카드 2장을 뽑고 다음 배치 선수에게 돌파(즉시 공격)와 공격력 +2를 부여합니다.",
    },
    minFinish: "base",
    serial: "S2/06",
  },
  {
    id: "c-nuevo",
    kind: "supporter",
    cardType: "spell",
    name: "NUEVO Supporters",
    korean: "누에보 · E3 서포터즈",
    sublabel: "STAND SPELL · 2⚡",
    sublabelKo: "응원석 스펠 · 2⚡",
    baseOvr: 75,
    pos: "CM",
    role: "SUP",
    baseColor: "gold",
    cost: 2,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "nuevo-voice",
    synergies: ["leoul-park"],
    accent: "#113EAE",
    artPath: "clash/club/supporters-nuevo.webp",
    thumbPath: "clash/club/supporters-nuevo.webp",
    era: "Est. 2018 · Section E3 Voice",
    eraKo: "2018 창단 · E3구역 서포터즈",
    bio: {
      en: "Founded in 2018 in Section E3, NUEVO lifts the entire attack: all friendly players gain +3 ATK this turn plus +4 direct Goal Pressure!",
      pt: "Fundada em 2018 no Setor E3, a NUEVO inflama o ataque: todo o time ganha +3 ATQ neste turno e +4 de Pressão de Gol direta!",
      ko: "2018년 E3구역에서 출발한 서포터즈 누에보. 이번 턴 모든 아군 선수에게 공격력 +3과 슈팅 압박 +4를 더합니다.",
    },
    minFinish: "base",
    serial: "S3/06",
  },
  {
    id: "c-guncheong",
    kind: "supporter",
    cardType: "spell",
    name: "Guncheong Drum Corps",
    korean: "군청 · 울트라마린",
    sublabel: "ULTRA SPELL · 2⚡",
    sublabelKo: "울트라스 스펠 · 2⚡",
    baseOvr: 76,
    pos: "CDM",
    role: "SUP",
    baseColor: "gold",
    cost: 2,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "guncheong-drums",
    synergies: ["leoul-park"],
    accent: "#0B1752",
    artPath: "clash/club/supporters-guncheong.webp",
    thumbPath: "clash/club/supporters-guncheong.webp",
    era: "Est. 2023 · E3 & S Drum Ultras",
    eraKo: "2023 창단 · 울트라마린 응원단",
    bio: {
      en: "Named for the club's ultramarine navy (군청), their booming drums blast ALL rival pitch units for 3 damage and fortify your team +2 HP!",
      pt: "Batizada pelo azul-marinho profundo (군청), sua bateria causa 3 de dano em TODOS os rivais em campo e dá +2 DEF ao seu time!",
      ko: "구단 상징색 울트라마린에서 이름을 딴 서포터즈 군청. 상대 그라운드 전원에게 3 피해를 주고 아군 체력 +2와 골 방어막을 세웁니다.",
    },
    minFinish: "base",
    serial: "S4/06",
  },
  {
    id: "c-leoul-girls",
    kind: "supporter",
    cardType: "spell",
    name: "Leoul Girls Cheerleaders",
    korean: "레울걸스 · 치어리더팀",
    sublabel: "CHEER SPELL · 1⚡",
    sublabelKo: "치어리더 스펠 · 1⚡",
    baseOvr: 75,
    pos: "RW",
    role: "SUP",
    baseColor: "gold",
    cost: 1,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "leoul-girls-spark",
    synergies: ["leoul-park"],
    accent: "#B38259",
    artPath: "clash/club/cheerleaders-leoul-girls.webp",
    thumbPath: "clash/club/cheerleaders-leoul-girls.webp",
    era: "2026 · Official Cheer Squad",
    eraKo: "2026 · 공식 치어리더팀",
    bio: {
      en: "Seoul E-Land's official cheerleading squad (레울걸스). Restores +2 Energy right now and readies all your exhausted pitch attackers to strike again!",
      pt: "A equipe oficial de líderes de torcida (레울걸스). Restaura +2 de Energia agora e reativa todos os seus atacantes para chutar de novo!",
      ko: "서울 이랜드 공식 치어리더 레울걸스. 즉시 에너지 +2⚡을 회복하고 이미 공격한 아군 선수들을 다시 공격 가능 상태로 깨웁니다.",
    },
    minFinish: "base",
    serial: "S5/06",
  },
  {
    id: "c-cheer-captain",
    kind: "supporter",
    cardType: "spell",
    name: "Leader",
    korean: "리더",
    sublabel: "SUPPORTERS SPELL · 3⚡",
    sublabelKo: "응원 리더 스펠 · 3⚡",
    baseOvr: 76,
    pos: "CAM",
    role: "SUP",
    baseColor: "gold",
    cost: 3,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "cheer-captain-roar",
    synergies: ["leoul-park"],
    accent: "#EB003B",
    artPath: "clash/club/cheer-captain-mokdong.webp",
    thumbPath: "clash/club/cheer-captain-mokdong.webp",
    era: "2026 · Leoul Park Leader",
    eraKo: "2026 · 레울파크 응원 리더",
    bio: {
      en: "Leads '짝짝 짝짝짝 서울!' across Leoul Park. Fires +5 direct Goal Pressure and gives every friendly pitch unit +2 ATK and Rush!",
      pt: "Puxa '짝짝 짝짝짝 서울!' no Leoul Park. Dispara +5 de Pressão de Gol direta e dá +2 ATQ e Ímpeto a todo seu time!",
      ko: "레울파크 관중석에서 '짝짝 짝짝짝 서울!' 응원을 이끄는 응원 리더. 직접 슈팅 압박 +5를 가하고 모든 아군에게 공격력 +2와 재공격 기회를 부여합니다.",
    },
    minFinish: "base",
    serial: "S6/06",
  },
];

/** 8 Club Gear, Classic Retro Jerseys & Matchday Item SPELL Cards! */
const ITEM_TEMPLATES: readonly CardTemplate[] = [
  {
    id: "i-roddys-drum",
    kind: "item",
    cardType: "spell",
    name: "Supporters Drums",
    korean: "서포터즈 드럼",
    sublabel: "GEAR SPELL · 1⚡",
    sublabelKo: "구단 아이템 · 1⚡",
    baseOvr: 75,
    pos: "CM",
    role: "ITEM",
    baseColor: "gold",
    cost: 1,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "roddys-drum",
    synergies: ["leoul-park"],
    accent: "#0B1752",
    artPath: "clash/items/roddys-snare-drum.webp",
    thumbPath: "clash/items/roddys-snare-drum.webp",
    era: "Mokdong Stand · Navy Snare Drum",
    eraKo: "목동 응원석 · 네이비 스네어 드럼",
    bio: {
      en: "The navy-and-gold supporters snare drum keeping the Mokdong cadence rolling all 90 minutes. Gives all friendly pitch players +2 ATK this turn and +3 direct Goal Pressure.",
      pt: "A caixa azul-marinho e dourada da torcida puxando o ritmo em Mokdong por 90 minutos. Dá +2 ATQ a todo seu time neste turno e +3 de Pressão de Gol.",
      ko: "90분 내내 목동 응원석의 박자를 지키는 네이비·골드 서포터즈 스네어 드럼. 이번 턴 모든 아군 공격력 +2와 슈팅 압박 +3을 더합니다.",
    },
    minFinish: "base",
    serial: "G1/08",
  },
  {
    id: "i-captains-band",
    kind: "item",
    cardType: "spell",
    name: "Captain's Armband",
    korean: "서울 이랜드 주장 완장",
    sublabel: "GEAR SPELL · 2⚡",
    sublabelKo: "구단 아이템 · 2⚡",
    baseOvr: 76,
    pos: "CM",
    role: "ITEM",
    baseColor: "gold",
    cost: 2,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "captains-band",
    synergies: ["squad-2026", "founders"],
    accent: "#B38259",
    artPath: "clash/items/captains-armband.webp",
    thumbPath: "clash/items/captains-armband.webp",
    era: "Club Leadership · Kim Jae-sung to Osmar",
    eraKo: "주장의 품격 · 김재성부터 오스마르까지",
    bio: {
      en: "Worn by Kim Jae-sung, Kim Young-kwang and Osmar. Crowns your strongest pitch player as Captain with +3 ATK, +3 HP and a Clean Sheet golden shield!",
      pt: "Usada por Kim Jae-sung, Kim Young-kwang e Osmar. Coroa seu jogador mais forte em campo como Capitão com +3 ATQ, +3 DEF e escudo Sem Sofrer Gol!",
      ko: "김재성, 김영광, 오스마르로 이어지는 서울 이랜드 주장 완장. 가장 강한 아군 선수를 주장으로 임명해 공격력 +3, 체력 +3, 클린시트 방어막을 부여합니다.",
    },
    minFinish: "base",
    serial: "G2/08",
  },
  {
    id: "i-leoul-shop",
    kind: "item",
    cardType: "spell",
    name: "Leoul Shop · Leoul Park",
    korean: "레울샵 · 레울파크",
    sublabel: "CLUB SHOP · 1⚡",
    sublabelKo: "구단 스토어 · 1⚡",
    baseOvr: 75,
    pos: "CAM",
    role: "ITEM",
    baseColor: "gold",
    cost: 1,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "leoul-shop",
    synergies: ["leoul-park", "mokdong-icons"],
    accent: "#113EAE",
    artPath: "clash/items/leoul-shop.webp",
    thumbPath: "clash/items/leoul-shop.webp",
    era: "Mokdong Stadium · Official Club Store",
    eraKo: "목동 레울파크 · 실내·장외 공식 스토어",
    bio: {
      en: "Seoul E-Land FC's official matchday store at Mokdong Stadium (indoor concourse shop and outdoor event zone booth). Draw 2 cards and restore +2 Energy right away!",
      pt: "A loja oficial do Seoul E-Land FC no Estádio de Mokdong (loja interna e estande externo na zona de eventos). Compre 2 cartas e restaure +2 de Energia!",
      ko: "목동종합운동장 레울파크의 공식 굿즈 스토어(실내 레울샵 및 장외 이벤트존 레울샵). 즉시 카드 2장을 뽑고 에너지 +2⚡을 회복합니다.",
    },
    minFinish: "base",
    serial: "G3/08",
  },
  {
    id: "i-muffler-classic",
    kind: "item",
    cardType: "spell",
    name: "Seoul E-Land Knit Muffler",
    korean: "서울 이랜드 니트 머플러",
    sublabel: "FAN GEAR · 1⚡",
    sublabelKo: "응원 굿즈 · 1⚡",
    baseOvr: 73,
    pos: "CM",
    role: "ITEM",
    baseColor: "silver",
    cost: 1,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "muffler-classic",
    synergies: ["leoul-park"],
    accent: "#0B1752",
    artPath: "clash/items/muffler-classic.webp",
    thumbPath: "clash/items/muffler-classic.webp",
    era: "Matchday Classic · Navy & Gold",
    eraKo: "매치데이 클래식 · 네이비 & 골드",
    bio: {
      en: "Hoisted overhead during '서울의 노래' before kickoff. Heals and buffs all friendly pitch units +1 ATK / +2 HP and draws 1 card!",
      pt: "Erguido durante '서울의 노래' antes do apito inicial. Fortalece todos os seus jogadores em campo com +1 ATQ / +2 DEF e compra 1 carta!",
      ko: "킥오프 전 '서울의 노래'와 함께 들어 올리는 니트 머플러. 모든 아군에게 공격력 +1 / 체력 +2를 주고 카드 1장을 뽑습니다.",
    },
    minFinish: "base",
    serial: "G4/08",
  },
  {
    id: "i-muffler-leopard",
    kind: "item",
    cardType: "spell",
    name: "Wild Leoul Scarf",
    korean: "와일드 레울 머플러",
    sublabel: "FAN GEAR · 2⚡",
    sublabelKo: "응원 굿즈 · 2⚡",
    baseOvr: 74,
    pos: "LW",
    role: "ITEM",
    baseColor: "silver",
    cost: 2,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "muffler-leopard",
    synergies: ["leoul-park", "founders"],
    accent: "#B38259",
    artPath: "clash/items/muffler-leopard.webp",
    thumbPath: "clash/items/muffler-leopard.webp",
    era: "North Stand · We Are Seoul",
    eraKo: "응원석 · WE ARE SEOUL",
    bio: {
      en: "Gold leopard-spot supporter scarf waving across the stand! Deals 2 damage to every rival defender on the pitch and adds +3 direct Goal Pressure.",
      pt: "Cachecol dourado de leopardo sacudindo a arquibancada! Causa 2 de dano em todos os rivais em campo e soma +3 de Pressão de Gol.",
      ko: "응원석을 물들이는 표범 무늬 머플러. 상대 그라운드 수비수 전원에게 2 피해를 주고 슈팅 압박 +3을 추가합니다.",
    },
    minFinish: "base",
    serial: "G5/08",
  },
  {
    id: "i-kit-2015",
    kind: "item",
    cardType: "spell",
    name: "2015 'Wild Leoul' Kit",
    korean: "2015 와일드 레울 유니폼",
    sublabel: "CLASSIC KIT · 2⚡",
    sublabelKo: "클래식 유니폼 · 2⚡",
    baseOvr: 77,
    pos: "ST",
    role: "ITEM",
    baseColor: "gold",
    cost: 2,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "kit-2015",
    synergies: ["founders"],
    accent: "#0B1752",
    artPath: "clash/items/kit-2015-wild-leoul.webp",
    thumbPath: "clash/items/kit-2015-wild-leoul.webp",
    era: "2015 · Inaugural Leopard Home Shirt",
    eraKo: "2015 · 창단 표범 홈 유니폼",
    bio: {
      en: "The unmistakable deep-navy tonal leopard shirt from the club's inaugural 2015 season. Equips your strongest attacker with +4 ATK this turn and readies them to strike again!",
      pt: "A icônica camisa azul-marinho de estampa de leopardo da estreia em 2015. Equipa seu atacante mais forte com +4 ATQ neste turno e reativa seu chute!",
      ko: "2015년 창단 첫 시즌을 상징하는 딥 네이비 표범 홈 유니폼. 가장 강한 공격수에게 이번 턴 공격력 +4와 추가 슈팅 기회를 부여합니다.",
    },
    minFinish: "base",
    serial: "G6/08",
  },
  {
    id: "i-kit-2022",
    kind: "item",
    cardType: "spell",
    name: "2022 Mokdong White Polo Kit",
    korean: "2022 목동 개장 원정 유니폼",
    sublabel: "CLASSIC KIT · 2⚡",
    sublabelKo: "클래식 유니폼 · 2⚡",
    baseOvr: 76,
    pos: "CB",
    role: "ITEM",
    baseColor: "gold",
    cost: 2,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "kit-2022",
    synergies: ["mokdong-icons"],
    accent: "#113EAE",
    artPath: "clash/items/kit-2022-mokdong-white.webp",
    thumbPath: "clash/items/kit-2022-mokdong-white.webp",
    era: "2022 · First Season at Mokdong",
    eraKo: "2022 · 목동 개장 첫 시즌 원정",
    bio: {
      en: "Crisp white tonal-leopard New Balance polo shirt from Seoul E-Land's first year at Mokdong Stadium. Fortifies all allies +3 HP, adds +3 Goal Shield, and shields your strongest defender!",
      pt: "A elegante camisa polo branca da primeira temporada em Mokdong em 2022. Dá +3 DEF a todos os aliados, +3 de Escudo de Gol e protege seu maior defensor!",
      ko: "2022년 목동 홈 개장 시즌의 화이트 카라 원정 유니폼. 모든 아군 체력 +3, 골 방어막 +3, 최고 수비수에게 클린시트 방어막을 부여합니다.",
    },
    minFinish: "base",
    serial: "G7/08",
  },
  {
    id: "i-kit-2024",
    kind: "item",
    cardType: "spell",
    name: "2024 10th-Anniversary Kit",
    korean: "2024 창단 10주년 유니폼",
    sublabel: "CLASSIC KIT · 3⚡",
    sublabelKo: "클래식 유니폼 · 3⚡",
    baseOvr: 78,
    pos: "CAM",
    role: "ITEM",
    baseColor: "gold",
    cost: 3,
    baseAtk: 0,
    baseHp: 0,
    keywords: [],
    spellEffect: "kit-2024",
    synergies: ["mokdong-icons", "squad-2026"],
    accent: "#B38259",
    artPath: "clash/items/kit-2024-10th-anniversary.webp",
    thumbPath: "clash/items/kit-2024-10th-anniversary.webp",
    era: "2024 · 10th-Anniversary Home Shirt",
    eraKo: "2024 · 창단 10주년 홈 유니폼",
    bio: {
      en: "Navy and muted champagne-bronze New Balance shirt from the historic 2024 playoff run. Grants EVERY friendly pitch player +2 ATK / +2 HP and +4 direct Goal Pressure!",
      pt: "O manto comemorativo de 10 anos da campanha histórica nos playoffs de 2024. Dá +2 ATQ / +2 DEF a TODO seu time em campo e +4 de Pressão de Gol!",
      ko: "2024년 승강 플레이오프 질주를 함께한 창단 10주년 홈 유니폼. 그라운드의 모든 아군에게 공격력 +2 / 체력 +2와 슈팅 압박 +4를 더합니다.",
    },
    minFinish: "base",
    serial: "G8/08",
  },
];

export const ALL_TEMPLATES: readonly CardTemplate[] = [
  ...SQUAD.map(buildPlayerTemplate),
  ...SQUAD.map(buildAwayPlayerTemplate),
  ...OPPONENT_SLUGS.map(buildRivalTemplate),
  ...LEGEND_TEMPLATES,
  ...SUPPORTER_TEMPLATES,
  ...ITEM_TEMPLATES,
];

export const TEMPLATE_BY_ID: Record<string, CardTemplate> = Object.fromEntries(ALL_TEMPLATES.map((t) => [t.id, t]));

/** Localized card display helpers so EN / PT / KO show authentic card text for all 112 cards! */
export function cardDisplayName(card: Pick<CardTemplate | ClashCard, "name" | "korean">, locale: "en" | "pt" | "ko"): string {
  return locale === "ko" ? card.korean : card.name;
}

export function cardDisplaySub(card: Pick<CardTemplate | ClashCard, "name" | "korean" | "sublabel" | "sublabelKo">, locale: "en" | "pt" | "ko"): string {
  if (locale === "ko") return card.sublabelKo ?? card.sublabel;
  return card.sublabel;
}

export function cardDisplayEra(card: Pick<CardTemplate | ClashCard, "era" | "eraKo">, locale: "en" | "pt" | "ko"): string | undefined {
  return locale === "ko" ? (card.eraKo ?? card.era) : card.era;
}

export function cardDisplayBio(card: Pick<CardTemplate | ClashCard, "bio">, locale: "en" | "pt" | "ko"): string {
  if (!card.bio) return "";
  if (locale === "ko") return card.bio.ko ?? card.bio.en;
  return card.bio[locale] ?? card.bio.en;
}

export function allCardIds(): string[] {
  return ALL_TEMPLATES.map((t) => t.id);
}

export function instantiateCard(templateId: string, finish: CardFinish = "base"): ClashCard {
  const tpl = TEMPLATE_BY_ID[templateId];
  if (!tpl) throw new Error(`Unknown card template: ${templateId}`);
  const effectiveFinish = FINISH_RANK[finish] < FINISH_RANK[tpl.minFinish] ? tpl.minFinish : finish;
  const ovr = clamp(tpl.baseOvr + FINISH_OVR_BONUS[effectiveFinish], 50, 96);
  const atk = tpl.cardType === "unit" ? tpl.baseAtk + FINISH_ATK_BONUS[effectiveFinish] : 0;
  const hp = tpl.cardType === "unit" ? tpl.baseHp + FINISH_HP_BONUS[effectiveFinish] : 0;
  const color: CardColor = ovr >= 75 || effectiveFinish === "hyper" || effectiveFinish === "secret" ? "gold" : tpl.baseColor;
  const useAltArt = Boolean(tpl.altArtPath && (effectiveFinish === "hyper" || effectiveFinish === "secret"));
  return {
    id: `${tpl.id}:${effectiveFinish}`,
    templateId: tpl.id,
    kind: tpl.kind,
    cardType: tpl.cardType,
    finish: effectiveFinish,
    name: tpl.name,
    korean: tpl.korean,
    sublabel: tpl.sublabel,
    ovr,
    pos: tpl.pos,
    role: tpl.role,
    color,
    cost: tpl.cost,
    atk,
    hp,
    keywords: tpl.keywords,
    spellEffect: tpl.spellEffect,
    synergies: tpl.synergies,
    accent: tpl.accent,
    artPath: useAltArt ? tpl.altArtPath! : tpl.artPath,
    thumbPath: tpl.thumbPath,
    era: tpl.era,
    eraKo: tpl.eraKo,
    sublabelKo: tpl.sublabelKo,
    bio: tpl.bio,
    serial: tpl.serial,
    num: tpl.num,
    slug: tpl.slug,
    isGk: tpl.isGk,
  };
}

export function computeDeckSynergies(cards: readonly ClashCard[]): SynergyId[] {
  const counts: Partial<Record<SynergyId, number>> = {};
  for (const c of cards) {
    for (const s of c.synergies) counts[s] = (counts[s] ?? 0) + 1;
  }
  const active: SynergyId[] = [];
  for (const [k, v] of Object.entries(counts) as [SynergyId, number][]) {
    const need = k === "squad-2026" ? 4 : 2;
    if (v >= need) active.push(k);
  }
  return active;
}

/** Encode a 10-card deck + finishes into a short shareable PvP Challenge Code (`SED1-...`). */
export function encodeDeckCode(handle: string, save: ClashSave): string {
  const safeName = handle.replace(/[^a-zA-Z0-9가-힣 _-]/g, "").trim().slice(0, 18) || "Mokdong Fan";
  const entries = save.deck
    .filter((id) => Boolean(TEMPLATE_BY_ID[id]))
    .slice(0, DECK_SIZE)
    .map((id) => `${id}.${FINISH_RANK[save.collection[id]?.finish ?? "base"]}`);
  const payload = JSON.stringify({ n: safeName, c: entries });
  // Pure JS UTF-8 safe base64 (works in Node & Browser)
  const bytes = new TextEncoder().encode(payload);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return `SED1-${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}

/** Decode a friend's PvP Deck Challenge Code into a playable opponent deck. */
export function decodeDeckCode(code: string): { handle: string; cards: ClashCard[] } | null {
  try {
    const clean = code.trim();
    if (!clean.startsWith("SED1-")) return null;
    const b64 = clean.slice(5).replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as { n?: string; c?: string[] };
    if (!Array.isArray(parsed.c) || parsed.c.length < 5) return null;
    const cards: ClashCard[] = [];
    for (const token of parsed.c.slice(0, DECK_SIZE)) {
      const [id, rankStr] = String(token).split(".");
      if (!TEMPLATE_BY_ID[id]) continue;
      const fin = FINISH_ORDER[clamp(Number(rankStr) || 0, 0, FINISH_ORDER.length - 1)];
      cards.push(instantiateCard(id, fin));
    }
    if (cards.length < 5) return null;
    while (cards.length < DECK_SIZE) {
      cards.push(instantiateCard(STARTER_CARD_IDS[cards.length % STARTER_CARD_IDS.length], "base"));
    }
    return { handle: String(parsed.n ?? "Challenger").slice(0, 18), cards };
  } catch {
    return null;
  }
}

export function createDefaultSave(): ClashSave {
  const collection: Record<string, CollectionEntry> = {};
  for (const id of STARTER_CARD_IDS) {
    collection[id] = { finish: id === "p-7" ? "foil" : "base", copies: 1 };
  }
  return {
    collection,
    beaten: [],
    // Balanced scarce starter: 2 Mystery Matchday Packs + 60 Coins (earn Hyper/Secret pulls!)
    packs: { mystery: 2, "holo-box": 0, "hyper-vault": 0 },
    coins: 60,
    pityCounter: 0,
    packsOpened: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    streak: 0,
    bestStreak: 0,
    totalGoals: 0,
    bestMatchGoals: 0,
    lastDaily: null,
    claimedGames: [],
    deck: ["p-7", "p-16", "p-5", "p-10", "p-1", "p-6", "p-13", "p-90", "c-kim-do-gyun", "c-reporter-aram"],
  };
}

export function sanitizeSave(raw: Record<string, unknown> | null | undefined): ClashSave {
  const def = createDefaultSave();
  if (!raw || typeof raw !== "object") return def;

  const collection: Record<string, CollectionEntry> = { ...def.collection };
  if (raw.collection && typeof raw.collection === "object") {
    for (const [id, entry] of Object.entries(raw.collection as Record<string, Partial<CollectionEntry>>)) {
      const tpl = TEMPLATE_BY_ID[id];
      if (!tpl || !entry || typeof entry !== "object") continue;
      const fin = FINISH_ORDER.includes(entry.finish as CardFinish) ? (entry.finish as CardFinish) : tpl.minFinish;
      const clampedFin = FINISH_RANK[fin] < FINISH_RANK[tpl.minFinish] ? tpl.minFinish : fin;
      const copies = Math.max(1, Number(entry.copies) || 1);
      const existing = collection[id];
      if (!existing || FINISH_RANK[clampedFin] >= FINISH_RANK[existing.finish]) {
        collection[id] = { finish: clampedFin, copies: Math.max(copies, existing?.copies ?? 1) };
      }
    }
  }

  const validSlugs = new Set<string>(OPPONENT_SLUGS);
  const beaten: OpponentSlug[] = Array.isArray(raw.beaten)
    ? [...new Set(raw.beaten.filter((s): s is OpponentSlug => typeof s === "string" && validSlugs.has(s)))]
    : [];

  const rawPacks = (raw.packs ?? {}) as Record<string, unknown>;
  const hasPacks = "mystery" in rawPacks || "holo-box" in rawPacks || "hyper-vault" in rawPacks;
  const packs: Record<PackTier, number> = hasPacks
    ? {
        mystery: Math.max(0, Number(rawPacks.mystery) || 0),
        "holo-box": Math.max(0, Number(rawPacks["holo-box"]) || 0),
        "hyper-vault": Math.max(0, Number(rawPacks["hyper-vault"]) || 0),
      }
    : { ...def.packs };

  const validDeck = Array.isArray(raw.deck)
    ? [...new Set(raw.deck.filter((id): id is string => typeof id === "string" && Boolean(collection[id] && TEMPLATE_BY_ID[id])))]
    : [];
  const deck = validDeck.length === DECK_SIZE ? validDeck : bestOwnedDeck(collection);

  return {
    collection,
    beaten,
    packs,
    coins: Math.max(0, Number(raw.coins ?? def.coins) || 0),
    pityCounter: Math.max(0, Number(raw.pityCounter) || 0),
    packsOpened: Math.max(0, Number(raw.packsOpened) || 0),
    wins: Math.max(0, Number(raw.wins) || 0),
    losses: Math.max(0, Number(raw.losses) || 0),
    draws: Math.max(0, Number(raw.draws) || 0),
    streak: Math.max(0, Number(raw.streak) || 0),
    bestStreak: Math.max(0, Number(raw.bestStreak) || 0),
    totalGoals: Math.max(0, Number(raw.totalGoals) || 0),
    bestMatchGoals: Math.max(0, Number(raw.bestMatchGoals) || 0),
    lastDaily: typeof raw.lastDaily === "string" ? raw.lastDaily : null,
    claimedGames: Array.isArray(raw.claimedGames) ? [...new Set(raw.claimedGames.filter((g): g is string => typeof g === "string"))] : [],
    deck,
  };
}

export function ownedCardList(collection: Record<string, CollectionEntry>): ClashCard[] {
  return Object.entries(collection)
    .filter(([id]) => Boolean(TEMPLATE_BY_ID[id]))
    .map(([id, entry]) => instantiateCard(id, entry.finish));
}

export function bestOwnedDeck(collection: Record<string, CollectionEntry>): string[] {
  const cards = ownedCardList(collection).sort(
    (a, b) => FINISH_RANK[b.finish] - FINISH_RANK[a.finish] || b.ovr - a.ovr,
  );
  const picked: string[] = [];
  // Keep 2-3 low-cost Spells/Supporters + 1 GK + 2 DEF + attackers for a smooth TCG mana curve!
  for (const s of cards.filter((c) => c.cardType === "spell").slice(0, 3)) picked.push(s.templateId);
  for (const role of ["GK", "DEF", "DEF", "MID", "FWD", "FWD"] as BattleRole[]) {
    const pick = cards.find((c) => c.role === role && !picked.includes(c.templateId));
    if (pick) picked.push(pick.templateId);
  }
  for (const c of cards) {
    if (picked.length >= DECK_SIZE) break;
    if (!picked.includes(c.templateId)) picked.push(c.templateId);
  }
  return picked.slice(0, DECK_SIZE);
}

/** Build a 10-card K League 2 rival mascot TCG deck scaled smoothly by club AI tier (1..4). */
export function buildRivalTcgDeck(slug: OpponentSlug, seed: number): ClashCard[] {
  const opp = OPPONENTS[slug];
  const tier = AI_TIER[slug];
  const rand = rng(seedFromString(`rival-tcg-10:${slug}:${seed}`));

  const specs: { suffix: string; pos: FcPos; role: BattleRole; cost: number; atk: number; hp: number; kw: KeywordId[]; fin: CardFinish }[] = [
    { suffix: "Scout", pos: "RW", role: "FWD", cost: 1, atk: 2, hp: 3, kw: ["rush"], fin: "base" },
    { suffix: "Mid", pos: "CM", role: "MID", cost: 2, atk: 2 + Math.floor(tier / 2), hp: 4, kw: ["playmaker"], fin: "base" },
    { suffix: "Wall", pos: "CB", role: "DEF", cost: 2, atk: 2, hp: 4 + Math.floor(tier / 2), kw: ["wall"], fin: "base" },
    { suffix: "Winger", pos: "LW", role: "FWD", cost: 2, atk: 3 + Math.floor(tier / 2), hp: 3, kw: ["rush"], fin: tier >= 3 ? "foil" : "base" },
    { suffix: "Keeper", pos: "GK", role: "GK", cost: 3, atk: 2, hp: 5 + tier, kw: ["wall", "clean-sheet"], fin: tier >= 2 ? "foil" : "base" },
    { suffix: "Striker", pos: "ST", role: "FWD", cost: 3, atk: 4 + Math.floor(tier / 2), hp: 4, kw: ["dead-ball"], fin: tier >= 3 ? "foil" : "base" },
    { suffix: "Anchor", pos: "CDM", role: "DEF", cost: 3, atk: 3, hp: 5 + Math.floor(tier / 2), kw: ["wall"], fin: "base" },
    { suffix: "Ace", pos: "CAM", role: "MID", cost: 3, atk: 4 + Math.floor(tier / 2), hp: 4 + Math.floor(tier / 2), kw: ["playmaker"], fin: tier >= 3 ? "holo" : "base" },
    { suffix: "Captain", pos: "ST", role: "FWD", cost: 4, atk: 5 + Math.floor(tier / 2), hp: 5 + Math.floor(tier / 2), kw: tier >= 4 ? ["rush", "dead-ball"] : ["dead-ball"], fin: tier >= 4 ? "hyper" : tier >= 3 ? "holo" : "foil" },
    { suffix: "Titan", pos: "CB", role: "DEF", cost: 4, atk: 4 + Math.floor(tier / 2), hp: 6 + tier, kw: ["wall", "roar"], fin: tier >= 4 ? "holo" : "foil" },
  ];

  const deck: ClashCard[] = specs.map((sp, i) => ({
    id: `${rivalCardId(slug)}:${i}`,
    templateId: rivalCardId(slug),
    kind: "rival",
    cardType: "unit",
    finish: sp.fin,
    name: `${opp.name} ${sp.suffix}`,
    korean: opp.korean,
    sublabel: opp.club,
    ovr: 60 + tier * 3 + sp.cost,
    pos: sp.pos,
    role: sp.role,
    color: sp.fin === "hyper" ? "gold" : sp.fin === "holo" || sp.fin === "foil" ? "silver" : "bronze",
    cost: sp.cost,
    atk: sp.atk,
    hp: sp.hp,
    keywords: sp.kw,
    synergies: ["mascot-pack"],
    accent: opp.color,
    artPath: `h2h/mascot-heads/${slug}.webp`,
    thumbPath: `h2h/mascot-heads/${slug}.webp`,
    slug,
    isGk: sp.role === "GK",
  }));

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function shuffleCards(cards: ClashCard[], seed: number): ClashCard[] {
  const arr = [...cards];
  const r = rng(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createSideState(id: SideId, name: string, avatarPath: string, accent: string, rawDeck: ClashCard[], seed: number): SideState {
  const deck = shuffleCards(rawDeck, seed);
  const hand = deck.splice(0, START_HAND_SIZE);
  return {
    id,
    name,
    avatarPath,
    accent,
    energy: 3,
    maxEnergy: 3,
    goals: 0,
    goalPressure: 0,
    goalShield: 0,
    hand,
    deck,
    discard: [],
    lanes: [null, null, null],
    synergies: computeDeckSynergies(rawDeck),
    nextUnitRushBuff: false,
    nextUnitAtkBuff: 0,
  };
}

export function startTcgMatch(opts: {
  mode: TcgMatchState["mode"];
  p1Name: string;
  p1Deck: ClashCard[];
  p2Name: string;
  p2AvatarPath: string;
  p2Accent: string;
  p2Deck: ClashCard[];
  rivalSlug?: OpponentSlug | null;
  aiTier?: 1 | 2 | 3 | 4;
  seed?: number;
}): TcgMatchState {
  const seed = opts.seed ?? Date.now();
  return {
    mode: opts.mode,
    rivalSlug: opts.rivalSlug ?? null,
    aiTier: opts.aiTier ?? 2,
    round: 1,
    activeSide: "p1",
    p1: createSideState("p1", opts.p1Name, "leoul-ready.webp", "#0B1752", opts.p1Deck, seed ^ 101),
    p2: createSideState("p2", opts.p2Name, opts.p2AvatarPath, opts.p2Accent, opts.p2Deck, seed ^ 202),
    goalLog: [],
    battleLog: [{ minute: 15, side: "p1", kind: "turn", text: `Kick-off! 15' — ${opts.p1Name} starts with 3⚡ Energy.` }],
    finished: false,
    winner: null,
    seed,
    nextUid: 1,
  };
}

export function getSide(state: TcgMatchState, side: SideId): SideState {
  return side === "p1" ? state.p1 : state.p2;
}

export function getOppSide(state: TcgMatchState, side: SideId): SideState {
  return side === "p1" ? state.p2 : state.p1;
}

function drawCards(side: SideState, count: number): number {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (side.deck.length === 0 && side.discard.length > 0) {
      // Recycle discard pile into fresh deck so 90-minute combos never starve!
      side.deck = shuffleCards(side.discard, side.goals * 97 + side.discard.length * 13 + 7);
      side.discard = [];
    }
    if (side.deck.length === 0 || side.hand.length >= MAX_HAND_SIZE) break;
    side.hand.push(side.deck.shift()!);
    drawn++;
  }
  return drawn;
}

function addGoalPressure(state: TcgMatchState, attackerSide: SideId, amount: number, scorer: string, cardId: string): number {
  const me = getSide(state, attackerSide);
  const opp = getOppSide(state, attackerSide);
  let remaining = Math.max(0, amount);
  // Opponent's Clean Sheet keeper Goal Shield absorbs shot pressure first
  if (opp.goalShield > 0 && remaining > 0) {
    const blocked = Math.min(opp.goalShield, remaining);
    opp.goalShield -= blocked;
    remaining -= blocked;
  }
  if (remaining <= 0) return 0;

  me.goalPressure += remaining;
  let scored = 0;
  const minute = TURN_MINUTES[Math.min(TOTAL_ROUNDS - 1, state.round - 1)];
  while (me.goalPressure >= GOAL_THRESHOLD) {
    me.goalPressure -= GOAL_THRESHOLD;
    me.goals++;
    scored++;
    state.goalLog.push({ minute, side: attackerSide, scorer, cardId });
    state.battleLog.push({ minute, side: attackerSide, kind: "goal", text: `⚽ GOAL!! ${minute}' ${scorer} scores for ${me.name}!` });
  }
  return scored;
}

function damageUnit(side: SideState, lane: 0 | 1 | 2, dmg: number): boolean {
  const u = side.lanes[lane];
  if (!u || dmg <= 0) return false;
  if (u.shield) {
    u.shield = false;
    return false;
  }
  u.hp -= dmg;
  if (u.hp <= 0) {
    side.discard.push(u.card);
    side.lanes[lane] = null;
    return true;
  }
  return false;
}

/** Play a Unit card from the active player's hand into an empty pitch lane (0, 1, or 2). */
export function deployUnitFromHand(state: TcgMatchState, handIndex: number, lane: 0 | 1 | 2): { ok: boolean; goalsScored: number } {
  if (state.finished) return { ok: false, goalsScored: 0 };
  const me = getSide(state, state.activeSide);
  const opp = getOppSide(state, state.activeSide);
  const card = me.hand[handIndex];
  if (!card || card.cardType !== "unit") return { ok: false, goalsScored: 0 };
  if (me.lanes[lane] !== null || me.energy < card.cost) return { ok: false, goalsScored: 0 };

  me.energy -= card.cost;
  me.hand.splice(handIndex, 1);

  const hasSynergy = card.synergies.some((s) => me.synergies.includes(s));
  const atk = card.atk + (hasSynergy ? 1 : 0) + me.nextUnitAtkBuff;
  const hp = card.hp + (hasSynergy ? 1 : 0);
  const canRush = card.keywords.includes("rush") || me.nextUnitRushBuff;
  const maxAttacks = card.keywords.includes("double-strike") ? 2 : 1;

  me.nextUnitAtkBuff = 0;
  me.nextUnitRushBuff = false;

  const unit: BoardUnit = {
    uid: state.nextUid++,
    card,
    lane,
    atk,
    tempAtk: 0,
    hp,
    maxHp: hp,
    attacksLeft: canRush ? maxAttacks : 0,
    shield: card.keywords.includes("clean-sheet"),
    summonedTurn: state.round,
  };
  me.lanes[lane] = unit;

  const minute = TURN_MINUTES[Math.min(TOTAL_ROUNDS - 1, state.round - 1)];
  state.battleLog.push({
    minute,
    side: state.activeSide,
    kind: "deploy",
    text: `${me.name} deploys ${card.name} (${atk}/${hp}) in lane ${lane + 1}.`,
  });

  let goalsScored = 0;
  // On-Deploy TCG Abilities!
  if (card.keywords.includes("playmaker")) {
    for (const mate of me.lanes) {
      if (mate && mate.uid !== unit.uid) mate.atk += 2;
    }
  }
  if (card.keywords.includes("clean-sheet")) {
    me.goalShield = Math.min(8, me.goalShield + 3);
  }
  if (card.keywords.includes("dead-ball")) {
    const oppUnit = opp.lanes[lane];
    if (oppUnit) {
      damageUnit(opp, lane, 3);
    }
    goalsScored += addGoalPressure(state, state.activeSide, 3, `${card.name} (Free Kick)`, card.templateId);
  }
  if (card.keywords.includes("roar")) {
    for (const l of [0, 1, 2] as const) damageUnit(opp, l, 2);
  }
  if (card.keywords.includes("lucky-paw")) {
    drawCards(me, 1);
    me.energy = Math.min(9, me.energy + 1);
  }

  return { ok: true, goalsScored };
}

/** Cast a Coach / Reporter / Supporters / Cheerleaders Action Spell directly from hand! */
export function castSpellFromHand(state: TcgMatchState, handIndex: number): { ok: boolean; goalsScored: number } {
  if (state.finished) return { ok: false, goalsScored: 0 };
  const me = getSide(state, state.activeSide);
  const opp = getOppSide(state, state.activeSide);
  const card = me.hand[handIndex];
  if (!card || card.cardType !== "spell" || !card.spellEffect || me.energy < card.cost) {
    return { ok: false, goalsScored: 0 };
  }

  me.energy -= card.cost;
  me.hand.splice(handIndex, 1);
  me.discard.push(card);

  const finishBonus = FINISH_RANK[card.finish] >= FINISH_RANK.hyper ? 1 : 0;
  const minute = TURN_MINUTES[Math.min(TOTAL_ROUNDS - 1, state.round - 1)];
  let goalsScored = 0;

  switch (card.spellEffect) {
    case "coach-plan":
      drawCards(me, 2);
      for (const u of me.lanes) {
        if (u) {
          u.atk += 2 + finishBonus;
          u.hp += 2;
          u.maxHp += 2;
        }
      }
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `📋 ${card.name}: drew 2 cards & buffed pitch +${2 + finishBonus}/+2!` });
      break;
    case "aram-interview":
      drawCards(me, 2);
      me.nextUnitRushBuff = true;
      me.nextUnitAtkBuff += 2 + finishBonus;
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `🎙 ${card.name}: drew 2 cards & next player gains Rush +${2 + finishBonus} ATK!` });
      break;
    case "nuevo-voice":
      for (const u of me.lanes) {
        if (u) u.tempAtk += 3 + finishBonus;
      }
      goalsScored += addGoalPressure(state, state.activeSide, 4 + finishBonus, card.name, card.templateId);
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `📣 ${card.name}: +${3 + finishBonus} ATK to all pitch players & +${4 + finishBonus} Goal Pressure!` });
      break;
    case "guncheong-drums":
      for (const l of [0, 1, 2] as const) damageUnit(opp, l, 3 + finishBonus);
      for (const u of me.lanes) {
        if (u) {
          u.hp += 2;
          u.maxHp += 2;
        }
      }
      me.goalShield = Math.min(8, me.goalShield + 2);
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `🥁 ${card.name}: 3 drum shockwave to ALL rivals & +2 HP / Shield!` });
      break;
    case "leoul-girls-spark":
      me.energy = Math.min(9, me.energy + 2 + finishBonus);
      for (const u of me.lanes) {
        if (u && u.attacksLeft === 0) u.attacksLeft = 1;
      }
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `✨ ${card.name}: +${2 + finishBonus}⚡ Energy & readied pitch attackers!` });
      break;
    case "cheer-captain-roar":
      for (const u of me.lanes) {
        if (u) {
          u.tempAtk += 2 + finishBonus;
          if (u.attacksLeft === 0) u.attacksLeft = 1;
        }
      }
      goalsScored += addGoalPressure(state, state.activeSide, 5 + finishBonus, card.name, card.templateId);
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `🎤 ${card.name}: 짝짝 짝짝짝 서울! +${5 + finishBonus} Goal Pressure & squad Rush!` });
      break;
    case "roddys-drum":
      for (const u of me.lanes) {
        if (u) u.tempAtk += 2 + finishBonus;
      }
      goalsScored += addGoalPressure(state, state.activeSide, 3 + finishBonus, card.name, card.templateId);
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `🥁 ${card.name}: +${2 + finishBonus} ATK snare cadence & +${3 + finishBonus} Goal Pressure!` });
      break;
    case "captains-band": {
      const target = me.lanes.filter((u): u is BoardUnit => u !== null).sort((a, b) => (b.atk + b.hp) - (a.atk + a.hp))[0];
      if (target) {
        target.atk += 3 + finishBonus;
        target.hp += 3 + finishBonus;
        target.maxHp += 3 + finishBonus;
        target.shield = true;
        state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `©️ ${card.name}: crowned ${target.card.name} (+${3 + finishBonus}/+${3 + finishBonus} & Clean Sheet Shield)!` });
      } else {
        me.nextUnitAtkBuff += 3 + finishBonus;
        me.goalShield = Math.min(8, me.goalShield + 3);
        state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `©️ ${card.name}: next player gains +${3 + finishBonus} ATK & +3 Goal Shield!` });
      }
      break;
    }
    case "leoul-shop":
      drawCards(me, 2);
      me.energy = Math.min(9, me.energy + 2 + finishBonus);
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `🛍 ${card.name}: Leoul Shop haul! Drew 2 cards & restored +${2 + finishBonus}⚡ Energy!` });
      break;
    case "muffler-classic":
      drawCards(me, 1);
      for (const u of me.lanes) {
        if (u) {
          u.atk += 1 + finishBonus;
          u.hp += 2;
          u.maxHp += 2;
        }
      }
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `🧣 ${card.name}: scarves aloft! All allies +${1 + finishBonus}/+2 & drew 1 card!` });
      break;
    case "muffler-leopard":
      for (const l of [0, 1, 2] as const) damageUnit(opp, l, 2 + finishBonus);
      goalsScored += addGoalPressure(state, state.activeSide, 3 + finishBonus, card.name, card.templateId);
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `🧣 ${card.name}: Wild Leoul wave deals ${2 + finishBonus} to all rivals & +${3 + finishBonus} Goal Pressure!` });
      break;
    case "kit-2015": {
      const striker = me.lanes.filter((u): u is BoardUnit => u !== null).sort((a, b) => b.atk - a.atk)[0];
      if (striker) {
        striker.tempAtk += 4 + finishBonus;
        striker.attacksLeft = Math.max(1, striker.attacksLeft + 1);
        state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `👕 ${card.name}: ${striker.card.name} dons Wild Leoul (+${4 + finishBonus} ATK & bonus strike)!` });
      } else {
        me.nextUnitAtkBuff += 4 + finishBonus;
        me.nextUnitRushBuff = true;
        state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `👕 ${card.name}: next player gains +${4 + finishBonus} ATK & Rush!` });
      }
      break;
    }
    case "kit-2022": {
      for (const u of me.lanes) {
        if (u) {
          u.hp += 3 + finishBonus;
          u.maxHp += 3 + finishBonus;
        }
      }
      const wall = me.lanes.filter((u): u is BoardUnit => u !== null).sort((a, b) => b.hp - a.hp)[0];
      if (wall) wall.shield = true;
      me.goalShield = Math.min(8, me.goalShield + 3);
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `👕 ${card.name}: Mokdong fortress (+${3 + finishBonus} HP, +3 Goal Shield & Clean Sheet)!` });
      break;
    }
    case "kit-2024":
      for (const u of me.lanes) {
        if (u) {
          u.atk += 2 + finishBonus;
          u.hp += 2;
          u.maxHp += 2;
        }
      }
      goalsScored += addGoalPressure(state, state.activeSide, 4 + finishBonus, card.name, card.templateId);
      state.battleLog.push({ minute, side: state.activeSide, kind: "spell", text: `👕 ${card.name}: 10th-Anniversary surge! All allies +${2 + finishBonus}/+2 & +${4 + finishBonus} Goal Pressure!` });
      break;
  }

  return { ok: true, goalsScored };
}

/** Attack with a ready unit in `lane`: clashes with opposing blocker/Wall OR fires directly on Goal! */
export function attackWithLane(
  state: TcgMatchState,
  lane: 0 | 1 | 2,
): { ok: boolean; kind: "clash" | "shot"; goalsScored: number; shotPower: number } {
  if (state.finished) return { ok: false, kind: "clash", goalsScored: 0, shotPower: 0 };
  const me = getSide(state, state.activeSide);
  const opp = getOppSide(state, state.activeSide);
  const attacker = me.lanes[lane];
  if (!attacker || attacker.attacksLeft <= 0) return { ok: false, kind: "clash", goalsScored: 0, shotPower: 0 };

  attacker.attacksLeft--;
  const power = attacker.atk + attacker.tempAtk;
  const minute = TURN_MINUTES[Math.min(TOTAL_ROUNDS - 1, state.round - 1)];

  // Determine defender: opposing lane unit first, OR any rival WALL defender guarding the goal!
  let targetLane: 0 | 1 | 2 | null = opp.lanes[lane] ? lane : null;
  if (targetLane === null) {
    const wallLane = ([0, 1, 2] as const).find((l) => opp.lanes[l]?.card.keywords.includes("wall"));
    if (wallLane !== undefined) targetLane = wallLane;
  }

  if (targetLane !== null) {
    const defender = opp.lanes[targetLane]!;
    const defPower = defender.atk + defender.tempAtk;
    const overkill = Math.max(0, power - defender.hp);
    const brokeDef = damageUnit(opp, targetLane, power);
    // Defender strikes back at half-counter (min 2) unless broken with Dead Ball pierce
    const counterDmg = Math.max(2, Math.floor(defPower * 0.6));
    damageUnit(me, lane, counterDmg);

    let goalsScored = 0;
    // Pierce / Overkill damage carries straight onto the goal!
    const pierce = brokeDef && overkill > 0 ? overkill : attacker.card.keywords.includes("dead-ball") ? 2 : 0;
    if (pierce > 0) {
      goalsScored = addGoalPressure(state, state.activeSide, pierce, attacker.card.name, attacker.card.templateId);
    }
    state.battleLog.push({
      minute,
      side: state.activeSide,
      kind: "clash",
      text: `⚔ ${attacker.card.name} (${power}) clashes with ${defender.card.name}${brokeDef ? " — BROKEN!" : ""}${pierce > 0 ? ` (+${pierce} shot)` : ""}`,
    });
    return { ok: true, kind: "clash", goalsScored, shotPower: pierce };
  }

  // Open lane to GOAL — UNLEASH A DIRECT SHOT!!
  const goalsScored = addGoalPressure(state, state.activeSide, power, attacker.card.name, attacker.card.templateId);
  if (goalsScored === 0) {
    state.battleLog.push({
      minute,
      side: state.activeSide,
      kind: "shot",
      text: `🎯 ${attacker.card.name} shoots on goal (+${power} pressure → ${me.goalPressure}/${GOAL_THRESHOLD})!`,
    });
  }
  return { ok: true, kind: "shot", goalsScored, shotPower: power };
}

/** End the active player's turn, advance the match clock, refresh next side's Energy & ready units! */
export function endTurn(state: TcgMatchState): void {
  if (state.finished) return;
  const ending = getSide(state, state.activeSide);
  for (const u of ending.lanes) {
    if (u) u.tempAtk = 0;
  }
  ending.nextUnitAtkBuff = 0;
  ending.nextUnitRushBuff = false;

  if (state.activeSide === "p1") {
    state.activeSide = "p2";
  } else {
    state.activeSide = "p1";
    state.round++;
    if (state.round > TOTAL_ROUNDS) {
      state.finished = true;
      if (state.p1.goals > state.p2.goals) state.winner = "p1";
      else if (state.p2.goals > state.p1.goals) state.winner = "p2";
      else if (state.p1.goalPressure > state.p2.goalPressure) state.winner = "p1";
      else if (state.p2.goalPressure > state.p1.goalPressure) state.winner = "p2";
      else state.winner = "draw";
      return;
    }
  }

  const next = getSide(state, state.activeSide);
  next.maxEnergy = Math.min(8, 2 + state.round);
  next.energy = next.maxEnergy;
  drawCards(next, 1);
  for (const u of next.lanes) {
    if (u) u.attacksLeft = u.card.keywords.includes("double-strike") ? 2 : 1;
  }
  const minute = TURN_MINUTES[Math.min(TOTAL_ROUNDS - 1, state.round - 1)];
  state.battleLog.push({ minute, side: state.activeSide, kind: "turn", text: `${minute}' — ${next.name}'s turn (${next.energy}⚡).` });
}

/** Execute a complete smart AI turn for `p2` (used in Solo Ladder & Friend Deck-Code Challenge matches). */
export function runAiTurn(state: TcgMatchState): { goalsScored: number } {
  if (state.finished || state.activeSide !== "p2") return { goalsScored: 0 };
  const ai = state.p2;
  const human = state.p1;
  let goalsScored = 0;

  // 1. Cast affordable spells first (especially draw/buff spells)
  let safety = 0;
  while (safety < 8) {
    safety++;
    const spellIdx = ai.hand.findIndex((c) => c.cardType === "spell" && c.cost <= ai.energy);
    if (spellIdx < 0) break;
    goalsScored += castSpellFromHand(state, spellIdx).goalsScored;
  }

  // 2. Deploy affordable units into smart lanes (block threats or hit open lanes)
  safety = 0;
  while (safety < 6) {
    safety++;
    const emptyLanes = ([0, 1, 2] as const).filter((l) => ai.lanes[l] === null);
    if (emptyLanes.length === 0) break;
    const playable = ai.hand
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => c.cardType === "unit" && c.cost <= ai.energy)
      .sort((a, b) => b.c.cost - a.c.cost || b.c.atk - a.c.atk);
    if (playable.length === 0) break;
    const pick = playable[0];
    // Put WALL defenders opposite strongest human attacker; attackers in open lanes
    let targetLane = emptyLanes[0];
    if (pick.c.keywords.includes("wall")) {
      const threatLane = emptyLanes.find((l) => human.lanes[l] !== null);
      if (threatLane !== undefined) targetLane = threatLane;
    } else {
      const openLane = emptyLanes.find((l) => human.lanes[l] === null);
      if (openLane !== undefined) targetLane = openLane;
    }
    goalsScored += deployUnitFromHand(state, pick.idx, targetLane).goalsScored;
  }

  // 3. Attack with all ready AI units (clear Walls first, then shoot on Goal!)
  for (let pass = 0; pass < 2; pass++) {
    for (const lane of [0, 1, 2] as const) {
      while (ai.lanes[lane] && ai.lanes[lane]!.attacksLeft > 0) {
        goalsScored += attackWithLane(state, lane).goalsScored;
      }
    }
  }

  endTurn(state);
  return { goalsScored };
}

export interface MatchReward {
  packEarned: PackTier | null;
  mascotUnlocked: OpponentSlug | null;
  coinsEarned: number;
  goalsScored: number;
}

export function applyMatchOutcome(save: ClashSave, state: TcgMatchState): MatchReward {
  if (!state.finished || !state.winner) throw new Error("Match not finished");
  const goalsScored = state.p1.goals;
  save.totalGoals += goalsScored;
  if (goalsScored > save.bestMatchGoals) save.bestMatchGoals = goalsScored;

  let packEarned: PackTier | null = null;
  let mascotUnlocked: OpponentSlug | null = null;
  const goalBonusCoins = Math.min(40, goalsScored * 6);
  let coinsEarned = 18 + goalBonusCoins;

  if (state.winner === "p1") {
    save.wins++;
    save.streak++;
    if (save.streak > save.bestStreak) save.bestStreak = save.streak;
    coinsEarned += 22 + state.aiTier * 8;
    // Winning earns a standard Mystery Pack (Tier 4 wins earn a Prismatic Holo Pack!)
    packEarned = state.mode === "ai" && state.aiTier >= 4 ? "holo-box" : "mystery";
    save.packs[packEarned]++;
    if (state.rivalSlug) {
      if (!save.beaten.includes(state.rivalSlug)) save.beaten.push(state.rivalSlug);
      const mId = rivalCardId(state.rivalSlug);
      if (!save.collection[mId]) {
        save.collection[mId] = { finish: state.aiTier >= 4 ? "foil" : "base", copies: 1 };
        mascotUnlocked = state.rivalSlug;
      }
    }
  } else if (state.winner === "draw") {
    save.draws++;
    coinsEarned += 10;
  } else {
    save.losses++;
    save.streak = 0;
  }

  save.coins += coinsEarned;
  return { packEarned, mascotUnlocked, coinsEarned, goalsScored };
}

export function buyPack(save: ClashSave, tier: PackTier): boolean {
  const cost = PACK_COST[tier];
  if (save.coins < cost) return false;
  save.coins -= cost;
  save.packs[tier]++;
  return true;
}

/**
 * Genuine scarce TCG rarity roll:
 * - Mystery Pack hit slot: 68% Foil, 27.5% Holo, 3.8% Hyper Rare, 0.7% Secret Rare!
 * - Prismatic Holo Pack hit slot: 86% Holo, 11.5% Hyper Rare, 2.5% Secret Rare!
 * - Champion Vault hit slot: 65% Holo, 27% Hyper Rare, 8% Secret Rare!
 * - 25-pack pity counter ensures dedicated fans always hit a Hyper/Secret chase eventually without making them easy!
 */
function rollFinishForSlot(tier: PackTier, slot: number, pityTriggered: boolean, rand: () => number): CardFinish {
  const r = rand();
  if (slot === 4) {
    if (pityTriggered) {
      return r < 0.18 ? "secret" : "hyper";
    }
    if (tier === "hyper-vault") {
      if (r < 0.08) return "secret";
      if (r < 0.35) return "hyper";
      return "holo";
    }
    if (tier === "holo-box") {
      if (r < 0.025) return "secret";
      if (r < 0.14) return "hyper";
      return "holo";
    }
    // Standard Mystery Matchday Pack hit slot
    if (r < 0.007) return "secret";
    if (r < 0.045) return "hyper";
    if (r < 0.32) return "holo";
    return "foil";
  }

  if (slot === 3) {
    if (tier === "hyper-vault") {
      if (r < 0.02) return "secret";
      if (r < 0.1) return "hyper";
      if (r < 0.55) return "holo";
      return "foil";
    }
    if (tier === "holo-box") {
      if (r < 0.005) return "secret";
      if (r < 0.035) return "hyper";
      if (r < 0.32) return "holo";
      return "foil";
    }
    if (r < 0.001) return "secret";
    if (r < 0.008) return "hyper";
    if (r < 0.07) return "holo";
    if (r < 0.34) return "foil";
    return "base";
  }

  // Slots 0..2
  if (tier === "hyper-vault") {
    if (r < 0.14) return "holo";
    if (r < 0.58) return "foil";
    return "base";
  }
  if (tier === "holo-box") {
    if (r < 0.06) return "holo";
    if (r < 0.36) return "foil";
    return "base";
  }
  if (r < 0.025) return "holo";
  if (r < 0.16) return "foil";
  return "base";
}

export function ripMysteryPack(save: ClashSave, tier: PackTier, seed = Date.now()): PackPull[] {
  if (save.packs[tier] <= 0) return [];
  save.packs[tier]--;
  save.packsOpened++;
  const rand = rng(seed);

  const pityTriggered = save.pityCounter >= PITY_THRESHOLD - 1;
  const playerPool = ALL_TEMPLATES.filter((t) => t.kind === "player");
  const awayPool = ALL_TEMPLATES.filter((t) => t.kind === "away");
  const rivalPool = ALL_TEMPLATES.filter((t) => t.kind === "rival");
  const supporterPool = ALL_TEMPLATES.filter((t) => t.kind === "supporter");
  const itemPool = ALL_TEMPLATES.filter((t) => t.kind === "item");
  const starPlayerPool = playerPool.filter((t) => t.baseOvr >= 64);
  const starAwayPool = awayPool.filter((t) => t.baseOvr >= 64);

  const pickedInPack = new Set<string>();
  const pulls: PackPull[] = [];
  let pulledHighRarity = false;

  const chooseTemplate = (finish: CardFinish, slot: number): CardTemplate => {
    let pool: CardTemplate[];
    if (finish === "secret") {
      const roll = rand();
      pool = roll < 0.62 ? [...LEGEND_TEMPLATES] : roll < 0.76 ? supporterPool : roll < 0.88 ? itemPool : roll < 0.94 ? starAwayPool : starPlayerPool;
    } else if (finish === "hyper") {
      const roll = rand();
      pool = roll < 0.48 ? [...LEGEND_TEMPLATES] : roll < 0.62 ? itemPool : roll < 0.74 ? supporterPool : roll < 0.86 ? starAwayPool : roll < 0.94 ? starPlayerPool : rivalPool;
    } else if (slot === 3 || slot === 4) {
      const roll = rand();
      pool = roll < 0.2 ? itemPool : roll < 0.34 ? supporterPool : roll < 0.56 ? starAwayPool : roll < 0.74 ? rivalPool : starPlayerPool;
    } else {
      const roll = rand();
      pool = roll < 0.14 ? itemPool : roll < 0.24 ? supporterPool : roll < 0.5 ? awayPool : roll < 0.66 ? rivalPool : playerPool;
    }

    const fresh = pool.filter((t) => !pickedInPack.has(t.id));
    const list = fresh.length ? fresh : pool;
    const upgradeable = list.filter((t) => {
      const cur = save.collection[t.id];
      return !cur || FINISH_RANK[finish] > FINISH_RANK[cur.finish];
    });
    if (upgradeable.length && rand() < 0.55) {
      return upgradeable[Math.floor(rand() * upgradeable.length)];
    }
    return list[Math.floor(rand() * list.length)];
  };

  for (let slot = 0; slot < 5; slot++) {
    const finish = rollFinishForSlot(tier, slot, pityTriggered, rand);
    if (finish === "hyper" || finish === "secret") pulledHighRarity = true;

    const tpl = chooseTemplate(finish, slot);
    pickedInPack.add(tpl.id);
    const card = instantiateCard(tpl.id, finish);

    const prev = save.collection[tpl.id];
    const isNewCard = !prev;
    const previousFinish = prev ? prev.finish : null;
    const isFinishUpgrade = Boolean(prev && FINISH_RANK[card.finish] > FINISH_RANK[prev.finish]);

    let coinsAwarded = 0;
    if (isNewCard) {
      save.collection[tpl.id] = { finish: card.finish, copies: 1 };
    } else {
      prev.copies++;
      if (isFinishUpgrade) {
        prev.finish = card.finish;
        coinsAwarded = 8;
      } else {
        coinsAwarded =
          card.finish === "secret" ? 50 : card.finish === "hyper" ? 30 : card.finish === "holo" ? 14 : card.finish === "foil" ? 8 : 4;
      }
      save.coins += coinsAwarded;
    }

    pulls.push({
      templateId: tpl.id,
      card,
      finish: card.finish,
      isNewCard,
      isFinishUpgrade,
      previousFinish,
      coinsAwarded,
      slotIndex: slot,
    });
  }

  pulls.sort((a, b) => FINISH_RANK[a.finish] - FINISH_RANK[b.finish] || a.card.ovr - b.card.ovr);
  pulls.forEach((p, idx) => {
    p.slotIndex = idx;
  });
  save.pityCounter = pulledHighRarity ? 0 : save.pityCounter + 1;
  return pulls;
}

export function claimDailyPack(save: ClashSave, todayYmd: string): boolean {
  if (save.lastDaily === todayYmd) return false;
  save.lastDaily = todayYmd;
  save.packs.mystery++;
  save.coins += 20;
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
  return save.packs.mystery + save.packs["holo-box"] + save.packs["hyper-vault"];
}

export function countByFinish(collection: Record<string, CollectionEntry>): Record<CardFinish, number> {
  const out: Record<CardFinish, number> = { base: 0, foil: 0, holo: 0, hyper: 0, secret: 0 };
  for (const entry of Object.values(collection)) out[entry.finish]++;
  return out;
}

export function localDateYmd(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
