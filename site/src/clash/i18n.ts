import { CLUB_SONGS, songTitle } from "../lib/clubSongs";
import type { PackTier, RivalArchetype, StatKey } from "./engine";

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
    duel: string;
    packs: string;
    album: string;
  };
  stats: Record<StatKey, { short: string; full: string }>;
  gkNote: string;
  archetypes: Record<RivalArchetype, string>;
  tiers: Record<1 | 2 | 3 | 4, string>;
  packNames: Record<PackTier, string>;
  packDesc: Record<PackTier, string>;
  crossGameNames: Record<string, string>;
  hud: {
    record: string;
    streak: string;
    album: string;
    stars: string;
    musicOn: string;
    musicOff: string;
    mute: string;
    unmute: string;
  };
  setup: {
    pickRival: string;
    yourHand: string;
    autoBest: string;
    shuffleHand: string;
    customizeDeck: string;
    hideCustomize: string;
    deckHint: string;
    startDuel: string;
    beatenTag: string;
    ladderCount: string;
  };
  arena: {
    roundOf: string;
    yourPick: string;
    rivalPick: string;
    pickStatHint: string;
    rivalChoosing: string;
    roarBtn: string;
    roarArmed: string;
    roarUsed: string;
    styleBonus: string;
    nextRound: string;
    seeResult: string;
    roundWin: string;
    roundLoss: string;
    roundDraw: string;
    vs: string;
    hiddenCard: string;
    matchWin: string;
    matchLoss: string;
    matchDraw: string;
    tiebreakNote: string;
    rewardPack: string;
    rewardMascot: string;
    rewardStars: string;
    openPacksNow: string;
    rematch: string;
    newRival: string;
    quitDuel: string;
    keysHint: string;
  };
  packsView: {
    heading: string;
    sub: string;
    dailyTitle: string;
    dailyReady: string;
    dailyClaimed: string;
    dailyBtn: string;
    craftTitle: string;
    craftDesc: string;
    craftBtn: string;
    openBtn: string;
    emptyPack: string;
    newBadge: string;
    dupeBadge: string;
    arcadeTitle: string;
    arcadeDesc: string;
    arcadeClaimed: string;
    arcadeLocked: string;
    revealHint: string;
  };
  albumView: {
    heading: string;
    progress: string;
    all: string;
    squad: string;
    rivals: string;
    missing: string;
    lockedCard: string;
    close: string;
    styleHeading: string;
    rivalUnlockHint: string;
  };
  credits: string;
}

const [SONG_2024, SONG_2022] = CLUB_SONGS;

