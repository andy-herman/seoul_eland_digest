// K League Clash TCG: collectible card game engine, 5 holographic rarity finishes,
// interactive mystery booster packs with weighted odds + pity protection,
// 7-card deck building + 5-card hand tactical card duels with abilities & counter-play.
// Zero DOM dependencies so the headless verification suite runs directly in Node.

import { AI_TIER, OPPONENT_SLUGS, OPPONENTS, RIVAL_STRENGTH, SQUAD, rng, seedFromString, type OpponentSlug, type SquadPlayer } from "../h2h/data";
import { cardFor, type CardColor, type FcCard, type FcPos } from "../h2h/ratings";

export type StatKey = "pac" | "sho" | "pas" | "dri" | "def" | "phy";
export const STAT_KEYS: readonly StatKey[] = ["pac", "sho", "pas", "dri", "def", "phy"] as const;

/** 5 collectible card finishes, ordered from Base up to Secret Rare Gold-Rainbow. */
export type CardFinish = "base" | "foil" | "holo" | "hyper" | "secret";
export const FINISH_ORDER: readonly CardFinish[] = ["base", "foil", "holo", "hyper", "secret"] as const;

export const FINISH_RANK: Record<CardFinish, number> = {
  base: 0,
  foil: 1,
  holo: 2,
  hyper: 3,
  secret: 4,
};

export const FINISH_STAT_BONUS: Record<CardFinish, number> = {
  base: 0,
  foil: 1,
  holo: 2,
  hyper: 4,
  secret: 6,
};

export const FINISH_OVR_BONUS: Record<CardFinish, number> = {
  base: 0,
  foil: 1,
  holo: 3,
  hyper: 5,
  secret: 7,
};

export type PackTier = "mystery" | "holo-box" | "hyper-vault";
export const PACK_TIERS: readonly PackTier[] = ["mystery", "holo-box", "hyper-vault"] as const;

export const PACK_COST: Record<PackTier, number> = {
  mystery: 40,
  "holo-box": 95,
  "hyper-vault": 180,
};

export type RoundWinner = "seoul" | "rival" | "draw";
export type CardKind = "player" | "rival" | "legend" | "supporter";
export type BattleRole = "FWD" | "MID" | "DEF" | "GK" | "MASCOT" | "STAFF" | "SUP";
export type RivalArchetype = "keeper" | "wall" | "engine" | "wing" | "captain";
export type SynergyId = "founders" | "mokdong-icons" | "brazil-flair" | "squad-2026" | "mascot-pack" | "leoul-park";
export const SYNERGY_BONUS = 2;

export type AbilityId =
  | "dead-ball"
  | "playmaker"
  | "iron-wall"
  | "rapid-wing"
  | "aerial-power"
  | "clean-sheet"
  | "mokdong-roar"
  | "lucky-paw"
  | "rival-flair"
  | "tactical-plan"
  | "e3-chorus"
  | "drum-thunder"
  | "leoul-girls-spark";

export interface CardTemplate {
  id: string;
  kind: CardKind;
  name: string;
  korean: string;
  sublabel: string;
  baseOvr: number;
  pos: FcPos;
  role: BattleRole;
  baseColor: CardColor;
  baseStats: Record<StatKey, number>;
  styles: string[];
  ability: AbilityId;
  synergies: readonly SynergyId[];
  accent: string;
  artPath: string;
  thumbPath: string;
  /** Minimum finish this card can be pulled in (Legends are always Hyper or Secret!). */
  minFinish: CardFinish;
  /** Optional era label (e.g. "2015 · Wild Leoul Kit") and bilingual legend bio. */
  era?: string;
  bio?: { en: string; pt: string };
  /** Optional alternate sticker art (e.g. 2026 Away kit on Hyper/Secret squad pulls). */
  altArtPath?: string;
  /** Optional serial tag for Legends (e.g. "01/10"). */
  serial?: string;
  num?: number;
  slug?: OpponentSlug;
  isGk?: boolean;
  archetype?: RivalArchetype;
}

export interface ClashCard {
  id: string;
  templateId: string;
  kind: CardKind;
  finish: CardFinish;
  name: string;
  korean: string;
  sublabel: string;
  ovr: number;
  pos: FcPos;
  role: BattleRole;
  color: CardColor;
  stats: Record<StatKey, number>;
  styles: string[];
  ability: AbilityId;
  synergies: readonly SynergyId[];
  accent: string;
  artPath: string;
  thumbPath: string;
  era?: string;
  bio?: { en: string; pt: string };
  serial?: string;
  num?: number;
  slug?: OpponentSlug;
  isGk?: boolean;
  archetype?: RivalArchetype;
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
  { id: "paw-hunt", keys: ["paw-hunt-v1"], tier: "hyper-vault" },
  { id: "clap-for-seoul", keys: ["clap-v1"], tier: "mystery" },
  { id: "yut-nori", keys: ["yut-fc-v2"], tier: "holo-box" },
  { id: "tifo-master", keys: ["tifo-master-v1", "tifo-card-check-v1"], tier: "holo-box" },
  { id: "defend-mokdong", keys: ["defend-mokdong-v1"], tier: "holo-box" },
  { id: "quiz-night", keys: ["quiz-night-v1"], tier: "mystery" },
  { id: "keepy-uppy", keys: ["keepy-uppy-v1"], tier: "mystery" },
] as const;

export const DECK_SIZE = 7;
export const HAND_START = 5;
export const TOTAL_ROUNDS = 5;
export const ROAR_BONUS = 4;
export const STYLE_BONUS = 3;
export const ROLE_BONUS = 2;
export const PITY_THRESHOLD = 5;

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
  seoulAbilityBonus: number;
  rivalAbilityBonus: number;
  seoulRoleBonus: number;
  rivalRoleBonus: number;
  seoulSynergyBonus: number;
  seoulSynergyId: SynergyId | null;
  seoulCarryBonus: number;
  roarUsed: boolean;
  switchUsed: boolean;
  shieldTriggered: boolean;
  nextCarryGranted: number;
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
  seoulDrawPile: ClashCard[];
  rivalDeck: ClashCard[];
  activeSynergies: SynergyId[];
  pendingRivalCard: ClashCard | null;
  pendingRivalStat: StatKey | null;
  seoulCarryBonus: number;
  scoutAvailable: boolean;
  scoutedRound: number | null;
  switchAvailable: boolean;
  roarAvailable: boolean;
  seoulScore: number;
  rivalScore: number;
  seoulMargin: number;
  history: RoundRecord[];
  finished: boolean;
  winner: RoundWinner | null;
  seed: number;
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

