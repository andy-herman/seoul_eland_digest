import { CLUB_SONGS, songTitle } from "../lib/clubSongs";
import type { AbilityId, BattleRole, CardFinish, PackTier, RivalArchetype, StatKey, SynergyId } from "./engine";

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
    album: string;
  };
  stats: Record<StatKey, { short: string; full: string }>;
  finishes: Record<CardFinish, { label: string; short: string; perk: string }>;
  roles: Record<BattleRole, string>;
  abilities: Record<AbilityId, { name: string; desc: string }>;
  synergies: Record<SynergyId, { label: string; desc: string }>;
  walkoutBanners: Record<CardFinish, string>;
  archetypes: Record<RivalArchetype, string>;
  tiers: Record<1 | 2 | 3 | 4, string>;
  packNames: Record<PackTier, string>;
  packTaglines: Record<PackTier, string>;
  packOdds: Record<PackTier, string>;
  crossGameNames: Record<string, string>;
  hud: {
    coins: string;
    record: string;
    binder: string;
    holos: string;
    musicOn: string;
    musicOff: string;
    mute: string;
    unmute: string;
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
    readyCount: string;
    pityTracker: string;
    pityArmed: string;
    dailyTitle: string;
    dailyReady: string;
    dailyClaimed: string;
    dailyBtn: string;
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
  arena: {
    roundOf: string;
    yourTurnTitle: string;
    yourTurnSub: string;
    counterTurnTitle: string;
    counterTurnSub: string;
    chooseCardFirst: string;
    chooseStatPrompt: string;
    playCounterBtn: string;
    yourHand: string;
    drawPile: string;
    carryActive: string;
    roarBtn: string;
    roarArmed: string;
    roarUsed: string;
    scoutBtn: string;
    scoutUsed: string;
    scoutedLabel: string;
    switchBtn: string;
    switchArmed: string;
    switchUsed: string;
    switchHint: string;
    nextRound: string;
    seeResult: string;
    roundWin: string;
    roundLoss: string;
    roundDraw: string;
    shieldProc: string;
    carryGranted: string;
    vs: string;
    hiddenCard: string;
    matchWin: string;
    matchLoss: string;
    matchDraw: string;
    tiebreakNote: string;
    rewardPack: string;
    rewardMascot: string;
    rewardCoins: string;
    ripPacksNow: string;
    rematch: string;
    newRival: string;
    quitDuel: string;
    keysHint: string;
  };
  albumView: {
    heading: string;
    progress: string;
    holoProgress: string;
    all: string;
    legends: string;
    supporters: string;
    holoPlus: string;
    squad: string;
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
      "Collectible card game starring Seoul E-Land's 2026 squad, 16 K League 2 mascots, and 6 Mokdong Legends. Rip open random mystery foil packs, chase 3D holographic Hyper Rare and Secret Rare cards, and battle with a 7-card deck.",
    eyebrow: "Collectible card game · Mystery packs",
    heading: "K League Clash",
    ko: "K리그 클래시 TCG",
    intro:
      "Rip open random mystery foil packs to pull 3D holographic Ultra Rare, Hyper Rare Prismatic, and Secret Rare cards. Build a 7-card deck of Seoul E-Land players, legends and mascots, then outsmart every K League 2 club in tactical hand duels.",
    translateLabel: "Português",
    translateAria: "Play K League Clash in Portuguese",
    backToGames: "All games",
    tabs: {
      packs: "Rip Mystery Packs",
      duel: "Card Battle",
      album: "Holo Binder",
    },
    stats: {
      pac: { short: "PAC", full: "Pace" },
      sho: { short: "SHO", full: "Shooting" },
      pas: { short: "PAS", full: "Passing" },
      dri: { short: "DRI", full: "Dribbling" },
      def: { short: "DEF", full: "Defending" },
      phy: { short: "PHY", full: "Physical" },
    },
    finishes: {
      base: { label: "Base", short: "BASE", perk: "Standard Matchday Card" },
      foil: { label: "Rare Foil", short: "FOIL", perk: "+1 all stats · Metallic shimmer" },
      holo: { label: "Ultra Rare Holo", short: "HOLO", perk: "+2 all stats · 3D rainbow holo" },
      hyper: { label: "Hyper Rare", short: "HYPER RARE", perk: "+4 all stats · Prismatic 3D + Hyper Surge (+2)" },
      secret: { label: "Secret Rare", short: "SECRET ★", perk: "+6 all stats · 24K Gold-Rainbow Prism + Surge (+2)" },
    },
    roles: {
      FWD: "FWD",
      MID: "MID",
      DEF: "DEF",
      GK: "GK",
      MASCOT: "MASCOT",
      STAFF: "COACH",
      SUP: "SUPPORTER",
    },
    abilities: {
      "dead-ball": { name: "Dead Ball", desc: "+3 on SHO or PAS" },
      playmaker: { name: "Playmaker", desc: "+2 on PAS/DRI & +3 to your NEXT card" },
      "iron-wall": { name: "Iron Wall", desc: "+3 on DEF/PHY & cancels rival bonus" },
      "rapid-wing": { name: "Rapid Wing", desc: "+3 on PAC or DRI" },
      "aerial-power": { name: "Aerial Power", desc: "+3 on PHY or SHO" },
      "clean-sheet": { name: "Clean Sheet", desc: "+4 on DEF/PHY & blocks rival bonus" },
      "mokdong-roar": { name: "Mokdong Roar", desc: "+4 on any stat & +2 to your NEXT card" },
      "lucky-paw": { name: "Lucky Paw", desc: "+3 on PAC/PAS/DRI & cancels rival bonus" },
      "rival-flair": { name: "Mascot Flair", desc: "+2 on PAC or SHO" },
      "tactical-plan": { name: "Tactical Plan", desc: "+3 on PAS/DEF & +4 to your NEXT card" },
      "e3-chorus": { name: "E3 Voice", desc: "+3 on PAS/DRI & +3 to your NEXT card" },
      "drum-thunder": { name: "Ultramarine Drums", desc: "+3 on PHY/DEF & cancels rival bonus" },
      "leoul-girls-spark": { name: "Leoul Girls Spark", desc: "+3 on PAC/DRI & +3 to your NEXT card" },
    },
    synergies: {
      founders: { label: "2015–18 Founders", desc: "2+ Early Era Legends (+2)" },
      "mokdong-icons": { label: "Mokdong Legends", desc: "2+ Modern Era Icons (+2)" },
      "brazil-flair": { label: "Brazil Flair", desc: "2+ Brazilian Stars (+2)" },
      "squad-2026": { label: "2026 Squad", desc: "3+ 2026 Roster Cards (+2)" },
      "mascot-pack": { label: "Mascot Pack", desc: "2+ Mascots (+2)" },
      "leoul-park": { label: "Leoul Park 12th Man", desc: "2+ Coach / Supporters / Cheerleaders (+2)" },
    },
    walkoutBanners: {
      base: "MATCHDAY CARD",
      foil: "✦ RARE FOIL PULL!",
      holo: "🌈 ULTRA RARE HOLO!",
      hyper: "⚡ HYPER RARE PRISMATIC WALKOUT!",
      secret: "👑 SECRET RARE 24K LEGEND!",
    },
    archetypes: {
      keeper: "Mascot Keeper",
      wall: "Mascot Wall",
      engine: "Mascot Engine",
      wing: "Mascot Winger",
      captain: "Mascot Captain",
    },
    tiers: {
      1: "Tier 1",
      2: "Tier 2",
      3: "Tier 3",
      4: "Tier 4",
    },
    packNames: {
      mystery: "Mystery Matchday Pack",
      "holo-box": "Prismatic Holo Pack",
      "hyper-vault": "Hyper Mystery Vault",
    },
    packTaglines: {
      mystery: "5 random cards · Foil guaranteed · 22% Hyper/Secret chase!",
      "holo-box": "5 random cards · Holo guaranteed · 55% Hyper/Secret hit slot!",
      "hyper-vault": "5 random cards · 100% Guaranteed Hyper Rare or Secret Rare!",
    },
    packOdds: {
      mystery: "Hit slot: 36% Foil · 42% Holo · 17% Hyper · 5% Secret",
      "holo-box": "Hit slot: 45% Holo · 40% Hyper · 15% Secret",
      "hyper-vault": "Hit slot: 65% Hyper Rare · 35% Secret Rare",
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
      record: "W-D-L",
      binder: "Binder",
      holos: "Holo+",
      musicOn: "Music On",
      musicOff: "Music Off",
      mute: "Mute audio",
      unmute: "Unmute audio",
    },
    packsView: {
      stageHeading: "Mystery Booster Shop & Rip Stage",
      stageSub: "Earn free Matchday Coins from card battles, rip open sealed foil packs, and chase 3D holographic Hyper Rares & Secret Legends.",
      slideToRip: "SLIDE TO RIP OPEN ✂ ━━▶",
      tapToRip: "Drag across the top strip or click to tear open!",
      ripping: "TEARING FOIL...",
      tapCardFlip: "Tap the card stack to flip next ({n} left)",
      revealAll: "Flip All Remaining",
      ripAnother: "Rip Another Pack",
      donePack: "Back to Pack Shop",
      buyBtn: "Buy ({c} 🪙)",
      ripBtn: "Rip Open ({n})",
      readyCount: "{n} sealed",
      pityTracker: "Hyper/Secret Pity: {n}/5 packs",
      pityArmed: "★ NEXT PACK GUARANTEES HYPER OR SECRET RARE!",
      dailyTitle: "Free Daily Mystery Pack",
      dailyReady: "Claim 1 sealed Mystery Pack + 20 🪙 every day.",
      dailyClaimed: "Daily pack claimed! Come back tomorrow.",
      dailyBtn: "Claim Free Pack",
      newBadge: "NEW CARD!",
      upgradeBadge: "HOLO UPGRADE!",
      dupeBadge: "+{n} 🪙",
      tiltTip: "Move your cursor or finger over any Holo, Hyper Rare, or Secret Rare card to tilt the 3D hologram!",
      arcadeTitle: "Cross-Game Bonus Packs",
      arcadeDesc: "Play any other game on Seoul E-Land Digest in this browser to unlock free sealed packs here automatically.",
      arcadeClaimed: "Claimed",
      arcadeLocked: "Play to unlock",
    },
    setup: {
      pickRival: "1. Choose a K League 2 Rival",
      yourDeck: "2. Your 7-Card TCG Battle Deck",
      autoBest: "Best 7",
      shuffleDeck: "Random 7",
      editDeck: "Build Deck",
      doneEdit: "Done Building",
      deckHint: "Pick 7 cards from your Holo Binder (Squad, Legends & unlocked Rival Mascots).",
      startDuel: "Draw 5 & Start Card Battle",
      ladderCount: "Rivals beaten",
      tcgRulesTitle: "How Card Battles Work",
      tcgRules: [
        "Draw 5 cards from your 7-card deck (plus 2 bench draws in Rounds 2 & 3).",
        "On your turn, play ANY card from your hand and call a stat. When the rival calls a stat first, pick the best counter card from your hand!",
        "Trigger abilities (Iron Wall cancels rival bonuses, Playmaker boosts your next round by +3) and tilt your Hyper Rares for +2 Prismatic Surge.",
      ],
    },
    arena: {
      roundOf: "Round {r} of 5",
      yourTurnTitle: "Your Turn · Play a Card & Call a Stat",
      yourTurnSub: "Select a card from your hand below, then pick one of its 6 stats to attack.",
      counterTurnTitle: "Rival Calls {stat}!",
      counterTurnSub: "{name} challenges you on {stat}. Pick the best counter card from your hand to beat it!",
      chooseCardFirst: "Tap any card in your hand below to send it onto the pitch",
      chooseStatPrompt: "Now click a stat on your active card (or keys 1-6) to clash!",
      playCounterBtn: "Play Counter Card ⚔",
      yourHand: "Your Hand ({n} cards)",
      drawPile: "Bench Draw: {n}",
      carryActive: "Momentum Boost Active: +{n} to this round!",
      roarBtn: "Leoul Roar (+4)",
      roarArmed: "Roar Armed (+4)",
      roarUsed: "Roar Spent",
      scoutBtn: "Scout Rival",
      scoutUsed: "Scouted",
      scoutedLabel: "Scouted Rival Card",
      switchBtn: "Tactical Switch",
      switchArmed: "Switch Armed · Pick Any Stat!",
      switchUsed: "Switch Spent",
      switchHint: "Tactical Switch armed! Click ANY stat on your card to hijack the rival's call.",
      nextRound: "Next Round",
      seeResult: "Full-Time Result",
      roundWin: "Seoul takes the round!",
      roundLoss: "Rival takes the round",
      roundDraw: "All square!",
      shieldProc: "🛡 Shield canceled rival bonus!",
      carryGranted: "⚡ +{n} Momentum queued for next round!",
      vs: "VS",
      hiddenCard: "Face-Down Rival",
      matchWin: "Victory at Mokdong!",
      matchLoss: "Full-Time Defeat",
      matchDraw: "Honors Even",
      tiebreakNote: "Decided on total stat margin ({m})",
      rewardPack: "Won {pack}!",
      rewardMascot: "Unlocked Rival Card: {name}!",
      rewardCoins: "+{n} Matchday Coins 🪙",
      ripPacksNow: "Rip Your Sealed Packs",
      rematch: "Rematch",
      newRival: "Change Rival",
      quitDuel: "Back to Lobby",
      keysHint: "Keys: 1-6 pick stat · B Roar · Space/Enter continue",
    },
    albumView: {
      heading: "Holographic Card Binder",
      progress: "{owned} / {total} cards collected",
      holoProgress: "{holo} Holo+ · {hyper} Hyper/Secret",
      all: "All (68)",
      legends: "Era Legends (12)",
      supporters: "Coach & Fans (5)",
      holoPlus: "Holo / Hyper / Secret",
      squad: "Seoul Squad (35)",
      rivals: "K2 Mascots (16)",
      missing: "Missing",
      lockedCard: "Rip Mystery Packs to pull this card!",
      legendUnlockHint: "Exclusive Hyper Rare & Secret Rare chase card! Rip Mystery, Holo, or Hyper Vault packs.",
      rivalUnlockHint: "Pull from Mystery Packs or defeat this rival in Card Battle to unlock.",
      copiesLabel: "Copies pulled: {n}",
      close: "Close",
    },
    credits: `Card ratings and abilities are fan-made for K League Clash TCG. Leoul, Lenyang and the songs ${songTitle(SONG_2024, "en")} and ${songTitle(SONG_2022, "en")} belong to Seoul E-Land FC. K League 2 rival mascots belong to their clubs and are used with permission.`,
  },
  pt: {
    pageTitle: "K League Clash TCG | Seoul E-Land Digest",
    pageDescription:
      "Jogo de cartas colecionáveis com o elenco 2026 do Seoul E-Land, 16 mascotes da K League 2 e 6 Lendas de Mokdong. Rasgue pacotes misteriosos, cace cartas holográficas Hyper Rare e Secret Rare e duele com um baralho de 7 cartas.",
    eyebrow: "Jogo de cartas colecionáveis · Pacotes misteriosos",
    heading: "K League Clash",
    ko: "K리그 클래시 TCG",
    intro:
      "Rasgue pacotes misteriosos metalizados para tirar cartas holográficas 3D Ultra Holo, Hyper Rare Prismáticas e Secret Rare. Monte seu baralho de 7 cartas com jogadores, lendas e mascotes e vença os clubes da K League 2.",
    translateLabel: "English",
    translateAria: "Play K League Clash in English",
    backToGames: "Todos os jogos",
    tabs: {
      packs: "Rasgar Pacotes",
      duel: "Batalha de Cartas",
      album: "Fichário Holo",
    },
    stats: {
      pac: { short: "RIT", full: "Ritmo" },
      sho: { short: "FIN", full: "Finalização" },
      pas: { short: "PAS", full: "Passe" },
      dri: { short: "DRI", full: "Drible" },
      def: { short: "DEF", full: "Defesa" },
      phy: { short: "FIS", full: "Físico" },
    },
    finishes: {
      base: { label: "Base", short: "BASE", perk: "Carta padrão de jogo" },
      foil: { label: "Foil Rara", short: "FOIL", perk: "+1 em todos atributos · Brilho metálico" },
      holo: { label: "Ultra Holo", short: "HOLO", perk: "+2 em tudo · Holografia arco-íris 3D" },
      hyper: { label: "Hyper Rare", short: "HYPER RARE", perk: "+4 em tudo · Prisma 3D + Pulso Hyper (+2)" },
      secret: { label: "Secret Rare", short: "SECRET ★", perk: "+6 em tudo · Ouro Prismático 24K + Pulso (+2)" },
    },
    roles: {
      FWD: "ATA",
      MID: "MEI",
      DEF: "DEF",
      GK: "GOL",
      MASCOT: "MASCOTE",
      STAFF: "TÉCNICO",
      SUP: "TORCIDA",
    },
    abilities: {
      "dead-ball": { name: "Bola Parada", desc: "+3 em FIN ou PAS" },
      playmaker: { name: "Maestro", desc: "+2 em PAS/DRI e +3 na PRÓXIMA carta" },
      "iron-wall": { name: "Muralha", desc: "+3 em DEF/FIS e anula bônus rival" },
      "rapid-wing": { name: "Flecha", desc: "+3 em RIT ou DRI" },
      "aerial-power": { name: "Jogo Aéreo", desc: "+3 em FIS ou FIN" },
      "clean-sheet": { name: "Gol Fechado", desc: "+4 em DEF/FIS e bloqueia bônus rival" },
      "mokdong-roar": { name: "Rugido Mokdong", desc: "+4 em qualquer atributo e +2 na próxima" },
      "lucky-paw": { name: "Pata da Sorte", desc: "+3 em RIT/PAS/DRI e anula bônus rival" },
      "rival-flair": { name: "Ginga Mascote", desc: "+2 em RIT ou FIN" },
      "tactical-plan": { name: "Prancheta Tática", desc: "+3 em PAS/DEF e +4 na PRÓXIMA carta" },
      "e3-chorus": { name: "Voz do E3", desc: "+3 em PAS/DRI e +3 na PRÓXIMA carta" },
      "drum-thunder": { name: "Bateria Guncheong", desc: "+3 em FIS/DEF e anula bônus rival" },
      "leoul-girls-spark": { name: "Brilho Leoul Girls", desc: "+3 em RIT/DRI e +3 na PRÓXIMA carta" },
    },
    synergies: {
      founders: { label: "Fundadores 2015–18", desc: "2+ Lendas da Era Inicial (+2)" },
      "mokdong-icons": { label: "Ídolos de Mokdong", desc: "2+ Ídolos da Era Moderna (+2)" },
      "brazil-flair": { label: "Ginga Brasileira", desc: "2+ Craques Brasileiros (+2)" },
      "squad-2026": { label: "Elenco 2026", desc: "3+ Cartas do Elenco 2026 (+2)" },
      "mascot-pack": { label: "Alcateia Mascote", desc: "2+ Mascotes (+2)" },
      "leoul-park": { label: "12º Jogador Leoul Park", desc: "2+ Técnico / Torcida / Líderes (+2)" },
    },
    walkoutBanners: {
      base: "CARTA DE JOGO",
      foil: "✦ CARTA FOIL RARA!",
      holo: "🌈 ULTRA RARE HOLO!",
      hyper: "⚡ HYPER RARE PRISMÁTICA!",
      secret: "👑 SECRET RARE OURO 24K!",
    },
    archetypes: {
      keeper: "Goleiro Mascote",
      wall: "Zagueiro Mascote",
      engine: "Meia Mascote",
      wing: "Ponta Mascote",
      captain: "Capitão Mascote",
    },
    tiers: {
      1: "Nível 1",
      2: "Nível 2",
      3: "Nível 3",
      4: "Nível 4",
    },
    packNames: {
      mystery: "Pacote Misterioso",
      "holo-box": "Pacote Prismático Holo",
      "hyper-vault": "Cofre Hyper Misterioso",
    },
    packTaglines: {
      mystery: "5 cartas aleatórias · Foil garantida · 22% chance de Hyper/Secret!",
      "holo-box": "5 cartas aleatórias · Holo garantida · 55% chance de Hyper/Secret!",
      "hyper-vault": "5 cartas aleatórias · 100% Hyper Rare ou Secret Rare garantida!",
    },
    packOdds: {
      mystery: "Carta 5: 36% Foil · 42% Holo · 17% Hyper · 5% Secret",
      "holo-box": "Carta 5: 45% Holo · 40% Hyper · 15% Secret",
      "hyper-vault": "Carta 5: 65% Hyper Rare · 35% Secret Rare",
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
      record: "V-E-D",
      binder: "Fichário",
      holos: "Holo+",
      musicOn: "Música Ligada",
      musicOff: "Música Desligada",
      mute: "Silenciar som",
      unmute: "Ativar som",
    },
    packsView: {
      stageHeading: "Loja de Pacotes Misteriosos",
      stageSub: "Ganhe Moedas de Jogo em batalhas, rasgue pacotes lacrados e cace cartas holográficas 3D Hyper Rare e Lendas Secretas.",
      slideToRip: "DESLIZE PARA RASGAR ✂ ━━▶",
      tapToRip: "Arraste pela faixa superior ou clique para rasgar o pacote!",
      ripping: "RASGANDO O LACRE...",
      tapCardFlip: "Toque na pilha para virar a próxima ({n} restantes)",
      revealAll: "Revelar Todas",
      ripAnother: "Rasgar Outro Pacote",
      donePack: "Voltar à Loja",
      buyBtn: "Comprar ({c} 🪙)",
      ripBtn: "Rasgar ({n})",
      readyCount: "{n} lacrados",
      pityTracker: "Garantia Hyper/Secret: {n}/5 pacotes",
      pityArmed: "★ PRÓXIMO PACOTE GARANTE HYPER OU SECRET RARE!",
      dailyTitle: "Pacote Misterioso Diário",
      dailyReady: "Resgate 1 Pacote Misterioso lacrado + 20 🪙 todo dia.",
      dailyClaimed: "Resgatado hoje! Volte amanhã.",
      dailyBtn: "Resgatar Pacote Grátis",
      newBadge: "NOVA CARTA!",
      upgradeBadge: "EVOLUIU HOLO!",
      dupeBadge: "+{n} 🪙",
      tiltTip: "Passe o mouse ou o dedo sobre qualquer carta Holo, Hyper Rare ou Secret Rare para inclinar a holografia 3D!",
      arcadeTitle: "Pacotes Bônus dos Outros Jogos",
      arcadeDesc: "Jogue os outros jogos do Seoul E-Land Digest neste navegador para ganhar pacotes grátis aqui automaticamente.",
      arcadeClaimed: "Liberado",
      arcadeLocked: "Jogue para liberar",
    },
    setup: {
      pickRival: "1. Escolha o Rival da K League 2",
      yourDeck: "2. Seu Baralho de 7 Cartas",
      autoBest: "Melhores 7",
      shuffleDeck: "7 Aleatórias",
      editDeck: "Montar Baralho",
      doneEdit: "Concluir",
      deckHint: "Escolha 7 cartas do seu Fichário Holo (Elenco, Lendas e Mascotes desbloqueados).",
      startDuel: "Comprar 5 e Iniciar Batalha",
      ladderCount: "Rivais vencidos",
      tcgRulesTitle: "Como Funciona o Jogo de Cartas",
      tcgRules: [
        "Compre 5 cartas do seu baralho de 7 (mais 2 compras do banco nas Rodadas 2 e 3).",
        "Na sua vez, jogue QUALQUER carta da mão e escolha um atributo. Quando o rival desafia primeiro, escolha a melhor carta da mão para rebater!",
        "Ative habilidades (Muralha anula bônus rival, Maestro dá +3 na próxima) e aproveite o Pulso Prismático (+2) das Hyper Rares.",
      ],
    },
    arena: {
      roundOf: "Rodada {r} de 5",
      yourTurnTitle: "Sua Vez · Jogue uma Carta e Escolha o Atributo",
      yourTurnSub: "Escolha uma carta da sua mão abaixo e depois clique em um dos 6 atributos.",
      counterTurnTitle: "O Rival Chamou {stat}!",
      counterTurnSub: "{name} desafiou em {stat}. Escolha a melhor carta da sua mão para contra-atacar!",
      chooseCardFirst: "Toque em qualquer carta da sua mão abaixo para entrar em campo",
      chooseStatPrompt: "Agora clique em um atributo na sua carta (ou teclas 1-6) para duelar!",
      playCounterBtn: "Jogar Contra-Ataque ⚔",
      yourHand: "Sua Mão ({n} cartas)",
      drawPile: "Banco: {n}",
      carryActive: "Embalo Ativo: +{n} nesta rodada!",
      roarBtn: "Rugido do Leoul (+4)",
      roarArmed: "Rugido Armado (+4)",
      roarUsed: "Rugido Usado",
      scoutBtn: "Espiar Rival",
      scoutUsed: "Espiado",
      scoutedLabel: "Carta Rival Espiada",
      switchBtn: "Virada Tática",
      switchArmed: "Virada Armada · Escolha Qualquer Atributo!",
      switchUsed: "Virada Usada",
      switchHint: "Virada Tática armada! Clique em QUALQUER atributo na sua carta para trocar o duelo.",
      nextRound: "Próxima Rodada",
      seeResult: "Resultado Final",
      roundWin: "Ponto do Seoul E-Land!",
      roundLoss: "O rival venceu a rodada",
      roundDraw: "Tudo igual!",
      shieldProc: "🛡 Muralha anulou o bônus rival!",
      carryGranted: "⚡ +{n} de Embalo para a próxima rodada!",
      vs: "X",
      hiddenCard: "Carta Rival Oculta",
      matchWin: "Vitória em Mokdong!",
      matchLoss: "Fim de Jogo - Derrota",
      matchDraw: "Empate em Campo",
      tiebreakNote: "Decidido no saldo total de atributos ({m})",
      rewardPack: "Ganhou {pack}!",
      rewardMascot: "Desbloqueou Carta Rival: {name}!",
      rewardCoins: "+{n} Moedas de Jogo 🪙",
      ripPacksNow: "Rasgar Seus Pacotes",
      rematch: "Revanche",
      newRival: "Outro Rival",
      quitDuel: "Voltar ao Lobby",
      keysHint: "Teclas: 1-6 escolhe atributo · B Rugido · Espaço/Enter avança",
    },
    albumView: {
      heading: "Fichário Holográfico",
      progress: "{owned} / {total} cartas colecionadas",
      holoProgress: "{holo} Holo+ · {hyper} Hyper/Secret",
      all: "Todas (68)",
      legends: "Lendas Históricas (12)",
      supporters: "Técnico & Torcida (5)",
      holoPlus: "Holo / Hyper / Secret",
      squad: "Elenco Seoul (35)",
      rivals: "Mascotes K2 (16)",
      missing: "Faltando",
      lockedCard: "Rasgue Pacotes Misteriosos para conseguir esta carta!",
      legendUnlockHint: "Carta exclusiva Hyper Rare e Secret Rare! Rasgue pacotes Misteriosos, Holo ou Cofre Hyper.",
      rivalUnlockHint: "Tire em Pacotes Misteriosos ou vença este rival na Batalha de Cartas.",
      copiesLabel: "Cópias tiradas: {n}",
      close: "Fechar",
    },
    credits: `As notas e habilidades são criações de torcedor para o K League Clash TCG. Leoul, Lenyang e as músicas ${songTitle(SONG_2024, "pt")} e ${songTitle(SONG_2022, "pt")} pertencem ao Seoul E-Land FC. Os mascotes rivais da K League 2 pertencem aos seus clubes e são usados com permissão.`,
  },
};