export const CLASH_STRINGS: Record<Locale, ClashStrings> = {
  en: {
    pageTitle: "K League Clash | Seoul E-Land Digest",
    pageDescription:
      "Tactical FC card duels featuring all 35 Seoul E-Land 2026 players and 16 K League 2 rival mascots. Win sticker packs, trigger PlayStyle bonuses, and complete the 51-sticker album.",
    eyebrow: "Card duel · Sticker album",
    heading: "K League Clash",
    ko: "K리그 클래시",
    intro:
      "Draft five 2026 Seoul E-Land FC cards and duel all 16 K League 2 rival mascots across five stat rounds. Match PlayStyles for +3 boosts, tear open foil packs, and complete the 51-sticker club album.",
    translateLabel: "Português",
    translateAria: "Play K League Clash in Portuguese",
    backToGames: "All games",
    tabs: {
      duel: "Duel Arena",
      packs: "Open Packs",
      album: "Sticker Album",
    },
    stats: {
      pac: { short: "PAC", full: "Pace" },
      sho: { short: "SHO", full: "Shooting" },
      pas: { short: "PAS", full: "Passing" },
      dri: { short: "DRI", full: "Dribbling" },
      def: { short: "DEF", full: "Defending" },
      phy: { short: "PHY", full: "Physical" },
    },
    gkNote: "GK reflexes & diving boost DEF/PHY/DRI",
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
      bronze: "Bronze Pack",
      silver: "Silver Pack",
      gold: "Gold Pack",
      "new-gold": "Guaranteed New Pack",
    },
    packDesc: {
      bronze: "3 stickers from the 2026 squad & K League 2 mascots",
      silver: "4 stickers · 1 guaranteed Silver+ Seoul E-Land player",
      gold: "5 stickers · 1 guaranteed Star Player + 1 Rival Mascot",
      "new-gold": "5 stickers · Guarantees up to 2 brand-new stickers",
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
      record: "W-D-L",
      streak: "Streak",
      album: "Album",
      stars: "Stars",
      musicOn: "Music On",
      musicOff: "Music Off",
      mute: "Mute audio",
      unmute: "Unmute audio",
    },
    setup: {
      pickRival: "1. Pick a K League 2 rival",
      yourHand: "2. Your 5-card Seoul E-Land hand",
      autoBest: "Best 5",
      shuffleHand: "Random 5",
      customizeDeck: "Edit hand",
      hideCustomize: "Done editing",
      deckHint: "Tap any 5 unlocked players below to build your match hand.",
      startDuel: "Kick Off 5-Round Duel",
      beatenTag: "Cleared",
      ladderCount: "Rivals beaten",
    },
    arena: {
      roundOf: "Round {r} of 5",
      yourPick: "Your initiative - pick a stat",
      rivalPick: "Rival initiative",
      pickStatHint: "Choose PAC, SHO, PAS, DRI, DEF or PHY on your card. Highlighted stats trigger a +3 PlayStyle boost.",
      rivalChoosing: "{name} is picking a stat...",
      roarBtn: "Leoul Roar (+4)",
      roarArmed: "Roar Armed (+4)",
      roarUsed: "Roar Spent",
      styleBonus: "+3 {style}",
      nextRound: "Next Round",
      seeResult: "Full-Time Result",
      roundWin: "Seoul takes the round!",
      roundLoss: "Rival wins the round",
      roundDraw: "Dead level!",
      vs: "VS",
      hiddenCard: "Rival Card",
      matchWin: "Victory at Mokdong!",
      matchLoss: "Full-Time Defeat",
      matchDraw: "Honors Even",
      tiebreakNote: "Decided on total stat margin ({m})",
      rewardPack: "Earned {pack}!",
      rewardMascot: "Unlocked rival sticker: {name}!",
      rewardStars: "+{n} Sticker Stars",
      openPacksNow: "Open Packs",
      rematch: "Rematch",
      newRival: "Pick Rival",
      quitDuel: "Back to Lobby",
      keysHint: "Keys: 1-6 pick stat · B toggle Roar · Space/Enter continue",
    },
    packsView: {
      heading: "Sticker Packs",
      sub: "Tear open packs to unlock all 35 squad cards and 16 rival mascots. Duplicate stickers give Stars toward Guaranteed New packs.",
      dailyTitle: "Daily Matchday Pack",
      dailyReady: "Your free daily Silver Pack is waiting.",
      dailyClaimed: "Claimed for today. Come back tomorrow for another Silver Pack!",
      dailyBtn: "Claim Free Silver Pack",
      craftTitle: "Star Forge",
      craftDesc: "Trade 10 Sticker Stars for a Guaranteed New Gold Pack (no frustrating dead ends).",
      craftBtn: "Forge Pack (10 ★)",
      openBtn: "Tear Open",
      emptyPack: "None ready",
      newBadge: "NEW!",
      dupeBadge: "+{n} ★",
      arcadeTitle: "Cross-Game Arcade Rewards",
      arcadeDesc: "Play any other game on Seoul E-Land Digest in this browser to unlock bonus packs here automatically.",
      arcadeClaimed: "Pack claimed",
      arcadeLocked: "Play to unlock",
      revealHint: "Latest pack haul:",
    },
    albumView: {
      heading: "2026 Club Sticker Album",
      progress: "{owned} / {total} stickers collected",
      all: "All (51)",
      squad: "Seoul Squad (35)",
      rivals: "K2 Mascots (16)",
      missing: "Missing",
      lockedCard: "Open packs or beat this rival to unlock",
      close: "Close",
      styleHeading: "PlayStyles (+3 when matched)",
      rivalUnlockHint: "Beat this club in Duel Arena to unlock directly, or pull from packs.",
    },
    credits: `Player ratings are fan-made for K League Clash. Leoul, Lenyang and the songs ${songTitle(SONG_2024, "en")} and ${songTitle(SONG_2022, "en")} belong to Seoul E-Land FC. K League 2 rival mascots belong to their clubs and are used with permission.`,
  },
  pt: {
    pageTitle: "K League Clash | Seoul E-Land Digest",
    pageDescription:
      "Duelos táticos de cartas estilo FC com os 35 jogadores do Seoul E-Land 2026 e os 16 mascotes rivais da K League 2. Abra pacotes, ative bônus de estilo e complete o álbum de 51 figurinhas.",
    eyebrow: "Duelo de cartas · Álbum de figurinhas",
    heading: "K League Clash",
    ko: "K리그 클래시",
    intro:
      "Escale cinco cartas do elenco 2026 do Seoul E-Land e encare os 16 mascotes rivais da K League 2 em duelos de cinco rodadas. Combine PlayStyles para ganhar +3, abra pacotes brilhantes e complete o álbum de 51 figurinhas.",
    translateLabel: "English",
    translateAria: "Play K League Clash in English",
    backToGames: "Todos os jogos",
    tabs: {
      duel: "Arena de Duelo",
      packs: "Abrir Pacotes",
      album: "Álbum de Figurinhas",
    },
    stats: {
      pac: { short: "RIT", full: "Ritmo" },
      sho: { short: "FIN", full: "Finalização" },
      pas: { short: "PAS", full: "Passe" },
      dri: { short: "DRI", full: "Drible" },
      def: { short: "DEF", full: "Defesa" },
      phy: { short: "FIS", full: "Físico" },
    },
    gkNote: "Reflexo e defesa do goleiro reforçam DEF/FIS/DRI",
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
      bronze: "Pacote Bronze",
      silver: "Pacote Prata",
      gold: "Pacote Ouro",
      "new-gold": "Pacote Inédito",
    },
    packDesc: {
      bronze: "3 figurinhas do elenco 2026 e mascotes da K League 2",
      silver: "4 figurinhas · 1 jogador Prata+ do Seoul E-Land garantido",
      gold: "5 figurinhas · 1 craque titular + 1 mascote rival garantidos",
      "new-gold": "5 figurinhas · Garante até 2 figurinhas inéditas no álbum",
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
      record: "V-E-D",
      streak: "Sequência",
      album: "Álbum",
      stars: "Estrelas",
      musicOn: "Música Ligada",
      musicOff: "Música Desligada",
      mute: "Silenciar som",
      unmute: "Ativar som",
    },
    setup: {
      pickRival: "1. Escolha o rival da K League 2",
      yourHand: "2. Sua mão de 5 cartas do Seoul E-Land",
      autoBest: "Melhores 5",
      shuffleHand: "5 aleatórias",
      customizeDeck: "Montar mão",
      hideCustomize: "Pronto",
      deckHint: "Toque em 5 jogadores desbloqueados abaixo para montar sua mão.",
      startDuel: "Iniciar Duelo (5 rodadas)",
      beatenTag: "Vencido",
      ladderCount: "Rivais vencidos",
    },
    arena: {
      roundOf: "Rodada {r} de 5",
      yourPick: "Sua vez - escolha um atributo",
      rivalPick: "Vez do rival",
      pickStatHint: "Escolha RIT, FIN, PAS, DRI, DEF ou FIS na sua carta. Atributos destacados dão +3 de PlayStyle.",
      rivalChoosing: "{name} está escolhendo um atributo...",
      roarBtn: "Rugido do Leoul (+4)",
      roarArmed: "Rugido Armado (+4)",
      roarUsed: "Rugido Usado",
      styleBonus: "+3 {style}",
      nextRound: "Próxima Rodada",
      seeResult: "Resultado Final",
      roundWin: "Ponto do Seoul E-Land!",
      roundLoss: "O rival levou a rodada",
      roundDraw: "Tudo igual!",
      vs: "X",
      hiddenCard: "Carta Rival",
      matchWin: "Vitória em Mokdong!",
      matchLoss: "Fim de Jogo - Derrota",
      matchDraw: "Empate em Campo",
      tiebreakNote: "Decidido no saldo total de atributos ({m})",
      rewardPack: "Ganhou {pack}!",
      rewardMascot: "Figurinha rival desbloqueada: {name}!",
      rewardStars: "+{n} Estrelas de Figurinha",
      openPacksNow: "Abrir Pacotes",
      rematch: "Revanche",
      newRival: "Outro Rival",
      quitDuel: "Voltar ao Lobby",
      keysHint: "Teclas: 1-6 escolhe atributo · B Rugido · Espaço/Enter avança",
    },
    packsView: {
      heading: "Pacotes de Figurinhas",
      sub: "Rasgue pacotes para colecionar os 35 jogadores e os 16 mascotes rivais. Repetidas viram Estrelas para forjar pacotes inéditos.",
      dailyTitle: "Pacote Diário de Jogo",
      dailyReady: "Seu Pacote Prata grátis de hoje está pronto.",
      dailyClaimed: "Resgatado hoje. Volte amanhã para outro Pacote Prata!",
      dailyBtn: "Resgatar Pacote Prata Grátis",
      craftTitle: "Forja de Estrelas",
      craftDesc: "Troque 10 Estrelas por um Pacote Inédito garantido para completar o álbum sem travar.",
      craftBtn: "Forjar Pacote (10 ★)",
      openBtn: "Abrir Pacote",
      emptyPack: "Sem pacotes",
      newBadge: "NOVA!",
      dupeBadge: "+{n} ★",
      arcadeTitle: "Bônus dos Outros Jogos",
      arcadeDesc: "Jogue outros jogos do Seoul E-Land Digest neste navegador para liberar pacotes bônus automaticamente aqui.",
      arcadeClaimed: "Pacote liberado",
      arcadeLocked: "Jogue para liberar",
      revealHint: "Figurinhas do último pacote:",
    },
    albumView: {
      heading: "Álbum de Figurinhas 2026",
      progress: "{owned} / {total} figurinhas colecionadas",
      all: "Todas (51)",
      squad: "Elenco Seoul (35)",
      rivals: "Mascotes K2 (16)",
      missing: "Faltando",
      lockedCard: "Abra pacotes ou vença este rival para liberar",
      close: "Fechar",
      styleHeading: "PlayStyles (+3 quando combina)",
      rivalUnlockHint: "Vença este clube na Arena para liberar direto, ou tire nos pacotes.",
    },
    credits: `As notas das cartas são criações de torcedor para o K League Clash. Leoul, Lenyang e as músicas ${songTitle(SONG_2024, "pt")} e ${songTitle(SONG_2022, "pt")} pertencem ao Seoul E-Land FC. Os mascotes rivais da K League 2 pertencem aos seus clubes e são usados com permissão.`,
  },
};