export function playerCardId(num: number): string {
  return `p-${num}`;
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

function defaultAbilityFor(role: BattleRole, styles: string[]): AbilityId {
  if (role === "GK") return "clean-sheet";
  if (styles.some((s) => s === "Dead Ball" || s === "Power Shot" || s === "Finesse Shot")) return "dead-ball";
  if (styles.some((s) => s === "Incisive Pass" || s === "Pinged Pass" || s === "Whipped Pass" || s === "Long Ball Pass")) {
    return "playmaker";
  }
  if (role === "DEF") return "iron-wall";
  if (styles.some((s) => s === "Aerial" || s === "Power Header" || s === "Bruiser")) return "aerial-power";
  if (role === "FWD") return "rapid-wing";
  return "playmaker";
}

function buildPlayerTemplate(p: SquadPlayer): CardTemplate {
  const c: FcCard = cardFor(p.num);
  const role = posToRole(c.pos);
  const baseStats: Record<StatKey, number> = c.gk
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
  const syn: SynergyId[] = ["squad-2026"];
  if (p.nationality === "Brazil") syn.push("brazil-flair");
  return {
    id: playerCardId(p.num),
    kind: "player",
    name: p.en,
    korean: p.ko,
    sublabel: `#${p.num} · ${c.pos}`,
    baseOvr: c.ovr,
    pos: c.pos,
    role,
    baseColor: c.color,
    baseStats,
    styles: c.styles,
    ability: defaultAbilityFor(role, c.styles),
    synergies: syn,
    accent: "#0B1752",
    artPath: `h2h/stickers/${p.num}-home.webp`,
    altArtPath: `h2h/stickers/${p.num}-away.webp`,
    thumbPath: `h2h/heads/${p.num}.webp`,
    era: "2026 · Gradient of Motion",
    minFinish: "base",
    num: p.num,
    isGk: Boolean(c.gk),
  };
}

function buildRivalTemplate(slug: OpponentSlug): CardTemplate {
  const opp = OPPONENTS[slug];
  const tier = AI_TIER[slug];
  const ovr = 63 + tier * 2;
  const pos: FcPos = tier === 4 ? "ST" : tier === 3 ? "CAM" : tier === 2 ? "CB" : "RW";
  return {
    id: rivalCardId(slug),
    kind: "rival",
    name: opp.name,
    korean: opp.korean,
    sublabel: opp.club,
    baseOvr: ovr,
    pos,
    role: "MASCOT",
    baseColor: tier === 4 ? "gold" : tier >= 2 ? "silver" : "bronze",
    baseStats: {
      pac: clamp(ovr + (tier >= 3 ? 5 : 3), 40, 92),
      sho: clamp(ovr + (tier >= 3 ? 6 : 2), 40, 92),
      pas: clamp(ovr + 1, 40, 92),
      dri: clamp(ovr + 4, 40, 92),
      def: clamp(ovr - 2, 40, 92),
      phy: clamp(ovr + 3, 40, 92),
    },
    styles: [tier >= 3 ? "Power Shot" : "Rapid"],
    ability: "rival-flair",
    synergies: ["mascot-pack"],
    accent: opp.color,
    artPath: `h2h/mascot-heads/${slug}.webp`,
    thumbPath: `h2h/mascot-heads/${slug}.webp`,
    minFinish: "base",
    slug,
  };
}

/** 12 Exclusive Club Legends — 10 Historic Era Icons in period-accurate Seoul E-Land uniforms (2015–2024) + Leoul & Lenyang Mascot Icons! */
const LEGEND_TEMPLATES: readonly CardTemplate[] = [
  {
    id: "l-joo-min-kyu",
    kind: "legend",
    name: "Joo Min-kyu",
    korean: "주민규",
    sublabel: "#18 · 2015 LEGEND ST",
    baseOvr: 80,
    pos: "ST",
    role: "FWD",
    baseColor: "gold",
    baseStats: { pac: 76, sho: 86, pas: 74, dri: 78, def: 48, phy: 84 },
    styles: ["Power Shot", "Aerial"],
    ability: "aerial-power",
    synergies: ["founders"],
    accent: "#B38259",
    artPath: "clash/legends/joo-min-kyu-2015.webp",
    thumbPath: "clash/legends/joo-min-kyu-2015.webp",
    era: "2015 · Wild Leoul Inaugural Kit",
    bio: {
      en: "Seoul E-Land FC's all-time top goalscorer (39+ goals in 75 matches across 2015-16 & 2018), wearing the iconic 2015 all-over leopard-spot inaugural home kit.",
      pt: "Maior artilheiro da história do Seoul E-Land FC (39+ gols em 75 jogos entre 2015-16 e 2018), vestindo a lendária camisa inaugural de estampa de leopardo de 2015.",
    },
    minFinish: "hyper",
    serial: "01/12",
    num: 18,
  },
  {
    id: "l-kim-young-kwang",
    kind: "legend",
    name: "Kim Young-kwang",
    korean: "김영광 · 글로리",
    sublabel: "#1 · 2018 LEGEND GK",
    baseOvr: 80,
    pos: "GK",
    role: "GK",
    baseColor: "gold",
    baseStats: { pac: 64, sho: 55, pas: 80, dri: 79, def: 87, phy: 85 },
    styles: ["Quick Reflexes", "Footwork"],
    ability: "clean-sheet",
    synergies: ["founders"],
    accent: "#eab308",
    artPath: "clash/legends/kim-young-kwang-2018.webp",
    thumbPath: "clash/legends/kim-young-kwang-2018.webp",
    era: "2018-19 · Checkered Gold GK Captain",
    bio: {
      en: "Club all-time appearances leader (187 matches, 2015-2019), captain and 2018 K League 2 Best XI goalkeeper, pictured in the golden checkered keeper shirt.",
      pt: "Recordista histórico de jogos pelo clube (187 partidas, 2015-2019), capitão e goleiro da Seleção da K League 2 de 2018, com a camisa quadriculada dourada.",
    },
    minFinish: "hyper",
    serial: "02/12",
    num: 1,
    isGk: true,
  },
  {
    id: "l-tarabai",
    kind: "legend",
    name: "Edison Tarabai",
    korean: "타라바이",
    sublabel: "#11 · 2016 LEGEND FW",
    baseOvr: 79,
    pos: "ST",
    role: "FWD",
    baseColor: "gold",
    baseStats: { pac: 83, sho: 84, pas: 75, dri: 82, def: 46, phy: 78 },
    styles: ["Power Shot", "Rapid"],
    ability: "dead-ball",
    synergies: ["founders", "brazil-flair"],
    accent: "#B38259",
    artPath: "clash/legends/tarabai-2016.webp",
    thumbPath: "clash/legends/tarabai-2016.webp",
    era: "2016 · New Balance Leopard Panel Kit",
    bio: {
      en: "Seoul E-Land's all-time top foreign scorer (33 goals in 76 games, 2015-16), beloved at Jamsil Leoul Park in the 2016 gold leopard-panel New Balance shirt.",
      pt: "Maior artilheiro estrangeiro da história do Seoul E-Land (33 gols em 76 jogos, 2015-16), ídolo em Jamsil vestindo o manto New Balance de 2016 com painéis de leopardo.",
    },
    minFinish: "hyper",
    serial: "03/12",
    num: 11,
  },
  {
    id: "l-kim-jae-sung",
    kind: "legend",
    name: "Kim Jae-sung",
    korean: "김재성",
    sublabel: "#7 · 2015 FIRST CAPTAIN",
    baseOvr: 78,
    pos: "CM",
    role: "MID",
    baseColor: "gold",
    baseStats: { pac: 75, sho: 77, pas: 85, dri: 81, def: 72, phy: 76 },
    styles: ["Pinged Pass", "Incisive Pass"],
    ability: "playmaker",
    synergies: ["founders"],
    accent: "#B38259",
    artPath: "clash/legends/kim-jae-sung-2015.webp",
    thumbPath: "clash/legends/kim-jae-sung-2015.webp",
    era: "2015 · Inaugural Captain Wild Leoul",
    bio: {
      en: "Seoul E-Land's inaugural 2015 Club Captain, 2010 World Cup midfielder, and club assist pioneer (13+ assists), wearing the first-ever leopard-print kit and armband.",
      pt: "Primeiro capitão da história do Seoul E-Land em 2015, meio-campista da Copa de 2010 e líder histórico de assistências, vestindo a camisa inaugural de leopardo.",
    },
    minFinish: "hyper",
    serial: "04/12",
    num: 7,
  },
  {
    id: "l-cho-won-hee",
    kind: "legend",
    name: "Cho Won-hee",
    korean: "조원희",
    sublabel: "#4 · 2015 ICON CDM",
    baseOvr: 78,
    pos: "CDM",
    role: "DEF",
    baseColor: "gold",
    baseStats: { pac: 74, sho: 68, pas: 78, dri: 74, def: 85, phy: 84 },
    styles: ["Intercept", "Bruiser"],
    ability: "iron-wall",
    synergies: ["founders"],
    accent: "#113EAE",
    artPath: "clash/legends/cho-won-hee-2015.webp",
    thumbPath: "clash/legends/cho-won-hee-2015.webp",
    era: "2015 · 2nd-Half Classic NB Kit",
    bio: {
      en: "Inaugural 2015 marquee signing and former Premier League & 2006 World Cup midfielder, anchored the debut season in New Balance's clean late-2015 navy & gold kit.",
      pt: "Contratação de peso da estreia em 2015, ex-Premier League e Copa de 2006, comandou o meio-campo com o clássico uniforme New Balance azul-marinho e dourado de 2015.",
    },
    minFinish: "hyper",
    serial: "05/12",
    num: 4,
  },
  {
    id: "l-jeon-min-gwang",
    kind: "legend",
    name: "Jeon Min-gwang",
    korean: "전민광",
    sublabel: "#22 · 2017 LEGEND CB",
    baseOvr: 78,
    pos: "CB",
    role: "DEF",
    baseColor: "gold",
    baseStats: { pac: 75, sho: 58, pas: 74, dri: 71, def: 85, phy: 86 },
    styles: ["Aerial", "Anticipate"],
    ability: "iron-wall",
    synergies: ["founders"],
    accent: "#B38259",
    artPath: "clash/legends/jeon-min-gwang-2017.webp",
    thumbPath: "clash/legends/jeon-min-gwang-2017.webp",
    era: "2017 · Blended Leopard Home Kit",
    bio: {
      en: "2015 rookie draft pick who made 107 club appearances (2015-2018) and anchored the backline in the 2017 gold leopard-shoulder New Balance jersey.",
      pt: "Revelado no draft de 2015 com 107 jogos pelo clube (2015-2018), foi paredão na zaga vestindo a camisa New Balance de 2017 com ombros de leopardo.",
    },
    minFinish: "hyper",
    serial: "06/12",
    num: 22,
  },
  {
    id: "l-leandro",
    kind: "legend",
    name: "Leandro Ribeiro",
    korean: "레안드로",
    sublabel: "#70 · 2020 BEST XI LW",
    baseOvr: 79,
    pos: "LW",
    role: "FWD",
    baseColor: "gold",
    baseStats: { pac: 87, sho: 80, pas: 82, dri: 86, def: 48, phy: 72 },
    styles: ["Rapid", "Technical"],
    ability: "rapid-wing",
    synergies: ["mokdong-icons", "brazil-flair"],
    accent: "#38bdf8",
    artPath: "clash/legends/leandro-2020.webp",
    thumbPath: "clash/legends/leandro-2020.webp",
    era: "2020 · Wild Leoul Reboot Kit",
    bio: {
      en: "Club-record signing and 2020 K League 2 Best XI electric Brazilian winger (10 goals, 9 assists in 2020), rocking the beloved 2020 leopard-chest reboot uniform.",
      pt: "Contratação recorde do clube e destaque da Seleção da K League 2 em 2020 (10 gols e 9 assistências), vestindo o uniforme de 2020 com o leopardo estilizado no peito.",
    },
    minFinish: "hyper",
    serial: "07/12",
    num: 70,
  },
  {
    id: "l-cadenazzi",
    kind: "legend",
    name: "Felipe Cadenazzi",
    korean: "까데나시",
    sublabel: "#9 · 2022 MOKDONG ST",
    baseOvr: 78,
    pos: "ST",
    role: "FWD",
    baseColor: "gold",
    baseStats: { pac: 73, sho: 84, pas: 72, dri: 76, def: 46, phy: 86 },
    styles: ["Power Header", "Aerial"],
    ability: "aerial-power",
    synergies: ["mokdong-icons"],
    accent: "#38bdf8",
    artPath: "clash/legends/cadenazzi-2022.webp",
    thumbPath: "clash/legends/cadenazzi-2022.webp",
    era: "2022 · Mokdong Debut Polo Collar",
    bio: {
      en: "Towering Argentine #9 who led the line during Seoul E-Land's very first season at Mokdong Stadium in 2022, sporting the crisp white polo-collar leopard kit.",
      pt: "Centroavante argentino camisa #9 que comandou o ataque na estreia do Seoul E-Land no Estádio de Mokdong em 2022, com a elegante camisa de gola polo branca.",
    },
    minFinish: "hyper",
    serial: "08/12",
    num: 9,
  },
  {
    id: "l-byun-kyung-jun",
    kind: "legend",
    name: "Byun Kyung-jun",
    korean: "변경준 · Change Jun",
    sublabel: "#16 · 2023 ICON LW",
    baseOvr: 78,
    pos: "LW",
    role: "FWD",
    baseColor: "gold",
    baseStats: { pac: 85, sho: 79, pas: 78, dri: 84, def: 54, phy: 73 },
    styles: ["Quick Step", "Technical"],
    ability: "rapid-wing",
    synergies: ["mokdong-icons"],
    accent: "#f97316",
    artPath: "clash/legends/byun-kyung-jun-2023.webp",
    thumbPath: "clash/legends/byun-kyung-jun-2023.webp",
    era: "2023 · Han River Bridge Stripes Kit",
    bio: {
      en: "Fan-favorite 'Change Jun' (118+ appearances, 25 goals, 2023-26), pictured celebrating in the 2023 vertical leopard-stripe kit inspired by Seoul's Han River bridges.",
      pt: "Xodó da torcida conhecido como 'Change Jun' (118+ jogos e 25 gols, 2023-26), comemorando com a camisa de listras verticais de 2023 inspirada nas pontes do Rio Han.",
    },
    minFinish: "hyper",
    serial: "09/12",
    num: 16,
  },
  {
    id: "l-bruno-silva",
    kind: "legend",
    name: "Bruno Silva",
    korean: "브루노 실바",
    sublabel: "#29 · 2024 PLAYOFF HERO",
    baseOvr: 79,
    pos: "RW",
    role: "FWD",
    baseColor: "gold",
    baseStats: { pac: 84, sho: 83, pas: 79, dri: 85, def: 52, phy: 76 },
    styles: ["Finesse Shot", "Rapid"],
    ability: "dead-ball",
    synergies: ["mokdong-icons", "brazil-flair"],
    accent: "#EB003B",
    artPath: "clash/legends/bruno-silva-2024.webp",
    thumbPath: "clash/legends/bruno-silva-2024.webp",
    era: "2024 · 10th-Anniversary Armor Kit",
    bio: {
      en: "2024 top scorer (10 goals, 5 assists) who struck in the historic Promotion Playoff against Jeonbuk, dressed in the metallic-gold 10th-anniversary warrior-collar home shirt.",
      pt: "Artilheiro do time em 2024 (10 gols e 5 assistências) e autor de gol nos históricos playoffs contra o Jeonbuk, com o manto dourado de 10 anos do clube.",
    },
    minFinish: "hyper",
    serial: "10/12",
    num: 29,
  },
  {
    id: "s-leoul",
    kind: "legend",
    name: "Leoul · King of Mokdong",
    korean: "레울 · 목동의 왕",
    sublabel: "ICON · MASCOT",
    baseOvr: 79,
    pos: "ST",
    role: "MASCOT",
    baseColor: "gold",
    baseStats: { pac: 81, sho: 82, pas: 77, dri: 83, def: 72, phy: 81 },
    styles: ["Power Shot", "Rapid"],
    ability: "mokdong-roar",
    synergies: ["mokdong-icons", "mascot-pack"],
    accent: "#B38259",
    artPath: "leoul-celebrate.webp",
    thumbPath: "leoul-ready.webp",
    era: "2026 · Mokdong Crown Edition",
    bio: {
      en: "Seoul E-Land FC's royal leopard mascot leading the Mokdong north stand in the 2026 navy E-LAND shirt.",
      pt: "O leopardo mascote oficial do Seoul E-Land FC comandando a arquibancada norte de Mokdong com a camisa 2026.",
    },
    minFinish: "hyper",
    serial: "11/12",
  },
  {
    id: "s-lenyang",
    kind: "legend",
    name: "Lenyang · Starry Charm",
    korean: "레냥 · 별빛 마스코트",
    sublabel: "ICON · MASCOT",
    baseOvr: 78,
    pos: "CAM",
    role: "MASCOT",
    baseColor: "gold",
    baseStats: { pac: 83, sho: 76, pas: 82, dri: 85, def: 71, phy: 73 },
    styles: ["Technical", "Incisive Pass"],
    ability: "lucky-paw",
    synergies: ["mokdong-icons", "mascot-pack"],
    accent: "#113EAE",
    artPath: "lenyang-starry.webp",
    thumbPath: "lenyang-ready.webp",
    era: "2026 · Starry Mokdong Edition",
    bio: {
      en: "Leoul's mischievous kitten sidekick whose Lucky Paw nullifies rival bonuses and shines in holographic prism foil.",
      pt: "A mascote felina parceira do Leoul, cuja Pata da Sorte anula bônus rivais e brilha em holografia prismática.",
    },
    minFinish: "hyper",
    serial: "12/12",
  },
];

/** 5 Matchday Spirit Cards — Head Coach Kim Do-gyun, Supporters (NUEVO & Guncheong), Leoul Girls Cheerleaders & Cheer Captain! */
const SUPPORTER_TEMPLATES: readonly CardTemplate[] = [
  {
    id: "c-kim-do-gyun",
    kind: "supporter",
    name: "Kim Do-gyun · Head Coach",
    korean: "김도균 감독",
    sublabel: "HEAD COACH · MGR",
    baseOvr: 75,
    pos: "CAM",
    role: "STAFF",
    baseColor: "gold",
    baseStats: { pac: 66, sho: 70, pas: 81, dri: 72, def: 79, phy: 76 },
    styles: ["Pinged Pass", "Anticipate"],
    ability: "tactical-plan",
    synergies: ["leoul-park", "squad-2026"],
    accent: "#0B1752",
    artPath: "clash/club/kim-do-gyun-coach.webp",
    thumbPath: "clash/club/kim-do-gyun-coach.webp",
    era: "2024-26 · Touchline Architect",
    bio: {
      en: "Seoul E-Land FC head coach since December 2023. Guided the club to consecutive promotion playoffs with brave, front-foot pressing football.",
      pt: "Técnico do Seoul E-Land FC desde dezembro de 2023. Levou o clube a playoffs consecutivos de acesso com futebol ofensivo e pressão alta.",
    },
    minFinish: "foil",
    serial: "S1/05",
  },
  {
    id: "c-nuevo",
    kind: "supporter",
    name: "NUEVO Supporters",
    korean: "누에보 · E3 서포터즈",
    sublabel: "SUPPORTERS · EST. 2018",
    baseOvr: 74,
    pos: "CM",
    role: "SUP",
    baseColor: "gold",
    baseStats: { pac: 77, sho: 72, pas: 80, dri: 78, def: 71, phy: 75 },
    styles: ["Incisive Pass", "Relentless"],
    ability: "e3-chorus",
    synergies: ["leoul-park"],
    accent: "#113EAE",
    artPath: "clash/club/supporters-nuevo.webp",
    thumbPath: "clash/club/supporters-nuevo.webp",
    era: "Est. 2018 · Section E3 Voice",
    bio: {
      en: "Founded in 2018, NUEVO blends 'New', 'Nu-e' (Jamsil) and 'Voice' — carrying Seoul E-Land's songs from Section E3 with megaphones, flags and nonstop energy.",
      pt: "Fundada em 2018, a torcida NUEVO une 'Novo', 'Nu-e' (Jamsil) e 'Voz', puxando os cantos do Seoul E-Land no Setor E3 com megafones, bandeiras e paixão.",
    },
    minFinish: "base",
    serial: "S2/05",
  },
  {
    id: "c-guncheong",
    kind: "supporter",
    name: "Guncheong Drum Corps",
    korean: "군청 · 울트라마린 서포터즈",
    sublabel: "SUPPORTERS · EST. 2023",
    baseOvr: 75,
    pos: "CDM",
    role: "SUP",
    baseColor: "gold",
    baseStats: { pac: 73, sho: 75, pas: 74, dri: 72, def: 80, phy: 82 },
    styles: ["Bruiser", "Relentless"],
    ability: "drum-thunder",
    synergies: ["leoul-park"],
    accent: "#0B1752",
    artPath: "clash/club/supporters-guncheong.webp",
    thumbPath: "clash/club/supporters-guncheong.webp",
    era: "Est. 2023 · E3 & S Drum Ultras",
    bio: {
      en: "Named for Seoul E-Land's deep ultramarine navy (군청), this booming drum-and-flag supporters group shakes Leoul Park from Sections E3 and S.",
      pt: "Batizada em homenagem ao azul-marinho profundo do clube (군청), a torcida faz o Leoul Park tremer com bumbos e bandeirões nos setores E3 e S.",
    },
    minFinish: "base",
    serial: "S3/05",
  },
  {
    id: "c-leoul-girls",
    kind: "supporter",
    name: "Leoul Girls Cheerleaders",
    korean: "레울걸스 · 치어리더팀",
    sublabel: "CHEER SQUAD · LEOUL PARK",
    baseOvr: 74,
    pos: "RW",
    role: "SUP",
    baseColor: "gold",
    baseStats: { pac: 81, sho: 73, pas: 77, dri: 82, def: 68, phy: 72 },
    styles: ["Rapid", "Technical"],
    ability: "leoul-girls-spark",
    synergies: ["leoul-park"],
    accent: "#B38259",
    artPath: "clash/club/cheerleaders-leoul-girls.webp",
    thumbPath: "clash/club/cheerleaders-leoul-girls.webp",
    era: "2026 · Official Cheer Squad",
    bio: {
      en: "Seoul E-Land FC's official cheerleading squad (레울걸스) bringing electric matchday choreography and navy-and-gold pom-pom energy to Mokdong Stadium.",
      pt: "A equipe oficial de líderes de torcida do Seoul E-Land FC (레울걸스), levantando o Estádio de Mokdong com coreografias e pompons azul e dourado.",
    },
    minFinish: "base",
    serial: "S4/05",
  },
  {
    id: "c-cheer-captain",
    kind: "supporter",
    name: "Cheer Captain · Song Jong-min",
    korean: "송종민 응원단장",
    sublabel: "CHEER CAPTAIN · STANDS",
    baseOvr: 74,
    pos: "CAM",
    role: "SUP",
    baseColor: "gold",
    baseStats: { pac: 78, sho: 78, pas: 79, dri: 76, def: 71, phy: 78 },
    styles: ["Power Shot", "Relentless"],
    ability: "mokdong-roar",
    synergies: ["leoul-park"],
    accent: "#EB003B",
    artPath: "clash/club/cheer-captain-mokdong.webp",
    thumbPath: "clash/club/cheer-captain-mokdong.webp",
    era: "2026 · Leoul Park Stage Leader",
    bio: {
      en: "Seoul E-Land's official stadium cheer captain leading thousands of fans through '짝짝 짝짝짝 서울!' and Song of Seoul every matchday.",
      pt: "O puxador oficial de torcida do Seoul E-Land, comandando milhares de vozes em '짝짝 짝짝짝 서울!' e na Canção de Seoul em cada partida.",
    },
    minFinish: "base",
    serial: "S5/05",
  },
];

export const ALL_TEMPLATES: readonly CardTemplate[] = [
  ...SQUAD.map(buildPlayerTemplate),
  ...OPPONENT_SLUGS.map(buildRivalTemplate),
  ...LEGEND_TEMPLATES,
  ...SUPPORTER_TEMPLATES,
];

export const TEMPLATE_BY_ID: Record<string, CardTemplate> = Object.fromEntries(ALL_TEMPLATES.map((t) => [t.id, t]));

export function allCardIds(): string[] {
  return ALL_TEMPLATES.map((t) => t.id);
}

export function instantiateCard(templateId: string, finish: CardFinish = "base"): ClashCard {
  const tpl = TEMPLATE_BY_ID[templateId];
  if (!tpl) throw new Error(`Unknown card template: ${templateId}`);
  const effectiveFinish = FINISH_RANK[finish] < FINISH_RANK[tpl.minFinish] ? tpl.minFinish : finish;
  const statAdd = FINISH_STAT_BONUS[effectiveFinish];
  const ovr = clamp(tpl.baseOvr + FINISH_OVR_BONUS[effectiveFinish], 50, 96);
  const stats = {} as Record<StatKey, number>;
  for (const k of STAT_KEYS) {
    stats[k] = clamp(tpl.baseStats[k] + statAdd, 24, 99);
  }
  const color: CardColor = ovr >= 75 || effectiveFinish === "hyper" || effectiveFinish === "secret" ? "gold" : tpl.baseColor;
  // On 2026 squad players, pulling Hyper Rare or Secret Rare showcases their alternate 2026 Away sticker kit!
  const useAltArt = Boolean(tpl.altArtPath && (effectiveFinish === "hyper" || effectiveFinish === "secret"));
  return {
    id: `${tpl.id}:${effectiveFinish}`,
    templateId: tpl.id,
    kind: tpl.kind,
    finish: effectiveFinish,
    name: tpl.name,
    korean: tpl.korean,
    sublabel: tpl.sublabel,
    ovr,
    pos: tpl.pos,
    role: tpl.role,
    color,
    stats,
    styles: tpl.styles,
    ability: tpl.ability,
    synergies: tpl.synergies,
    accent: tpl.accent,
    artPath: useAltArt ? tpl.altArtPath! : tpl.artPath,
    thumbPath: tpl.thumbPath,
    era: tpl.era,
    bio: tpl.bio,
    serial: tpl.serial,
    num: tpl.num,
    slug: tpl.slug,
    isGk: tpl.isGk,
    archetype: tpl.archetype,
  };
}

const RIVAL_ARCHETYPES: {
  archetype: RivalArchetype;
  pos: FcPos;
  role: BattleRole;
  ovrOffset: number;
  deltas: Record<StatKey, number>;
  style: string;
  ability: AbilityId;
}[] = [
  { archetype: "keeper", pos: "GK", role: "GK", ovrOffset: 0, deltas: { pac: -14, sho: -22, pas: 2, dri: 2, def: 9, phy: 7 }, style: "Quick Reflexes", ability: "clean-sheet" },
  { archetype: "wall", pos: "CB", role: "DEF", ovrOffset: 0, deltas: { pac: -6, sho: -20, pas: -2, dri: -8, def: 9, phy: 10 }, style: "Bruiser", ability: "iron-wall" },
  { archetype: "engine", pos: "CM", role: "MID", ovrOffset: 0, deltas: { pac: 1, sho: -2, pas: 9, dri: 6, def: 3, phy: 3 }, style: "Pinged Pass", ability: "playmaker" },
  { archetype: "wing", pos: "LW", role: "FWD", ovrOffset: 1, deltas: { pac: 10, sho: 4, pas: 1, dri: 9, def: -22, phy: -4 }, style: "Rapid", ability: "rapid-wing" },
  { archetype: "captain", pos: "ST", role: "FWD", ovrOffset: 2, deltas: { pac: 5, sho: 10, pas: 0, dri: 5, def: -22, phy: 7 }, style: "Power Shot", ability: "dead-ball" },
];

const CLASH_TIER_OVR: Record<1 | 2 | 3 | 4, number> = { 1: 64, 2: 68, 3: 72, 4: 76 };

export function buildRivalDeck(slug: OpponentSlug, seed = 1): ClashCard[] {
  const opp = OPPONENTS[slug];
  const tier = AI_TIER[slug];
  const baseOvr = CLASH_TIER_OVR[tier];
  const strengthNudge = Math.round((RIVAL_STRENGTH[slug] - 73) / 14);
  const rand = rng(seedFromString(`tcg-rival:${slug}:${seed}`));

  const cards: ClashCard[] = RIVAL_ARCHETYPES.map((arch) => {
    const finish: CardFinish =
      tier === 4 && arch.archetype === "captain"
        ? "hyper"
        : tier >= 3 && (arch.archetype === "captain" || arch.archetype === "wing")
          ? "holo"
          : tier >= 2 && arch.archetype === "captain"
            ? "foil"
            : "base";
    const ovr = clamp(baseOvr + arch.ovrOffset + strengthNudge, 56, 86);
    const stats = {} as Record<StatKey, number>;
    for (const k of STAT_KEYS) {
      stats[k] = clamp(ovr + arch.deltas[k], 24, 95);
    }
    const color: CardColor = ovr >= 75 || finish === "hyper" ? "gold" : ovr >= 65 ? "silver" : "bronze";
    return {
      id: `${rivalCardId(slug)}:${arch.archetype}`,
      templateId: rivalCardId(slug),
      kind: "rival",
      finish,
      name: opp.name,
      korean: opp.korean,
      sublabel: opp.club,
      ovr,
      pos: arch.pos,
      role: arch.role,
      color,
      stats,
      styles: [arch.style],
      ability: arch.ability,
      synergies: ["mascot-pack"],
      accent: opp.color,
      artPath: `h2h/mascot-heads/${slug}.webp`,
      thumbPath: `h2h/mascot-heads/${slug}.webp`,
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

export function matchingStyle(card: ClashCard, stat: StatKey): string | null {
  for (const st of card.styles) {
    if (STYLE_STAT_MAP[st] === stat) return st;
  }
  return null;
}

export function roleMatchupBonus(attacker: BattleRole, defender: BattleRole, stat: StatKey): number {
  if (attacker === "GK" && (stat === "def" || stat === "phy")) return ROLE_BONUS;
  if (attacker === "STAFF" && (stat === "pas" || stat === "def")) return ROLE_BONUS;
  if (attacker === "SUP" && defender !== "SUP") return ROLE_BONUS;
  if (attacker === "MASCOT" && defender !== "MASCOT") return ROLE_BONUS;
  if (attacker === "FWD" && defender === "DEF") return ROLE_BONUS;
  if (attacker === "DEF" && defender === "MID") return ROLE_BONUS;
  if (attacker === "MID" && defender === "FWD") return ROLE_BONUS;
  return 0;
}

export function evaluateAbility(
  card: ClashCard,
  stat: StatKey,
): { bonus: number; shields: boolean; carryNext: number } {
  let bonus = 0;
  let shields = false;
  let carryNext = 0;

  if (card.finish === "hyper" || card.finish === "secret") {
    bonus += 2;
  }

  switch (card.ability) {
    case "dead-ball":
      if (stat === "sho" || stat === "pas") bonus += 3;
      break;
    case "playmaker":
      if (stat === "pas" || stat === "dri") bonus += 2;
      carryNext = 3;
      break;
    case "iron-wall":
      if (stat === "def" || stat === "phy") bonus += 3;
      shields = true;
      break;
    case "rapid-wing":
      if (stat === "pac" || stat === "dri") bonus += 3;
      break;
    case "aerial-power":
      if (stat === "phy" || stat === "sho") bonus += 3;
      break;
    case "clean-sheet":
      if (stat === "def" || stat === "phy") bonus += 4;
      shields = stat === "def" || stat === "phy";
      break;
    case "mokdong-roar":
      bonus += 4;
      carryNext = 2;
      break;
    case "lucky-paw":
      if (stat === "dri" || stat === "pas" || stat === "pac") bonus += 3;
      shields = true;
      break;
    case "rival-flair":
      if (stat === "pac" || stat === "sho") bonus += 2;
      break;
    case "tactical-plan":
      if (stat === "pas" || stat === "def") bonus += 3;
      carryNext = 4;
      break;
    case "e3-chorus":
      if (stat === "pas" || stat === "dri") bonus += 3;
      carryNext = 3;
      break;
    case "drum-thunder":
      if (stat === "phy" || stat === "def") bonus += 3;
      shields = true;
      break;
    case "leoul-girls-spark":
      if (stat === "pac" || stat === "dri") bonus += 3;
      carryNext = 3;
      break;
  }
  return { bonus, shields, carryNext };
}

/** Compute active synergies from a 7-card deck (2+ cards sharing a SynergyId activates +2 for those cards). */
export function computeDeckSynergies(cards: readonly ClashCard[]): SynergyId[] {
  const counts: Partial<Record<SynergyId, number>> = {};
  for (const c of cards) {
    for (const s of c.synergies) {
      counts[s] = (counts[s] ?? 0) + 1;
    }
  }
  const active: SynergyId[] = [];
  for (const [k, v] of Object.entries(counts) as [SynergyId, number][]) {
    const need = k === "squad-2026" ? 3 : 2;
    if (v >= need) active.push(k);
  }
  return active;
}

export function cardActiveSynergy(card: ClashCard, activeSynergies: readonly SynergyId[]): SynergyId | null {
  for (const s of card.synergies) {
    if (activeSynergies.includes(s)) return s;
  }
  return null;
}

export function previewCardStat(
  card: ClashCard,
  stat: StatKey,
  opts?: { roar?: boolean; carry?: number; activeSynergies?: readonly SynergyId[] },
): { base: number; styleBonus: number; styleName: string | null; abilityBonus: number; synergyBonus: number; total: number } {
  const base = card.stats[stat];
  const styleName = matchingStyle(card, stat);
  const styleBonus = styleName ? STYLE_BONUS : 0;
  const ab = evaluateAbility(card, stat);
  const synergyBonus = opts?.activeSynergies && cardActiveSynergy(card, opts.activeSynergies) ? SYNERGY_BONUS : 0;
  const carry = opts?.carry ?? 0;
  const roar = opts?.roar ? ROAR_BONUS : 0;
  return {
    base,
    styleBonus,
    styleName,
    abilityBonus: ab.bonus,
    synergyBonus,
    total: base + styleBonus + ab.bonus + synergyBonus + carry + roar,
  };
}

export function createDefaultSave(): ClashSave {
  const collection: Record<string, CollectionEntry> = {};
  for (const id of STARTER_CARD_IDS) {
    const startFinish: CardFinish = id === "p-7" || id === "c-kim-do-gyun" ? "foil" : "base";
    collection[id] = { finish: startFinish, copies: 1 };
  }
  return {
    collection,
    beaten: [],
    // Welcome PoC starter bundle: 1 guaranteed Hyper Mystery Vault + 1 Prismatic Holo Pack + 2 Mystery Packs!
    packs: { mystery: 2, "holo-box": 1, "hyper-vault": 1 },
    coins: 100,
    pityCounter: 0,
    packsOpened: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    streak: 0,
    bestStreak: 0,
    lastDaily: null,
    claimedGames: [],
    deck: ["p-7", "p-16", "p-5", "p-10", "p-1", "c-kim-do-gyun", "p-90"],
  };
}

export function sanitizeSave(raw: Record<string, unknown> | null | undefined): ClashSave {
  const def = createDefaultSave();
  if (!raw || typeof raw !== "object") return def;

  const collection: Record<string, CollectionEntry> = { ...def.collection };

  if (Array.isArray(raw.owned)) {
    for (const id of raw.owned) {
      if (typeof id === "string" && TEMPLATE_BY_ID[id] && !collection[id]) {
        collection[id] = { finish: TEMPLATE_BY_ID[id].minFinish, copies: 1 };
      }
    }
  }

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
  const hasV2Packs = "mystery" in rawPacks || "holo-box" in rawPacks || "hyper-vault" in rawPacks;
  const packs: Record<PackTier, number> = hasV2Packs
    ? {
        mystery: Math.max(0, Number(rawPacks.mystery) || 0),
        "holo-box": Math.max(0, Number(rawPacks["holo-box"]) || 0),
        "hyper-vault": Math.max(0, Number(rawPacks["hyper-vault"]) || 0),
      }
    : { ...def.packs };

  const validDeck = Array.isArray(raw.deck)
    ? [
        ...new Set(
          raw.deck
            .map((x) => (typeof x === "number" ? playerCardId(x) : typeof x === "string" ? x : ""))
            .filter((id) => Boolean(id && collection[id] && TEMPLATE_BY_ID[id])),
        ),
      ]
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
    (a, b) => b.ovr - a.ovr || FINISH_RANK[b.finish] - FINISH_RANK[a.finish],
  );
  const picked: string[] = [];
  const wantRoles: BattleRole[] = ["GK", "DEF", "MID", "FWD"];
  for (const r of wantRoles) {
    const match = cards.find((c) => c.role === r && !picked.includes(c.templateId));
    if (match) picked.push(match.templateId);
  }
  for (const c of cards) {
    if (picked.length >= DECK_SIZE) break;
    if (!picked.includes(c.templateId)) picked.push(c.templateId);
  }
  return picked.slice(0, DECK_SIZE);
}

export function chooseRivalStat(card: ClashCard, tier: 1 | 2 | 3 | 4, seedKey: string): StatKey {
  const ranked = [...STAT_KEYS].sort((a, b) => previewCardStat(card, b).total - previewCardStat(card, a).total);
  const rand = rng(seedFromString(seedKey));
  const roll = rand();
  if (tier === 1) {
    if (roll < 0.45) return ranked[0];
    if (roll < 0.8) return ranked[1];
    return ranked[2];
  }
  if (tier === 2) return roll < 0.7 ? ranked[0] : ranked[1];
  if (tier === 3) return roll < 0.88 ? ranked[0] : ranked[1];
  return ranked[0];
}

export function startMatch(save: ClashSave, rival: OpponentSlug, seed = Date.now()): MatchState {
  const deckIds = save.deck.filter((id) => Boolean(save.collection[id] && TEMPLATE_BY_ID[id]));
  const finalIds = deckIds.length === DECK_SIZE ? deckIds : bestOwnedDeck(save.collection);
  const rand = rng(seed);
  const shuffled = finalIds.map((id) => instantiateCard(id, save.collection[id]?.finish ?? "base"));
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const seoulHand = shuffled.slice(0, HAND_START);
  const seoulDrawPile = shuffled.slice(HAND_START);
  const rivalDeck = buildRivalDeck(rival, seed);
  const activeSynergies = computeDeckSynergies(shuffled);

  return {
    rival,
    tier: AI_TIER[rival],
    round: 1,
    initiative: "seoul",
    seoulHand,
    seoulDrawPile,
    rivalDeck,
    activeSynergies,
    pendingRivalCard: null,
    pendingRivalStat: null,
    seoulCarryBonus: 0,
    scoutAvailable: true,
    scoutedRound: null,
    switchAvailable: true,
    roarAvailable: true,
    seoulScore: 0,
    rivalScore: 0,
    seoulMargin: 0,
    history: [],
    finished: false,
    winner: null,
    seed,
  };
}

export function prepareTurn(state: MatchState): void {
  if (state.finished) return;
  if (state.initiative === "rival" && !state.pendingRivalCard) {
    const rCard = state.rivalDeck[0];
    state.pendingRivalCard = rCard;
    state.pendingRivalStat = chooseRivalStat(rCard, state.tier, `ai-call:${state.seed}:${state.round}:${state.rival}`);
  }
}

export function useTacticalScout(state: MatchState): ClashCard | null {
  if (state.finished || !state.scoutAvailable || state.rivalDeck.length === 0) return null;
  state.scoutAvailable = false;
  state.scoutedRound = state.round;
  return state.rivalDeck[0];
}

export function playHandCard(
  state: MatchState,
  handIndex: number,
  chosenStat: StatKey | null,
  useRoar = false,
  useSwitch = false,
): RoundRecord {
  if (state.finished || state.round > TOTAL_ROUNDS) {
    throw new Error("Match is already finished");
  }
  if (handIndex < 0 || handIndex >= state.seoulHand.length) {
    throw new Error(`Invalid hand index ${handIndex}`);
  }
  prepareTurn(state);

  const [seoulCard] = state.seoulHand.splice(handIndex, 1);
  const rivalCard = state.pendingRivalCard ?? state.rivalDeck[0];
  state.rivalDeck.shift();

  const chooser = state.initiative;
  const switchUsed = Boolean(useSwitch && state.switchAvailable && chooser === "rival" && chosenStat);
  if (switchUsed) state.switchAvailable = false;

  const stat: StatKey =
    chooser === "seoul" || switchUsed
      ? (chosenStat ?? STAT_KEYS[0])
      : (state.pendingRivalStat ?? chooseRivalStat(rivalCard, state.tier, `ai-fb:${state.seed}:${state.round}`));

  state.pendingRivalCard = null;
  state.pendingRivalStat = null;

  const roarUsed = Boolean(useRoar && state.roarAvailable);
  if (roarUsed) state.roarAvailable = false;

  const sStyleName = matchingStyle(seoulCard, stat);
  const rStyleName = matchingStyle(rivalCard, stat);
  let seoulStyleBonus = sStyleName ? STYLE_BONUS : 0;
  let rivalStyleBonus = rStyleName ? STYLE_BONUS : 0;

  const sAb = evaluateAbility(seoulCard, stat);
  const rAb = evaluateAbility(rivalCard, stat);

  let seoulAbilityBonus = sAb.bonus;
  let rivalAbilityBonus = rAb.bonus;
  let shieldTriggered = false;

  if (sAb.shields && (rivalStyleBonus > 0 || rivalAbilityBonus > 0)) {
    rivalStyleBonus = 0;
    rivalAbilityBonus = 0;
    shieldTriggered = true;
  }
  if (rAb.shields && seoulStyleBonus > 0 && !sAb.shields) {
    seoulStyleBonus = 0;
  }

  const seoulRoleBonus = roleMatchupBonus(seoulCard.role, rivalCard.role, stat);
  const rivalRoleBonus = roleMatchupBonus(rivalCard.role, seoulCard.role, stat);
  const seoulSynergyId = cardActiveSynergy(seoulCard, state.activeSynergies);
  const seoulSynergyBonus = seoulSynergyId ? SYNERGY_BONUS : 0;
  const seoulCarryBonus = state.seoulCarryBonus;
  state.seoulCarryBonus = sAb.carryNext;

  const seoulBase = seoulCard.stats[stat];
  const rivalBase = rivalCard.stats[stat];

  const seoulTotal =
    seoulBase +
    seoulStyleBonus +
    seoulAbilityBonus +
    seoulRoleBonus +
    seoulSynergyBonus +
    seoulCarryBonus +
    (roarUsed ? ROAR_BONUS : 0);
  const rivalTotal = rivalBase + rivalStyleBonus + rivalAbilityBonus + rivalRoleBonus;

  let winner: RoundWinner = "draw";
  if (seoulTotal > rivalTotal) {
    winner = "seoul";
    state.seoulScore++;
    state.initiative = "seoul";
  } else if (rivalTotal > seoulTotal) {
    winner = "rival";
    state.rivalScore++;
    state.initiative = "rival";
  } else {
    state.initiative = chooser === "seoul" ? "rival" : "seoul";
  }

  state.seoulMargin += seoulTotal - rivalTotal;

  const rec: RoundRecord = {
    round: state.round,
    seoulCard,
    rivalCard,
    chooser,
    stat,
    seoulBase,
    rivalBase,
    seoulStyleBonus,
    rivalStyleBonus,
    seoulStyleName: seoulStyleBonus > 0 ? sStyleName : null,
    rivalStyleName: rivalStyleBonus > 0 ? rStyleName : null,
    seoulAbilityBonus,
    rivalAbilityBonus,
    seoulRoleBonus,
    rivalRoleBonus,
    seoulSynergyBonus,
    seoulSynergyId,
    seoulCarryBonus,
    roarUsed,
    switchUsed,
    shieldTriggered,
    nextCarryGranted: sAb.carryNext,
    seoulTotal,
    rivalTotal,
    winner,
  };
  state.history.push(rec);
  state.round++;

  if (state.round > TOTAL_ROUNDS) {
    state.finished = true;
    if (state.seoulScore > state.rivalScore) state.winner = "seoul";
    else if (state.rivalScore > state.seoulScore) state.winner = "rival";
    else if (state.seoulMargin > 0) state.winner = "seoul";
    else if (state.seoulMargin < 0) state.winner = "rival";
    else state.winner = "draw";
  } else {
    if (state.seoulDrawPile.length > 0) {
      state.seoulHand.push(state.seoulDrawPile.shift()!);
    }
    prepareTurn(state);
  }

  return rec;
}

export interface MatchReward {
  packEarned: PackTier | null;
  mascotUnlocked: OpponentSlug | null;
  coinsEarned: number;
}

export function applyMatchOutcome(save: ClashSave, state: MatchState): MatchReward {
  if (!state.finished || !state.winner) {
    throw new Error("Cannot apply outcome of unfinished match");
  }
  let packEarned: PackTier | null = null;
  let mascotUnlocked: OpponentSlug | null = null;
  let coinsEarned = 0;

  if (state.winner === "seoul") {
    save.wins++;
    save.streak++;
    if (save.streak > save.bestStreak) save.bestStreak = save.streak;
    packEarned = state.tier >= 4 ? "holo-box" : "mystery";
    save.packs[packEarned]++;
    coinsEarned = 40 + state.tier * 12 + Math.min(25, save.streak * 5);
    save.coins += coinsEarned;
    if (!save.beaten.includes(state.rival)) save.beaten.push(state.rival);
    const mId = rivalCardId(state.rival);
    if (!save.collection[mId]) {
      const winFinish: CardFinish = state.tier >= 4 ? "holo" : state.tier >= 3 ? "foil" : "base";
      save.collection[mId] = { finish: winFinish, copies: 1 };
      mascotUnlocked = state.rival;
    }
  } else if (state.winner === "draw") {
    save.draws++;
    packEarned = "mystery";
    save.packs.mystery++;
    coinsEarned = 35;
    save.coins += coinsEarned;
  } else {
    save.losses++;
    save.streak = 0;
    coinsEarned = 25;
    save.coins += coinsEarned;
  }
  return { packEarned, mascotUnlocked, coinsEarned };
}

export function buyPack(save: ClashSave, tier: PackTier): boolean {
  const cost = PACK_COST[tier];
  if (save.coins < cost) return false;
  save.coins -= cost;
  save.packs[tier]++;
  return true;
}

function rollFinishForSlot(tier: PackTier, slot: number, pityTriggered: boolean, rand: () => number): CardFinish {
  const r = rand();
  if (slot === 4) {
    if (tier === "hyper-vault") {
      return r < 0.35 ? "secret" : "hyper";
    }
    if (pityTriggered) {
      return r < 0.28 ? "secret" : "hyper";
    }
    if (tier === "holo-box") {
      if (r < 0.15) return "secret";
      if (r < 0.55) return "hyper";
      return "holo";
    }
    if (r < 0.05) return "secret";
    if (r < 0.22) return "hyper";
    if (r < 0.64) return "holo";
    return "foil";
  }

  if (slot === 3) {
    if (tier === "hyper-vault") {
      if (r < 0.12) return "secret";
      if (r < 0.42) return "hyper";
      return "holo";
    }
    if (tier === "holo-box") {
      if (r < 0.05) return "secret";
      if (r < 0.2) return "hyper";
      if (r < 0.72) return "holo";
      return "foil";
    }
    if (r < 0.015) return "secret";
    if (r < 0.085) return "hyper";
    if (r < 0.36) return "holo";
    return "foil";
  }

  if (tier === "hyper-vault") {
    if (r < 0.32) return "holo";
    return "foil";
  }
  if (tier === "holo-box") {
    if (r < 0.16) return "holo";
    if (r < 0.58) return "foil";
    return "base";
  }
  if (r < 0.06) return "holo";
  if (r < 0.26) return "foil";
  return "base";
}

export function ripMysteryPack(save: ClashSave, tier: PackTier, seed = Date.now()): PackPull[] {
  if (save.packs[tier] <= 0) return [];
  save.packs[tier]--;
  save.packsOpened++;
  const rand = rng(seed);

  const pityTriggered = save.pityCounter >= PITY_THRESHOLD - 1;
  const playerPool = ALL_TEMPLATES.filter((t) => t.kind === "player");
  const rivalPool = ALL_TEMPLATES.filter((t) => t.kind === "rival");
  const supporterPool = ALL_TEMPLATES.filter((t) => t.kind === "supporter");
  const starPlayerPool = playerPool.filter((t) => t.baseOvr >= 64);

  const pickedInPack = new Set<string>();
  const pulls: PackPull[] = [];
  let pulledHighRarity = false;

  const chooseTemplate = (finish: CardFinish, slot: number): CardTemplate => {
    let pool: CardTemplate[];
    if (finish === "secret") {
      // Secret Rares pull heavily from Era Legends (68%), Supporters/Coach (16%), or 2026 Away-Kit Stars (16%)
      const roll = rand();
      pool = roll < 0.68 ? [...LEGEND_TEMPLATES] : roll < 0.84 ? supporterPool : starPlayerPool;
    } else if (finish === "hyper") {
      // Hyper Rares pull from Era Legends (48%), Supporters/Coach (18%), 2026 Away-Kit Stars (22%), or Rival Mascots (12%)
      const roll = rand();
      pool = roll < 0.48 ? [...LEGEND_TEMPLATES] : roll < 0.66 ? supporterPool : roll < 0.88 ? starPlayerPool : rivalPool;
    } else if (slot === 3 || slot === 4) {
      const roll = rand();
      pool = roll < 0.28 ? supporterPool : roll < 0.56 ? rivalPool : starPlayerPool;
    } else {
      const roll = rand();
      pool = roll < 0.18 ? supporterPool : roll < 0.38 ? rivalPool : playerPool;
    }

    const fresh = pool.filter((t) => !pickedInPack.has(t.id));
    const list = fresh.length ? fresh : pool;
    const upgradeable = list.filter((t) => {
      const cur = save.collection[t.id];
      return !cur || FINISH_RANK[finish] > FINISH_RANK[cur.finish];
    });
    if (upgradeable.length && rand() < 0.65) {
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
          card.finish === "secret"
            ? 45
            : card.finish === "hyper"
              ? 30
              : card.finish === "holo"
                ? 16
                : card.finish === "foil"
                  ? 10
                  : 6;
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
  for (const entry of Object.values(collection)) {
    out[entry.finish]++;
  }
  return out;
}

export function localDateYmd(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
