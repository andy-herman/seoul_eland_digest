import { CLUB_SONGS, songTitle } from "../lib/clubSongs";
import type { BattleRole, CardFinish, KeywordId, PackTier, SpellEffectId, SynergyId } from "./engine";

export type Locale = "en" | "pt" | "ko";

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
      "90-minute goal-scoring Trading Card Game featuring Seoul E-Land's 2026 Home & Away kits (70 cards), 10 Era Legends (2015-2024), Head Coach Kim Do-gyun, Seoul E-Land Reporter, NUEVO, Guncheong, Leoul Girls, Leader, Supporters Drums, classic kits, scarce holographic packs, accounts & PvP.",
    eyebrow: "Trading card game · Mystery packs · PvP",
    heading: "K League Clash",
    ko: "K리그 클래시 TCG",
    intro:
      "Rip open mystery foil packs chasing genuinely rare 3D holographic Hyper Rare & Secret Rare cards across 112 club cards: 2026 Home & Away kits, 10 Era Legends, Coach Kim Do-gyun, Seoul E-Land Reporter, NUEVO, Guncheong, Leoul Girls, Leader, and 8 club gear items. Build a 10-card deck, cast spells, break walls, and score as many goals as possible in 90 minutes!",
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
      "aram-interview": { name: "Pitchside Scoop", desc: "Draw 2 cards. Your next player deployed gains ⚡ Rush & +2 ATK." },
      "nuevo-voice": { name: "E3 Voice", desc: "All friendly players gain +3 ATK this turn & fire +4 Goal Pressure." },
      "guncheong-drums": { name: "Ultramarine Drums", desc: "Deal 3 damage to ALL enemy pitch cards & give your team +2 HP + Shield." },
      "leoul-girls-spark": { name: "Leoul Girls Spark", desc: "Gain +2⚡ Energy now & ready all exhausted pitch attackers to strike again!" },
      "cheer-captain-roar": { name: "짝짝 짝짝짝 서울!", desc: "Fire +5 direct Goal Pressure & give all friendly players +2 ATK & ready!" },
      "roddys-drum": { name: "Supporters Cadence", desc: "Navy snare cadence! All friendly pitch players +2 ATK this turn & +3 Goal Pressure." },
      "captains-band": { name: "Captain's Band", desc: "Crown your strongest pitch player Captain: +3 ATK, +3 HP & Clean Sheet shield!" },
      "leoul-shop": { name: "Leoul Shop Haul", desc: "Visit Mokdong's Leoul Shop! Draw 2 cards & restore +2⚡ Energy right now." },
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
        "Deploy players into the 3 pitch lanes (Left, Center, Right). Cast Coach Kim Do-gyun, Seoul E-Land Reporter, NUEVO, Guncheong, Leoul Girls, Leader, or Supporters Drums & classic kit spells to draw cards, buff ATK, or blast enemies.",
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
      "Jogo de cartas de 90 minutos com 112 cartas do Seoul E-Land: elenco 2026 Casa e Reserva, 10 Lendas (2015-2024), Técnico Kim Do-gyun, Repórter do Seoul E-Land, NUEVO, Guncheong, Leoul Girls, Líder, Caixa da Torcida, mantos clássicos, pacotes raros, contas e PvP.",
    eyebrow: "Jogo de cartas colecionáveis · Pacotes · PvP",
    heading: "K League Clash",
    ko: "K리그 클래시 TCG",
    intro:
      "Rasgue pacotes misteriosos atrás de cartas holográficas 3D Hyper Rare e Secret Rare entre 112 cartas do clube: elenco Casa e Reserva, 10 Lendas históricas, Técnico Kim Do-gyun, Repórter do Seoul E-Land, NUEVO, Guncheong, Leoul Girls, Líder e 8 itens oficiais. Monte um baralho de 10 cartas e faça o máximo de gols em 90 minutos!",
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
      "aram-interview": { name: "Exclusiva de Campo", desc: "Compre 2 cartas. Seu próximo jogador entra com ⚡ Ímpeto e +2 ATQ." },
      "nuevo-voice": { name: "Voz do E3", desc: "Todo seu time ganha +3 ATQ neste turno e +4 de Pressão de Gol." },
      "guncheong-drums": { name: "Bateria Guncheong", desc: "Causa 3 de dano a TODOS os rivais em campo e dá +2 DEF + Escudo." },
      "leoul-girls-spark": { name: "Brilho Leoul Girls", desc: "Restaura +2⚡ Energia agora e reativa atacantes para chutar de novo!" },
      "cheer-captain-roar": { name: "짝짝 짝짝짝 서울!", desc: "+5 de Pressão de Gol direta e +2 ATQ + ataque pronto para o time!" },
      "roddys-drum": { name: "Ritmo da Torcida", desc: "Caixa da torcida! Todo o time +2 ATQ neste turno e +3 de Pressão de Gol." },
      "captains-band": { name: "Faixa de Capitão", desc: "Coroa seu jogador mais forte em campo: +3 ATQ, +3 DEF e Escudo!" },
      "leoul-shop": { name: "Visita à Leoul Shop", desc: "Loja oficial em Mokdong! Compre 2 cartas e restaure +2⚡ Energia." },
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
        "Escale jogadores nas 3 faixas (Esquerda, Centro, Direita). Jogue Técnico Kim Do-gyun, Repórter do Seoul E-Land, NUEVO, Guncheong, Leoul Girls, Líder ou Caixa da Torcida para comprar cartas, fortalecer o ataque ou atingir rivais.",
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
  ko: {
    pageTitle: "K League Clash TCG | 서울 이랜드 다이제스트",
    pageDescription:
      "서울 이랜드 FC 2026 홈·원정 선수단(70장), 시대별 레전드 10명(2015-2024), 김도균 감독, 서울 이랜드 리포터, 누에보, 군청, 레울걸스, 리더, 서포터즈 드럼, 클래식 유니폼까지 112장 카드로 즐기는 90분 득점 TCG & PvP.",
    eyebrow: "트레이딩 카드 게임 · 미스터리 팩 · PvP",
    heading: "K League Clash",
    ko: "K리그 클래시 TCG",
    intro:
      "미스터리 포일 팩을 뜯어 112장(2026 홈·원정 선수단, 시대별 레전드 10명, 김도균 감독, 서울 이랜드 리포터, 누에보, 군청, 레울걸스, 리더, 서포터즈 드럼·주장 완장·레울샵·클래식 유니폼)의 3D 홀로그램 하이퍼·시크릿 레어를 모아보세요. 10장 덱으로 스펠을 쓰고 수비벽을 뚫어 90분 동안 최다 득점에 도전하세요!",
    translateLabel: "English",
    translateAria: "Play K League Clash in English",
    backToGames: "전체 게임",
    tabs: {
      packs: "미스터리 팩",
      duel: "솔로 리그",
      pvp: "PvP & 랭킹",
      album: "홀로 바인더",
    },
    finishes: {
      base: { label: "베이스", short: "BASE", perk: "기본 매치데이 카드" },
      foil: { label: "레어 포일", short: "FOIL", perk: "체력 +1 · 메탈릭 포일 광택" },
      holo: { label: "울트라 홀로", short: "HOLO", perk: "공격 +1 / 체력 +1 · 3D 무지개 홀로그램" },
      hyper: { label: "하이퍼 레어", short: "HYPER RARE", perk: "공격 +1 / 체력 +2 · 희귀 3D 코스믹 프리즘" },
      secret: { label: "시크릿 레어", short: "SECRET ★", perk: "공격 +2 / 체력 +2 · 초희귀 24K 골드 레인보우" },
    },
    roles: {
      FWD: "공격수",
      MID: "미드필더",
      DEF: "수비수",
      GK: "골키퍼",
      MASCOT: "마스코트",
      STAFF: "코칭/프레스",
      SUP: "서포터즈",
      ITEM: "구단 아이템",
    },
    keywords: {
      rush: { badge: "⚡ 돌파", desc: "배치한 바로 그 턴에 즉시 공격하거나 슈팅할 수 있습니다." },
      wall: { badge: "🛡 철벽", desc: "골문 슈팅을 가로막습니다. 상대는 철벽을 먼저 무너뜨려야 합니다." },
      "dead-ball": { badge: "🎯 데드볼", desc: "배치 시 맞은편 레인에 3 피해 + 즉시 슈팅 압박 +3." },
      playmaker: { badge: "🤝 플레이메이커", desc: "배치 시 그라운드의 다른 모든 아군 공격력 +2." },
      "double-strike": { badge: "💥 더블 스트라이크", desc: "한 턴에 두 번 공격합니다!" },
      "clean-sheet": { badge: "🧤 클린시트", desc: "첫 피해를 막는 골드 방어막과 골문 수비 +3을 부여합니다." },
      roar: { badge: "🦁 포효", desc: "배치 시 상대 그라운드 카드 전원에게 2 피해를 줍니다." },
      "lucky-paw": { badge: "🐾 럭키 포", desc: "배치 시 카드 1장을 뽑고 에너지 +1⚡을 얻습니다." },
    },
    spells: {
      "coach-plan": { name: "전술 플랜", desc: "카드 2장을 뽑고 그라운드의 모든 아군에게 공격 +2 / 체력 +2." },
      "aram-interview": { name: "현장 특종 리포트", desc: "카드 2장을 뽑고 다음 배치 선수에게 ⚡ 돌파와 공격 +2 부여." },
      "nuevo-voice": { name: "E3의 함성", desc: "이번 턴 모든 아군 공격 +3 및 직접 슈팅 압박 +4." },
      "guncheong-drums": { name: "울트라마린 응원", desc: "상대 그라운드 전원에게 3 피해 + 아군 체력 +2 & 방어막." },
      "leoul-girls-spark": { name: "레울걸스 스파크", desc: "즉시 에너지 +2⚡ 회복 & 공격을 마친 아군 공격수 재가동!" },
      "cheer-captain-roar": { name: "짝짝 짝짝짝 서울!", desc: "직접 슈팅 압박 +5 + 모든 아군 공격 +2 및 즉시 공격 가능!" },
      "roddys-drum": { name: "서포터즈 리듬", desc: "네이비 스네어 드럼 박자! 이번 턴 모든 아군 공격 +2 & 슈팅 압박 +3." },
      "captains-band": { name: "주장의 품격", desc: "가장 강한 아군 선수를 주장으로 임명: 공격 +3, 체력 +3, 클린시트 방어막!" },
      "leoul-shop": { name: "레울샵 굿즈 하울", desc: "목동 레울파크 공식 스토어 방문! 카드 2장 드로우 & 에너지 +2⚡ 즉시 회복." },
      "muffler-classic": { name: "머플러를 들어라", desc: "모든 아군 공격 +1 / 체력 +2 강화 & 카드 1장 드로우." },
      "muffler-leopard": { name: "와일드 레울 웨이브", desc: "상대 그라운드 수비수 전원에게 2 피해 & 슈팅 압박 +3." },
      "kit-2015": { name: "2015 와일드 레울", desc: "가장 강한 공격수에게 이번 턴 공격 +4 & 추가 공격 기회 부여!" },
      "kit-2022": { name: "목동 요새", desc: "모든 아군 체력 +3, 골 방어막 +3 & 최강 수비수 클린시트 방어막!" },
      "kit-2024": { name: "창단 10주년", desc: "그라운드의 모든 아군 공격 +2 / 체력 +2 & 직접 슈팅 압박 +4!" },
    },
    synergies: {
      founders: { label: "2015-18 창단 세대", desc: "초기 레전드 2장+ (배치 시 +1/+1)" },
      "mokdong-icons": { label: "목동 아이콘", desc: "목동 시대 레전드 2장+ (배치 시 +1/+1)" },
      "brazil-flair": { label: "삼바 커넥션", desc: "브라질 선수 2장+ (배치 시 +1/+1)" },
      "squad-2026": { label: "2026 선수단", desc: "2026 선수 카드 4장+ (배치 시 +1/+1)" },
      "mascot-pack": { label: "마스코트 군단", desc: "마스코트 2장+ (배치 시 +1/+1)" },
      "leoul-park": { label: "레울파크 12번째 선수", desc: "감독/리포터/서포터즈/아이템 2장+ (+1/+1)" },
    },
    walkoutBanners: {
      base: "매치데이 카드",
      foil: "✦ 레어 포일 획득!",
      holo: "🌈 울트라 레어 홀로그램!",
      hyper: "⚡ 하이퍼 레어 프리즈매틱!!",
      secret: "👑 시크릿 레어 24K 골드!!!",
    },
    tiers: { 1: "티어 1", 2: "티어 2", 3: "티어 3", 4: "티어 4" },
    packNames: {
      mystery: "미스터리 매치데이 팩",
      "holo-box": "프리즈매틱 홀로 팩",
      "hyper-vault": "챔피언 볼트",
    },
    packTaglines: {
      mystery: "무작위 5장 · 포일 이상 보장 · 하이퍼·시크릿 진성 희귀 확률!",
      "holo-box": "무작위 5장 · 울트라 홀로 이상 보장 · 상위 등급 확률 상승!",
      "hyper-vault": "무작위 5장 · 하이퍼/시크릿 합산 35% 프리미엄 볼트!",
    },
    packOdds: {
      mystery: "5번 슬롯 확률: 포일 68% · 홀로 27.5% · 하이퍼 3.8% · 시크릿 0.7%",
      "holo-box": "5번 슬롯 확률: 홀로 86% · 하이퍼 11.5% · 시크릿 2.5%",
      "hyper-vault": "5번 슬롯 확률: 홀로 65% · 하이퍼 27% · 시크릿 8%",
    },
    crossGameNames: {
      "penalty-party": "페널티 파티",
      "dribble-dash": "드리블 대시",
      "balloon-battle": "벌룬 배틀",
      "head-to-head": "헤드 투 헤드 리그",
      "mascot-kart": "마스코트 카트",
      "seoul-song": "서울의 노래 리듬",
      "take-five": "테이크 파이브",
      "paw-hunt": "레냥의 발자국 찾기",
      "clap-for-seoul": "박수로 서울을",
      "yut-nori": "윷놀이 FC",
      "tifo-master": "티포 마스터",
      "defend-mokdong": "목동 수비전",
      "quiz-night": "이랜드 퀴즈 나이트",
      "keepy-uppy": "레울 리프팅",
    },
    hud: {
      coins: "코인",
      goals: "득점",
      record: "승-무-패",
      binder: "바인더",
      accountBtn: "계정 / 가입",
      musicOn: "음악 켜짐",
      musicOff: "음악 꺼짐",
      mute: "음소거",
      unmute: "음소거 해제",
    },
    account: {
      title: "서포터 계정 & 클라우드 동기화",
      cloudReady: "클라우드 동기화 활성화 · 컬렉션, 랭킹, 온라인 PvP 룸이 자동 저장됩니다.",
      localMode: "이 기기에서 로컬 프로필이 활성화되어 있습니다.",
      signUpTab: "계정 만들기",
      signInTab: "로그인",
      nicknameLabel: "서포터 닉네임 (랭킹 및 PvP 표시)",
      emailLabel: "이메일",
      passwordLabel: "비밀번호 (8자 이상)",
      countryLabel: "거주 국가",
      langLabel: "선호 기사 언어 (새 글 이메일 알림용)",
      emailOptInLabel: "새 서울 이랜드 기사·리뷰 발행 시 이메일 알림 받기 (언제든 수신 거부)",
      savePrefsBtn: "이메일 설정 저장",
      ageCheck: "만 14세 이상이며 개인정보 처리방침과 이용약관에 동의합니다.",
      signUpBtn: "서포터 계정 만들기",
      signInBtn: "로그인",
      signOutBtn: "로그아웃",
      exportDataBtn: "내 데이터 다운로드 (JSON)",
      deleteAccountBtn: "계정 및 클라우드 데이터 삭제",
      deleteConfirmBtn: "영구 삭제 최종 확인",
      privacyTermsNote: "이메일(비공개)과 닉네임만 보관되며 언제든 즉시 삭제할 수 있습니다.",
      signedInAs: "로그인됨:",
      careerGoals: "누적 득점",
      bestMatchGoals: "90분 최다 득점",
      packsRipped: "개봉한 팩",
      leaderboardTitle: "목동 최다 득점 리더보드",
      cloudSetupNote: "로컬 기기 모드가 활성화되어 있습니다.",
    },
    packsView: {
      stageHeading: "미스터리 팩 상점 & 개봉 무대",
      stageSub: "경기에서 골을 넣고 코인과 팩을 모으세요. 하이퍼 레어(3.8%)와 시크릿 레어(0.7%)는 진짜 희소한 그레일 카드입니다!",
      slideToRip: "옆으로 밀어 팩 뜯기 ✂ ━━▶",
      tapToRip: "상단 포일 절취선을 드래그하거나 바로 개봉을 누르세요!",
      ripping: "포일 개봉 중...",
      tapCardFlip: "카드를 눌러 다음 카드 확인 ({n}장 남음)",
      revealAll: "남은 카드 모두 열기",
      ripAnother: "팩 하나 더 뜯기",
      donePack: "팩 상점으로 돌아가기",
      buyBtn: "구매 ({c} 🪙)",
      ripBtn: "개봉하기 ({n})",
      pityTracker: "하이퍼/시크릿 천장: {n}/25팩",
      pityArmed: "★ 천장 발동: 다음 팩에서 하이퍼 또는 시크릿 확정!",
      dailyBtn: "오늘의 무료 팩 받기",
      dailyClaimed: "오늘 무료 팩 수령 완료!",
      newBadge: "NEW!",
      upgradeBadge: "홀로 승급!",
      dupeBadge: "+{n} 🪙",
      tiltTip: "포일·홀로·하이퍼·시크릿 카드 위에 마우스나 손가락을 움직여 3D 홀로그램 반사를 확인해 보세요!",
      arcadeTitle: "아케이드 연동 보너스 팩",
      arcadeDesc: "서울 이랜드 다이제스트의 다른 미니게임을 플레이하면 보너스 팩이 자동으로 열립니다.",
      arcadeClaimed: "수령 완료",
      arcadeLocked: "플레이하여 해금",
    },
    setup: {
      pickRival: "1. K리그2 상대 팀 선택",
      yourDeck: "2. 내 10장 TCG 배틀 덱",
      autoBest: "최강 10장",
      shuffleDeck: "랜덤 10장",
      editDeck: "덱 편집",
      doneEdit: "편집 완료",
      deckHint: "10장을 고르세요(선수, 원정 키트, 시대별 레전드, 감독·리포터·서포터즈·아이템 스펠 조합).",
      startDuel: "90분 TCG 경기 킥오프",
      ladderCount: "격파한 라이벌",
      tcgRulesTitle: "플레이 방법 (90분 최다 득점 TCG)",
      tcgRules: [
        "6턴 = 90분 경기(15분~90분). 매 턴 에너지가 3⚡에서 8⚡까지 늘어나 여러 선수와 스펠을 동시에 전개할 수 있습니다!",
        "왼쪽·중앙·오른쪽 3개 레인에 선수를 배치하고 김도균 감독, 서울 이랜드 리포터, 누에보, 군청, 레울걸스, 리더, 서포터즈 드럼·클래식 유니폼 스펠로 판을 뒤집으세요.",
        "초록빛이 켜진 선수를 눌러 상대 🛡 철벽을 깨거나 빈 레인으로 슈팅하세요! 슈팅 게이지가 10에 도달할 때마다 ⚽ 골이 터집니다. 90분 동안 최대한 많은 골을 넣으세요!",
      ],
    },
    pvpView: {
      heading: "PvP 대전 & 목동 리더보드",
      sub: "기기 한 대로 로컬 2인 대전을 하거나, 내 10장 덱 코드를 공유해 친구와 겨루고, 6자리 온라인 PvP 룸을 열어보세요!",
      passPlayTitle: "로컬 2인 교대 PvP",
      passPlayDesc: "한 화면에서 두 명이 6턴(90분) 맞대결을 펼칩니다. 턴마다 손패 가림 화면이 제공됩니다.",
      passPlayBtn: "로컬 2인 대전 시작",
      deckCodeTitle: "친구 덱 챌린지 코드",
      deckCodeDesc: "내가 모은 레전드와 홀로그램 등급까지 담긴 10장 덱 코드를 복사해 친구에게 보내거나, 친구 코드를 붙여넣어 대결하세요.",
      yourDeckCode: "내 10장 덱 코드",
      copyCode: "내 덱 코드 복사",
      copied: "복사됨!",
      pastePlaceholder: "친구의 SED1-... 덱 코드 붙여넣기",
      battleDeckBtn: "친구 덱과 대결 ⚔",
      invalidCode: "올바른 덱 코드가 아닙니다 (SED1-로 시작해야 합니다).",
      onlineTitle: "실시간 온라인 PvP 룸 (6자리 코드)",
      onlineDesc: "6자리 방 코드로 친구와 실시간 턴제 온라인 대전을 열거나 참가하세요.",
      createRoomBtn: "온라인 PvP 방 만들기",
      joinRoomPlaceholder: "6자리 방 코드 입력",
      joinRoomBtn: "방 참가",
      waitingRoom: "방 {code}에서 상대 입장을 기다리는 중... 이 코드를 공유하세요!",
      roomCodeLabel: "방 코드",
      cloudNeedSignIn: "실시간 온라인 PvP 룸을 열려면 서포터 계정에 로그인하세요. 덱 챌린지 코드와 로컬 2인 PvP는 지금 바로 즐길 수 있습니다!",
      handoffTitle: "{name}님에게 기기를 넘겨주세요",
      handoffSub: "{min}분 · 손패를 가린 뒤 {name}님이 준비되면 아래 버튼을 누르세요.",
      handoffReadyBtn: "{name} 준비 완료 - 손패 보기!",
    },
    arena: {
      minuteLabel: "{min}분",
      energyLabel: "에너지",
      goalMeterLabel: "슈팅 게이지",
      keeperShield: "골키퍼 방어",
      yourTurn: "{name}의 턴",
      oppTurn: "{name}의 공격 중...",
      waitingOnline: "{name}의 온라인 턴을 기다리는 중...",
      endTurnBtn: "턴 종료 ({next}분) ⏭",
      selectLaneHint: "아래 빈 초록 레인을 눌러 {name} ({cost}⚡) 배치",
      castSpellBtn: "{name} 발동 ({cost}⚡) ✨",
      attackReadyHint: "빛나는 선수를 눌러 상대 철벽을 깨거나 골문으로 슈팅하세요!",
      attackBtn: "⚔ 돌파 대결",
      shootBtn: "⚽ 골문 슈팅!",
      emptyLane: "빈 레인",
      placeHere: "+ 여기 배치",
      laneNames: ["왼쪽 측면", "중앙 박스", "오른쪽 측면"],
      yourHand: "내 손패 ({n})",
      deckLeft: "남은 덱: {n}",
      goalLogTitle: "경기 득점 기록",
      noGoalsYet: "0-0 - 공격 압박을 쌓아 선제골을 터뜨리세요!",
      fullTimeWin: "경기 종료 · 승리!",
      fullTimeLoss: "경기 종료 · 패배",
      fullTimeDraw: "경기 종료 · 무승부",
      goalsScored: "득점 수",
      newGoalRecord: "🔥 개인 최다 득점 신기록!",
      rewardPack: "{pack} 획득!",
      rewardMascot: "라이벌 카드 해금: {name}!",
      rewardCoins: "+{n} 코인 🪙",
      ripPacksNow: "지금 팩 뜯기",
      rematch: "다시 대결",
      backLobby: "로비로 돌아가기",
    },
    albumView: {
      heading: "홀로그램 카드 바인더",
      progress: "{owned} / {total}장 수집 완료",
      holoProgress: "홀로+ {holo}장 · 하이퍼/시크릿 {hyper}장",
      all: "전체 (112)",
      legends: "시대별 레전드 (12)",
      supporters: "구단 & 서포터즈 (6)",
      items: "아이템 & 유니폼 (8)",
      holoPlus: "홀로 / 하이퍼 / 시크릿",
      squad: "2026 홈 선수단 (35)",
      away: "2026 원정 키트 (35)",
      rivals: "K리그2 마스코트 (16)",
      missing: "미보유",
      lockedCard: "미스터리 팩을 뜯어 이 카드를 모아보세요!",
      legendUnlockHint: "초희귀 하이퍼·시크릿 레어 카드! 미스터리·홀로·챔피언 볼트 팩에서 등장합니다.",
      rivalUnlockHint: "미스터리 팩에서 뽑거나 솔로 리그에서 이 구단을 꺾어 해금하세요.",
      copiesLabel: "보유 수량: {n}장",
      close: "닫기",
    },
    credits: `카드 능력치, 키워드, 스펠은 K League Clash TCG를 위해 제작된 팬 콘텐츠입니다. 레울, 레냥 및 구단 응원가 ${songTitle(SONG_2024, "en")}, ${songTitle(SONG_2022, "en")}의 권리는 서울 이랜드 FC에 있으며, K리그2 다른 구단 마스코트는 각 구단의 자산으로 허가를 받아 사용했습니다.`,
  },
};
