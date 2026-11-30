import { CLUB_SONGS, songTitle } from "../lib/clubSongs";
import type { BattleRole, CardFinish, KeywordId, PackTier, SpellEffectId, SynergyId } from "./engine";

export type Locale = "en" | "pt";

export interface ClashStrings {
  pageTitle: string;
  pageDescription: string;
  eyebrow: string;
  heading: string;
  ko: string;
  intro: string;
  translateLabel: string;
  translateAria: string;
  backToGames: string;
  tabs: {
    packs: string;
    duel: string;
    pvp: string;
    album: string;
  };
  finishes: Record<CardFinish, { label: string; short: string; perk: string }>;
  roles: Record<BattleRole, string>;
  keywords: Record<KeywordId, { badge: string; desc: string }>;
  spells: Record<SpellEffectId, { name: string; desc: string }>;
  synergies: Record<SynergyId, { label: string; desc: string }>;
  walkoutBanners: Record<CardFinish, string>;
  tiers: Record<1 | 2 | 3 | 4, string>;
  packNames: Record<PackTier, string>;
  packTaglines: Record<PackTier, string>;
  packOdds: Record<PackTier, string>;
  crossGameNames: Record<string, string>;
  hud: {
    coins: string;
    goals: string;
    record: string;
    binder: string;
    accountBtn: string;
    musicOn: string;
    musicOff: string;
    mute: string;
    unmute: string;
  };
  account: {
    title: string;
    cloudReady: string;
    localMode: string;
    signUpTab: string;
    signInTab: string;
    nicknameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    countryLabel: string;
    langLabel: string;
    emailOptInLabel: string;
    savePrefsBtn: string;
    ageCheck: string;
    signUpBtn: string;
    signInBtn: string;
    signOutBtn: string;
    exportDataBtn: string;
    deleteAccountBtn: string;
    deleteConfirmBtn: string;
    privacyTermsNote: string;
    signedInAs: string;
    careerGoals: string;
    bestMatchGoals: string;
    packsRipped: string;
    leaderboardTitle: string;
    cloudSetupNote: string;
  };
  packsView: {
    stageHeading: string;
    stageSub: string;
    slideToRip: string;
    tapToRip: string;
    ripping: string;
    tapCardFlip: string;
    revealAll: string;
    ripAnother: string;
    donePack: string;
    buyBtn: string;
    ripBtn: string;
    pityTracker: string;
    pityArmed: string;
    dailyBtn: string;
    dailyClaimed: string;
    newBadge: string;
    upgradeBadge: string;
    dupeBadge: string;
    tiltTip: string;
    arcadeTitle: string;
    arcadeDesc: string;
    arcadeClaimed: string;
    arcadeLocked: string;
  };
  setup: {
    pickRival: string;
    yourDeck: string;
    autoBest: string;
    shuffleDeck: string;
    editDeck: string;
    doneEdit: string;
    deckHint: string;
    startDuel: string;
    ladderCount: string;
    tcgRulesTitle: string;
    tcgRules: readonly string[];
  };
  pvpView: {
    heading: string;
    sub: string;
    passPlayTitle: string;
    passPlayDesc: string;
    passPlayBtn: string;
    deckCodeTitle: string;
    deckCodeDesc: string;
    yourDeckCode: string;
    copyCode: string;
    copied: string;
    pastePlaceholder: string;
    battleDeckBtn: string;
    invalidCode: string;
    onlineTitle: string;
    onlineDesc: string;
    createRoomBtn: string;
    joinRoomPlaceholder: string;
    joinRoomBtn: string;
    waitingRoom: string;
    roomCodeLabel: string;
    cloudNeedSignIn: string;
    handoffTitle: string;
    handoffSub: string;
    handoffReadyBtn: string;
  };
  arena: {
    minuteLabel: string;
    energyLabel: string;
    goalMeterLabel: string;
    keeperShield: string;
    yourTurn: string;
    oppTurn: string;
    waitingOnline: string;
    endTurnBtn: string;
    selectLaneHint: string;
    castSpellBtn: string;
    attackReadyHint: string;
    attackBtn: string;
    shootBtn: string;
    emptyLane: string;
    placeHere: string;
    laneNames: [string, string, string];
    yourHand: string;
    deckLeft: string;
    goalLogTitle: string;
    noGoalsYet: string;
    fullTimeWin: string;
    fullTimeLoss: string;
    fullTimeDraw: string;
    goalsScored: string;
    newGoalRecord: string;
    rewardPack: string;
    rewardMascot: string;
    rewardCoins: string;
    ripPacksNow: string;
    rematch: string;
    backLobby: string;
  };
  albumView: {
    heading: string;
    progress: string;
    holoProgress: string;
    all: string;
    legends: string;
    supporters: string;
    items: string;
    holoPlus: string;
    squad: string;
    away: string;
    rivals: string;
    missing: string;
    lockedCard: string;
    legendUnlockHint: string;
    rivalUnlockHint: string;
    copiesLabel: string;
    close: string;
  };
  credits: string;
}

const [SONG_2024, SONG_2022] = CLUB_SONGS;

export const CLASH_STRINGS: Record<Locale, ClashStrings> = {
  en: {
    pageTitle: "K League Clash TCG | Seoul E-Land Digest",
    pageDescription:
      "90-minute goal-scoring Trading Card Game featuring Seoul E-Land's 2026 squad, 10 Era Legends (2015-2024), Head Coach Kim Do-gyun, Reporter Jo Aram, NUEVO, Guncheong, Leoul Girls, scarce holographic Hyper/Secret packs, accounts & PvP.",
    eyebrow: "Trading card game · Mystery packs · PvP",
    heading: "K League Clash",
    ko: "K리그 클래시 TCG",
    intro:
      "Rip open mystery foil packs chasing genuinely rare 3D holographic Hyper Rare & Secret Rare cards across 69 club characters, including Coach Kim Do-gyun, Reporter Jo Aram, NUEVO, Guncheong, Leoul Girls and 10 Era Legends. Build a 10-card deck, cast supporter spells, break walls, and score as many goals as possible in 90 minutes!",
    translateLabel: "Português",
    translateAria: "Play K League Clash in Portuguese",
    backToGames: "All games",
    tabs: {
      packs: "Mystery Packs",
      duel: "Solo League",
      pvp: "PvP & Ranks",
      album: "Holo Binder",
    },
    finishes: {
      base: { label: "Base", short: "BASE", perk: "Standard Matchday Card" },
      foil: { label: "Rare Foil", short: "FOIL", perk: "+1 HP · Metallic foil sheen" },
      holo: { label: "Ultra Rare Holo", short: "HOLO", perk: "+1 ATK / +1 HP · 3D rainbow holo" },
      hyper: { label: "Hyper Rare", short: "HYPER RARE", perk: "+1 ATK / +2 HP · Rare 3D Cosmic Prism" },
      secret: { label: "Secret Rare", short: "SECRET ★", perk: "+2 ATK / +2 HP · Ultra-Rare 24K Gold-Rainbow" },
    },
    roles: {
      FWD: "FWD",
      MID: "MID",
      DEF: "DEF",
      GK: "GK",
      MASCOT: "MASCOT",
      STAFF: "STAFF",
      SUP: "SUPPORTER",
      ITEM: "CLUB GEAR",
    },
    keywords: {
      rush: { badge: "⚡ Rush", desc: "Can attack or shoot immediately on the turn deployed." },
      wall: { badge: "🛡 Wall", desc: "Blocks goal shots! Opponent must break Walls first." },
      "dead-ball": { badge: "🎯 Dead Ball", desc: "On deploy: strikes lane for 3 & adds +3 Goal Pressure." },
      playmaker: { badge: "🤝 Playmaker", desc: "On deploy: buffs all other friendly pitch players +2 ATK." },
      "double-strike": { badge: "💥 Double", desc: "Strikes TWICE every turn!" },
      "clean-sheet": { badge: "🧤 Clean Sheet", desc: "Enters with a Block Shield & adds +3 Keeper Resistance." },
      roar: { badge: "🦁 Roar", desc: "On deploy: blasts ALL enemy pitch cards for 2 damage." },
      "lucky-paw": { badge: "🐾 Lucky Paw", desc: "On deploy: draws +1 card & adds +1⚡ Energy." },
    },
    spells: {
      "coach-plan": { name: "Tactical Plan", desc: "Draw 2 cards & give all friendly pitch players +2 ATK / +2 HP." },
      "aram-interview": { name: "Seoul-i Jo Aram!", desc: "Draw 2 cards. Your next player deployed gains ⚡ Rush & +2 ATK." },
      "nuevo-voice": { name: "E3 Voice", desc: "All friendly players gain +3 ATK this turn & fire +4 Goal Pressure." },
      "guncheong-drums": { name: "Ultramarine Drums", desc: "Deal 3 damage to ALL enemy pitch cards & give your team +2 HP + Shield." },
      "leoul-girls-spark": { name: "Leoul Girls Spark", desc: "Gain +2⚡ Energy now & ready all exhausted pitch attackers to strike again!" },
      "cheer-captain-roar": { name: "짝짝 짝짝짝 서울!", desc: "Fire +5 direct Goal Pressure & give all friendly players +2 ATK & ready!" },
      "roddys-drum": { name: "Roddy's Cadence", desc: "Shoutout to Roddy! All friendly pitch players +2 ATK this turn & +3 Goal Pressure." },
      "captains-band": { name: "Captain's Band", desc: "Crown your strongest pitch player Captain: +3 ATK, +3 HP & Clean Sheet shield!" },
      "leoul-shop": { name: "Gate 6 Haul", desc: "Visit Mokdong's Leoul Shop! Draw 2 cards & restore +2⚡ Energy right now." },
      "muffler-classic": { name: "Raise the Scarves", desc: "Buff all friendly pitch players +1 ATK / +2 HP & draw 1 card." },
      "muffler-leopard": { name: "Wild Leoul Wave", desc: "Blast ALL enemy pitch defenders for 2 damage & add +3 Goal Pressure." },
      "kit-2015": { name: "2015 Wild Leoul", desc: "Equip strongest attacker with +4 ATK this turn & ready an extra strike!" },
      "kit-2022": { name: "Mokdong Fortress", desc: "Fortify all friendly pitch players +3 HP, +3 Goal Shield & Clean Sheet shield!" },
      "kit-2024": { name: "10th Anniversary", desc: "Grant EVERY friendly pitch player +2 ATK / +2 HP & fire +4 Goal Pressure!" },
    },
    synergies: {
      founders: { label: "2015–18 Founders", desc: "2+ Early Legends (+1/+1 on deploy)" },
      "mokdong-icons": { label: "Mokdong Icons", desc: "2+ Modern Legends (+1/+1 on deploy)" },
      "brazil-flair": { label: "Brazil Flair", desc: "2+ Brazilian Stars (+1/+1 on deploy)" },
      "squad-2026": { label: "2026 Squad", desc: "4+ 2026 Roster Cards (+1/+1 on deploy)" },
      "mascot-pack": { label: "Mascot Pack", desc: "2+ Mascots (+1/+1 on deploy)" },
      "leoul-park": { label: "Leoul Park 12th Man", desc: "2+ Coach / Reporter / Supporters (+1/+1)" },
    },
    walkoutBanners: {
      base: "MATCHDAY CARD",
      foil: "✦ RARE FOIL PULL",
      holo: "🌈 ULTRA RARE HOLO!",
      hyper: "⚡ HYPER RARE PRISMATIC PULL!!",
      secret: "👑 SECRET RARE 24K GRAIL!!!",
    },
    tiers: { 1: "Tier 1", 2: "Tier 2", 3: "Tier 3", 4: "Tier 4" },
    packNames: {
      mystery: "Mystery Matchday Pack",
      "holo-box": "Prismatic Holo Pack",
      "hyper-vault": "Champion Vault",
    },
    packTaglines: {
      mystery: "5 random cards · Foil guaranteed · True chase odds for Hyper & Secret!",
      "holo-box": "5 random cards · Ultra Holo guaranteed · Higher chase for Hyper & Secret!",
      "hyper-vault": "5 random cards · High-roller chase vault with 35% combined Hyper/Secret odds!",
    },
    packOdds: {
      mystery: "Slot 5 Odds: 68% Foil · 27.5% Holo · 3.8% Hyper · 0.7% Secret",
      "holo-box": "Slot 5 Odds: 86% Holo · 11.5% Hyper · 2.5% Secret",
      "hyper-vault": "Slot 5 Odds: 65% Holo · 27% Hyper · 8% Secret",
    },
    crossGameNames: {
      "penalty-party": "Penalty Party",
      "dribble-dash": "Dribble Dash",
      "balloon-battle": "Balloon Battle",
      "head-to-head": "Head-to-Head League",
      "mascot-kart": "Mascot Kart",
      "seoul-song": "Seoul Song Rhythm",
      "take-five": "Take Five",
      "paw-hunt": "Lenyang's Paw Hunt",
      "clap-for-seoul": "Clap for Seoul",
      "yut-nori": "Yut Nori FC",
      "tifo-master": "Tifo Master",
      "defend-mokdong": "Defend Mokdong",
      "quiz-night": "E-Land Quiz Night",
      "keepy-uppy": "Leoul Keepy-Uppy",
    },
    hud: {
      coins: "Coins",
      goals: "Goals",
      record: "W-D-L",
      binder: "Binder",
      accountBtn: "Sign Up",
      musicOn: "Music On",
      musicOff: "Music Off",
      mute: "Mute audio",
      unmute: "Unmute audio",
    },
    account: {
      title: "Supporter Account & Cloud Sync",
      cloudReady: "Cloud Sync Active · Syncs collection, leaderboard and Online PvP Rooms.",
      localMode: "Local Supporter Profile active on this device.",
      signUpTab: "Create Account",
      signInTab: "Sign In",
      nicknameLabel: "Supporter Nickname (shown on leaderboard & PvP)",
      emailLabel: "Email",
      passwordLabel: "Password (8+ chars)",
      countryLabel: "Country of Residence",
      langLabel: "Preferred Digest Language (for article emails)",
      emailOptInLabel: "Email me when new Seoul E-Land articles or match digests are published (unsubscribe anytime)",
      savePrefsBtn: "Save Email Preferences",
      ageCheck: "I confirm I am 14 or older and agree to the Privacy Policy and Terms of Use.",
      signUpBtn: "Create Supporter Account",
      signInBtn: "Sign In",
      signOutBtn: "Sign Out",
      exportDataBtn: "Download My Data (JSON)",
      deleteAccountBtn: "Delete My Account & Cloud Data",
      deleteConfirmBtn: "Confirm Permanent Deletion",
      privacyTermsNote: "Only your email (kept private) and nickname are stored. Delete anytime.",
      signedInAs: "Signed in as",
      careerGoals: "Career Goals",
      bestMatchGoals: "Best 90' Goals",
      packsRipped: "Packs Ripped",
      leaderboardTitle: "Mokdong Top Goalscorers",
      cloudSetupNote: "Local device mode is active. Your progress stays safely in this browser.",
    },
    packsView: {
      stageHeading: "Mystery Booster Shop & Rip Stage",
      stageSub: "Score goals in matches to earn Coins & Packs. Hyper Rares (3.8%) and Secret Rares (0.7%) are genuinely scarce grail pulls!",
      slideToRip: "SLIDE TO RIP OPEN ✂ ━━▶",
      tapToRip: "Drag across the foil top strip or click Rip Open!",
      ripping: "TEARING FOIL...",
      tapCardFlip: "Tap stack to flip next ({n} left)",
      revealAll: "Flip All Remaining",
      ripAnother: "Rip Another Pack",
      donePack: "Back to Pack Shop",
      buyBtn: "Buy ({c} 🪙)",
      ripBtn: "Rip Open ({n})",
      pityTracker: "Hyper/Secret Pity: {n}/25 packs",
      pityArmed: "★ PITY ARMED: NEXT PACK GUARANTEES HYPER OR SECRET!",
      dailyBtn: "Claim Free Daily Pack",
      dailyClaimed: "Daily pack claimed!",
      newBadge: "NEW!",
      upgradeBadge: "HOLO UPGRADE!",
      dupeBadge: "+{n} 🪙",
      tiltTip: "Move your cursor or finger over any Foil, Holo, Hyper Rare, or Secret Rare card to tilt the 3D hologram!",
      arcadeTitle: "Cross-Game Bonus Packs",
      arcadeDesc: "Play any other game on Seoul E-Land Digest in this browser to unlock bonus packs automatically.",
      arcadeClaimed: "Claimed",
      arcadeLocked: "Play to unlock",
    },
    setup: {
      pickRival: "1. Pick a K League 2 Rival",
      yourDeck: "2. Your 10-Card TCG Battle Deck",
      autoBest: "Best 10",
      shuffleDeck: "Random 10",
      editDeck: "Build Deck",
      doneEdit: "Done Building",
      deckHint: "Select 10 cards (mix pitch players, Era Legends, and Coach/Reporter/Supporter Spells).",
      startDuel: "Kick Off 90-Min TCG Match",
      ladderCount: "Rivals beaten",
      tcgRulesTitle: "How to Score Goals (90-Min TCG)",
      tcgRules: [
        "6 Turns = 90 Minutes (15' to 90'). Your Energy scales 3⚡ → 8⚡ each turn-play multiple Players & Coach/Supporter Spells!",
        "Deploy players into the 3 pitch lanes (Left, Center, Right). Cast Coach Kim Do-gyun, Reporter Jo Aram, NUEVO, Guncheong or Leoul Girls Spells to draw cards, buff ATK, or blast enemies.",
        "Tap ready pitch players to break rival 🛡 Walls or fire into open lanes! Every 10 Goal Pressure scores a ⚽ GOAL-rack up as many goals as you can before 90'!",
      ],
    },
    pvpView: {
      heading: "Player-vs-Player Battles & Leaderboard",
      sub: "Battle friends head-to-head on one device, challenge a friend's real 10-card Deck Code, or host a Live Online PvP Room!",
      passPlayTitle: "Local 2P Pass-and-Play PvP",
      passPlayDesc: "Two fans battle head-to-head on this screen across 6 turns (90 minutes) with a privacy handoff screen between turns.",
      passPlayBtn: "Start 2P Pass-and-Play Match",
      deckCodeTitle: "Friend Deck Challenge Code",
      deckCodeDesc: "Share your 10-card deck code (with all your holographic finishes & Era Legends!) or paste a friend's code to battle their squad right now.",
      yourDeckCode: "Your 10-Card Deck Code",
      copyCode: "Copy My Deck Code",
      copied: "Copied!",
      pastePlaceholder: "Paste friend's SED1-... deck code",
      battleDeckBtn: "Battle Friend's Deck ⚔",
      invalidCode: "Invalid deck code (must start with SED1-).",
      onlineTitle: "Live Online PvP Room (6-Letter Code)",
      onlineDesc: "Host or join a live turn-synced online PvP match with a 6-letter room code.",
      createRoomBtn: "Host Online PvP Room",
      joinRoomPlaceholder: "6-letter room code",
      joinRoomBtn: "Join Room",
      waitingRoom: "Waiting for opponent to join room {code}... Share this code!",
      roomCodeLabel: "Room Code",
      cloudNeedSignIn: "Sign in with a cloud Supporter Account to host or join Live Online PvP Rooms, or use Deck Challenge Codes and Local 2P PvP right now!",
      handoffTitle: "Pass Device to {name}",
      handoffSub: "{min}' · Hide the hand and tap Ready when {name} is looking.",
      handoffReadyBtn: "I'm {name} - Show My Hand!",
    },
    arena: {
      minuteLabel: "{min}'",
      energyLabel: "Energy",
      goalMeterLabel: "Shot Meter",
      keeperShield: "Keeper Shield",
      yourTurn: "{name}'s Turn",
      oppTurn: "{name} is playing...",
      waitingOnline: "Waiting for {name}'s turn online...",
      endTurnBtn: "End Turn ({next}') ⏭",
      selectLaneHint: "Tap an empty green lane below to deploy {name} ({cost}⚡)",
      castSpellBtn: "Cast {name} ({cost}⚡) ✨",
      attackReadyHint: "Tap glowing pitch players to Attack Walls or Shoot on Goal!",
      attackBtn: "⚔ Clash Wall",
      shootBtn: "⚽ Shoot Goal!",
      emptyLane: "Empty Lane",
      placeHere: "+ Deploy Here",
      laneNames: ["Left Wing", "Center Box", "Right Wing"],
      yourHand: "Your Hand ({n})",
      deckLeft: "Deck: {n}",
      goalLogTitle: "Match Goals",
      noGoalsYet: "0-0 - Build pressure to break the deadlock!",
      fullTimeWin: "FULL TIME · VICTORY!",
      fullTimeLoss: "FULL TIME · DEFEAT",
      fullTimeDraw: "FULL TIME · DRAW",
      goalsScored: "Goals Scored",
      newGoalRecord: "🔥 NEW PERSONAL GOAL RECORD!",
      rewardPack: "Won {pack}!",
      rewardMascot: "Unlocked Rival Card: {name}!",
      rewardCoins: "+{n} Coins 🪙",
      ripPacksNow: "Rip Packs Now",
      rematch: "Play Again",
      backLobby: "Back to Lobby",
    },
    albumView: {
      heading: "Holographic Card Binder",
      progress: "{owned} / {total} cards collected",
      holoProgress: "{holo} Holo+ · {hyper} Hyper/Secret",
      all: "All (112)",
      legends: "Era Legends (12)",
      supporters: "Club & Fans (6)",
      items: "Gear & Kits (8)",
      holoPlus: "Holo / Hyper / Secret",
      squad: "2026 Home (35)",
      away: "2026 Away Kits (35)",
      rivals: "K2 Mascots (16)",
      missing: "Missing",
      lockedCard: "Rip Mystery Packs to pull this card!",
      legendUnlockHint: "Ultra-scarce Hyper Rare & Secret Rare chase card! Rip Mystery, Holo, or Champion Vault packs.",
      rivalUnlockHint: "Pull from Mystery Packs or beat this club in Solo League.",
      copiesLabel: "Copies pulled: {n}",
      close: "Close",
    },
    credits: `Card ratings, keywords and spells are fan-made for K League Clash TCG. Leoul, Lenyang and the songs ${songTitle(SONG_2024, "en")} and ${songTitle(SONG_2022, "en")} belong to Seoul E-Land FC. K League 2 rival mascots belong to their clubs and are used with permission.`,
  },
  pt: {
    pageTitle: "K League Clash TCG | Seoul E-Land Digest",
    pageDescription:
      "Jogo de cartas de 90 minutos para marcar o máximo de gols com o elenco 2026 do Seoul E-Land, 10 Lendas (2015-2024), Técnico Kim Do-gyun, Repórter Jo Aram, NUEVO, Guncheong, Leoul Girls, pacotes raros, contas e PvP.",
    eyebrow: "Jogo de cartas colecionáveis · Pacotes · PvP",
    heading: "K League Clash",
    ko: "K리그 클래시 TCG",
    intro:
      "Rasgue pacotes misteriosos atrás de cartas holográficas 3D Hyper Rare e Secret Rare verdadeiramente raras entre 69 personagens, com o técnico Kim Do-gyun, a repórter Jo Aram, NUEVO, Guncheong, Leoul Girls e 10 Lendas históricas. Monte um baralho de 10 cartas e faça o máximo de gols em 90 minutos!",
    translateLabel: "English",
    translateAria: "Play K League Clash in English",
    backToGames: "Todos os jogos",
    tabs: {
      packs: "Pacotes Misteriosos",
      duel: "Liga Solo",
      pvp: "PvP & Ranking",
      album: "Fichário Holo",
    },
    finishes: {
      base: { label: "Base", short: "BASE", perk: "Carta padrão de jogo" },
      foil: { label: "Foil Rara", short: "FOIL", perk: "+1 DEF · Brilho metálico" },
      holo: { label: "Ultra Holo", short: "HOLO", perk: "+1 ATQ / +1 DEF · Holografia 3D" },
      hyper: { label: "Hyper Rare", short: "HYPER RARE", perk: "+1 ATQ / +2 DEF · Prisma Cósmico Raro" },
      secret: { label: "Secret Rare", short: "SECRET ★", perk: "+2 ATQ / +2 DEF · Raríssima Ouro 24K" },
    },
    roles: {
      FWD: "ATA",
      MID: "MEI",
      DEF: "DEF",
      GK: "GOL",
      MASCOT: "MASCOTE",
      STAFF: "COMISSÃO",
      SUP: "TORCIDA",
      ITEM: "ITEM CLUBE",
    },
    keywords: {
      rush: { badge: "⚡ Ímpeto", desc: "Pode atacar ou chutar no mesmo turno em que entra." },
      wall: { badge: "🛡 Muralha", desc: "Bloqueia chutes a gol! O rival precisa derrubá-la antes." },
      "dead-ball": { badge: "🎯 Bola Parada", desc: "Ao entrar: causa 3 na faixa e +3 de Pressão de Gol." },
      playmaker: { badge: "🤝 Maestro", desc: "Ao entrar: dá +2 ATQ a todos os aliados em campo." },
      "double-strike": { badge: "💥 Duplo", desc: "Ataca DUAS VEZES por turno!" },
      "clean-sheet": { badge: "🧤 Gol Fechado", desc: "Entra com Escudo e soma +3 à defesa do gol." },
      roar: { badge: "🦁 Rugido", desc: "Ao entrar: causa 2 de dano em TODOS os rivais em campo." },
      "lucky-paw": { badge: "🐾 Pata Sorte", desc: "Ao entrar: compra +1 carta e ganha +1⚡ Energia." },
    },
    spells: {
      "coach-plan": { name: "Prancheta Tática", desc: "Compre 2 cartas e dê +2 ATQ / +2 DEF a todo o time em campo." },
      "aram-interview": { name: "Seoul-i Jo Aram!", desc: "Compre 2 cartas. Seu próximo jogador entra com ⚡ Ímpeto e +2 ATQ." },
      "nuevo-voice": { name: "Voz do E3", desc: "Todo seu time ganha +3 ATQ neste turno e +4 de Pressão de Gol." },
      "guncheong-drums": { name: "Bateria Guncheong", desc: "Causa 3 de dano a TODOS os rivais em campo e dá +2 DEF + Escudo." },
      "leoul-girls-spark": { name: "Brilho Leoul Girls", desc: "Restaura +2⚡ Energia agora e reativa atacantes para chutar de novo!" },
      "cheer-captain-roar": { name: "짝짝 짝짝짝 서울!", desc: "+5 de Pressão de Gol direta e +2 ATQ + ataque pronto para o time!" },
      "roddys-drum": { name: "Ritmo do Roddy", desc: "Salve ao Roddy! Todo o time +2 ATQ neste turno e +3 de Pressão de Gol." },
      "captains-band": { name: "Faixa de Capitão", desc: "Coroa seu jogador mais forte em campo: +3 ATQ, +3 DEF e Escudo!" },
      "leoul-shop": { name: "Visita à Leoul Shop", desc: "Portão 6 de Mokdong! Compre 2 cartas e restaure +2⚡ Energia." },
      "muffler-classic": { name: "Ergam os Cachecóis", desc: "Fortalece todos os aliados +1 ATQ / +2 DEF e compra 1 carta." },
      "muffler-leopard": { name: "Onda Wild Leoul", desc: "Causa 2 de dano em TODOS os rivais em campo e +3 de Pressão de Gol." },
      "kit-2015": { name: "Manto 2015", desc: "Equipa seu maior atacante com +4 ATQ neste turno e ataque extra!" },
      "kit-2022": { name: "Fortaleza Mokdong", desc: "Dá +3 DEF a todo o time, +3 Escudo de Gol e protege seu maior defensor!" },
      "kit-2024": { name: "10º Aniversário", desc: "Dá +2 ATQ / +2 DEF a TODOS os aliados em campo e +4 Pressão de Gol!" },
    },
    synergies: {
      founders: { label: "Fundadores 2015–18", desc: "2+ Lendas Iniciais (+1/+1 ao entrar)" },
      "mokdong-icons": { label: "Ídolos Mokdong", desc: "2+ Lendas Modernas (+1/+1 ao entrar)" },
      "brazil-flair": { label: "Ginga Brasileira", desc: "2+ Craques Brasileiros (+1/+1 ao entrar)" },
      "squad-2026": { label: "Elenco 2026", desc: "4+ Cartas de 2026 (+1/+1 ao entrar)" },
      "mascot-pack": { label: "Alcateia Mascote", desc: "2+ Mascotes (+1/+1 ao entrar)" },
      "leoul-park": { label: "12º Jogador", desc: "2+ Técnico / Repórter / Torcida (+1/+1)" },
    },
    walkoutBanners: {
      base: "CARTA DE JOGO",
      foil: "✦ FOIL RARA",
      holo: "🌈 ULTRA RARE HOLO!",
      hyper: "⚡ HYPER RARE PRISMÁTICA!!",
      secret: "👑 SECRET RARE OURO 24K!!!",
    },
    tiers: { 1: "Nível 1", 2: "Nível 2", 3: "Nível 3", 4: "Nível 4" },
    packNames: {
      mystery: "Pacote Misterioso",
      "holo-box": "Pacote Prismático Holo",
      "hyper-vault": "Cofre dos Campeões",
    },
    packTaglines: {
      mystery: "5 cartas aleatórias · Foil garantida · Raridade real para Hyper e Secret!",
      "holo-box": "5 cartas aleatórias · Ultra Holo garantida · Mais chance de Hyper/Secret!",
      "hyper-vault": "5 cartas aleatórias · Cofre premium com 35% de chance somada de Hyper/Secret!",
    },
    packOdds: {
      mystery: "Carta 5: 68% Foil · 27,5% Holo · 3,8% Hyper · 0,7% Secret",
      "holo-box": "Carta 5: 86% Holo · 11,5% Hyper · 2,5% Secret",
      "hyper-vault": "Carta 5: 65% Holo · 27% Hyper · 8% Secret",
    },
    crossGameNames: {
      "penalty-party": "A Festa dos Pênaltis",
      "dribble-dash": "A Corrida do Drible",
      "balloon-battle": "A Batalha de Balões",
      "head-to-head": "Liga Cabeça a Cabeça",
      "mascot-kart": "Mascot Kart",
      "seoul-song": "Seoul Song Rhythm",
      "take-five": "Take Five",
      "paw-hunt": "Caça às Patinhas",
      "clap-for-seoul": "Clap for Seoul",
      "yut-nori": "Yut Nori FC",
      "tifo-master": "Tifo Master",
      "defend-mokdong": "Defend Mokdong",
      "quiz-night": "Noite de Quiz",
      "keepy-uppy": "Embaixadinha do Leoul",
    },
    hud: {
      coins: "Moedas",
      goals: "Gols",
      record: "V-E-D",
      binder: "Fichário",
      accountBtn: "Criar Conta",
      musicOn: "Música Ligada",
      musicOff: "Música Desligada",
      mute: "Silenciar som",
      unmute: "Ativar som",
    },
    account: {
      title: "Conta de Torcedor & Nuvem",
      cloudReady: "Nuvem ativa · Sincroniza coleção, ranking e Salas PvP Online.",
      localMode: "Perfil Local de Torcedor ativo neste aparelho.",
      signUpTab: "Criar Conta",
      signInTab: "Entrar",
      nicknameLabel: "Apelido de Torcedor (ranking e PvP)",
      emailLabel: "E-mail",
      passwordLabel: "Senha (8+ caracteres)",
      countryLabel: "País de Residência",
      langLabel: "Idioma Preferido (para alertas de novos artigos)",
      emailOptInLabel: "Receber e-mails quando novos artigos ou resumos forem publicados (cancele quando quiser)",
      savePrefsBtn: "Salvar Preferências",
      ageCheck: "Confirmo ter 14 anos ou mais e concordo com a Política de Privacidade e os Termos de Uso.",
      signUpBtn: "Criar Conta de Torcedor",
      signInBtn: "Entrar",
      signOutBtn: "Sair",
      exportDataBtn: "Baixar Meus Dados (JSON)",
      deleteAccountBtn: "Apagar Minha Conta e Dados",
      deleteConfirmBtn: "Confirmar Exclusão Permanente",
      privacyTermsNote: "Guardamos apenas seu e-mail (privado) e apelido. Apague quando quiser.",
      signedInAs: "Conectado como",
      careerGoals: "Gols na Carreira",
      bestMatchGoals: "Recorde em 90'",
      packsRipped: "Pacotes Abertos",
      leaderboardTitle: "Artilheiros de Mokdong",
      cloudSetupNote: "Modo local ativo. Seu progresso fica salvo neste navegador.",
    },
    packsView: {
      stageHeading: "Loja de Pacotes Misteriosos",
      stageSub: "Marque gols nas partidas para ganhar Moedas e Pacotes. Cartas Hyper Rare (3,8%) e Secret Rare (0,7%) são raridades reais!",
      slideToRip: "DESLIZE PARA RASGAR ✂ ━━▶",
      tapToRip: "Arraste a faixa superior ou clique em Rasgar!",
      ripping: "RASGANDO O LACRE...",
      tapCardFlip: "Toque na pilha para virar ({n} restantes)",
      revealAll: "Revelar Todas",
      ripAnother: "Rasgar Outro Pacote",
      donePack: "Voltar à Loja",
      buyBtn: "Comprar ({c} 🪙)",
      ripBtn: "Rasgar ({n})",
      pityTracker: "Garantia Hyper/Secret: {n}/25 pacotes",
      pityArmed: "★ GARANTIA ATIVA: PRÓXIMO PACOTE TEM HYPER OU SECRET!",
      dailyBtn: "Resgatar Pacote Diário",
      dailyClaimed: "Pacote diário resgatado!",
      newBadge: "NOVA!",
      upgradeBadge: "EVOLUIU HOLO!",
      dupeBadge: "+{n} 🪙",
      tiltTip: "Passe o mouse ou o dedo nas cartas Foil, Holo, Hyper Rare ou Secret Rare para inclinar o efeito 3D!",
      arcadeTitle: "Pacotes Bônus dos Outros Jogos",
      arcadeDesc: "Jogue os outros jogos do site neste navegador para liberar pacotes grátis aqui.",
      arcadeClaimed: "Liberado",
      arcadeLocked: "Jogue para liberar",
    },
    setup: {
      pickRival: "1. Escolha o Rival da K League 2",
      yourDeck: "2. Seu Baralho TCG de 10 Cartas",
      autoBest: "Melhores 10",
      shuffleDeck: "10 Aleatórias",
      editDeck: "Montar Baralho",
      doneEdit: "Concluir",
      deckHint: "Escolha 10 cartas (misture jogadores, Lendas e Cartas de Ação da Comissão/Torcida).",
      startDuel: "Iniciar Partida TCG (90 min)",
      ladderCount: "Rivais vencidos",
      tcgRulesTitle: "Como Marcar Gols (TCG 90 Min)",
      tcgRules: [
        "6 Turnos = 90 Minutos (15' a 90'). Sua Energia sobe 3⚡ → 8⚡ por turno-jogue vários Jogadores e Cartas de Ação!",
        "Escale jogadores nas 3 faixas (Esquerda, Centro, Direita). Jogue Técnico Kim Do-gyun, Jo Aram, NUEVO, Guncheong ou Leoul Girls para comprar cartas, fortalecer o ataque ou atingir rivais.",
        "Toque nos jogadores prontos para derrubar 🛡 Muralhas ou chutar em faixas livres! A cada 10 de Pressão sai ⚽ GOL-marque o máximo possível até os 90'!",
      ],
    },
    pvpView: {
      heading: "Batalhas Jogador x Jogador & Ranking",
      sub: "Enfrente amigos no mesmo aparelho, desafie o Código de Baralho real de outro torcedor ou abra uma Sala PvP Online!",
      passPlayTitle: "PvP Local (2 Jogadores)",
      passPlayDesc: "Dois torcedores se enfrentam neste dispositivo em 6 turnos (90 minutos) com tela de passagem entre turnos.",
      passPlayBtn: "Iniciar PvP Local (2P)",
      deckCodeTitle: "Código de Desafio de Baralho",
      deckCodeDesc: "Compartilhe seu código de baralho de 10 cartas (com suas cartas holográficas!) ou cole o de um amigo para enfrentá-lo agora.",
      yourDeckCode: "Seu Código de Baralho (10 cartas)",
      copyCode: "Copiar Meu Código",
      copied: "Copiado!",
      pastePlaceholder: "Cole o código SED1-... do amigo",
      battleDeckBtn: "Desafiar Baralho ⚔",
      invalidCode: "Código inválido (precisa começar com SED1-).",
      onlineTitle: "Sala PvP Online (Código de 6 Letras)",
      onlineDesc: "Crie ou entre em uma sala PvP sincronizada em tempo real com um código de 6 letras.",
      createRoomBtn: "Criar Sala PvP Online",
      joinRoomPlaceholder: "Código de 6 letras",
      joinRoomBtn: "Entrar na Sala",
      waitingRoom: "Aguardando oponente na sala {code}... Envie este código!",
      roomCodeLabel: "Código da Sala",
      cloudNeedSignIn: "Entre com uma Conta na Nuvem para Salas PvP Online, ou use Códigos de Baralho e PvP Local agora mesmo!",
      handoffTitle: "Passe o Aparelho para {name}",
      handoffSub: "{min}' · Esconda a mão e toque em Pronto quando {name} estiver olhando.",
      handoffReadyBtn: "Sou {name} - Mostrar Mão!",
    },
    arena: {
      minuteLabel: "{min}'",
      energyLabel: "Energia",
      goalMeterLabel: "Pressão de Gol",
      keeperShield: "Defesa Goleiro",
      yourTurn: "Turno de {name}",
      oppTurn: "{name} está jogando...",
      waitingOnline: "Aguardando turno online de {name}...",
      endTurnBtn: "Encerrar Turno ({next}') ⏭",
      selectLaneHint: "Toque em uma faixa vazia abaixo para escalar {name} ({cost}⚡)",
      castSpellBtn: "Usar {name} ({cost}⚡) ✨",
      attackReadyHint: "Toque nos jogadores acesos para Quebrar Muralhas ou Chutar a Gol!",
      attackBtn: "⚔ Quebrar",
      shootBtn: "⚽ Chutar a Gol!",
      emptyLane: "Faixa Livre",
      placeHere: "+ Escalar Aqui",
      laneNames: ["Ponta Esq.", "Área Central", "Ponta Dir."],
      yourHand: "Sua Mão ({n})",
      deckLeft: "Baralho: {n}",
      goalLogTitle: "Gols da Partida",
      noGoalsYet: "0-0 - Pressione no ataque para abrir o placar!",
      fullTimeWin: "FIM DE JOGO · VITÓRIA!",
      fullTimeLoss: "FIM DE JOGO · DERROTA",
      fullTimeDraw: "FIM DE JOGO · EMPATE",
      goalsScored: "Gols Marcados",
      newGoalRecord: "🔥 NOVO RECORDE PESSOAL DE GOLS!",
      rewardPack: "Ganhou {pack}!",
      rewardMascot: "Desbloqueou Rival: {name}!",
      rewardCoins: "+{n} Moedas 🪙",
      ripPacksNow: "Rasgar Pacotes",
      rematch: "Jogar de Novo",
      backLobby: "Voltar ao Lobby",
    },
    albumView: {
      heading: "Fichário Holográfico",
      progress: "{owned} / {total} cartas colecionadas",
      holoProgress: "{holo} Holo+ · {hyper} Hyper/Secret",
      all: "Todas (112)",
      legends: "Lendas Históricas (12)",
      supporters: "Clube & Torcida (6)",
      items: "Itens & Mantos (8)",
      holoPlus: "Holo / Hyper / Secret",
      squad: "Elenco Casa (35)",
      away: "Camisas Reserva (35)",
      rivals: "Mascotes K2 (16)",
      missing: "Faltando",
      lockedCard: "Rasgue Pacotes Misteriosos para conseguir esta carta!",
      legendUnlockHint: "Carta raríssima Hyper Rare / Secret Rare! Rasgue pacotes Misteriosos, Holo ou Cofre.",
      rivalUnlockHint: "Tire em Pacotes Misteriosos ou vença este clube na Liga Solo.",
      copiesLabel: "Cópias tiradas: {n}",
      close: "Fechar",
    },
    credits: `As cartas, habilidades e ações são criações de torcedor para o K League Clash TCG. Leoul, Lenyang e as músicas ${songTitle(SONG_2024, "pt")} e ${songTitle(SONG_2022, "pt")} pertencem ao Seoul E-Land FC. Os mascotes rivais da K League 2 pertencem aos seus clubes e são usados com permissão.`,
  },
};
