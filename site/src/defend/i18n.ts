import { CLUB_SONGS, songTitle } from "../lib/clubSongs";
import type { MapId, UnitId } from "./sim";

export type Locale = "en" | "pt";

export interface DefendStrings {
  pageTitle: string;
  pageDescription: string;
  eyebrow: string;
  heading: string;
  ko: string;
  intro: string;
  translateLabel: string;
  translateAria: string;
  backToGames: string;
  maps: Record<MapId, { title: string; subtitle: string; badge: string }>;
  units: Record<UnitId, { role: string; desc: string }>;
  hud: {
    momentum: string;
    lives: string;
    wave: string;
    score: string;
    roar: string;
    roarReady: string;
    sendWave: string;
    speed: string;
    pause: string;
    resume: string;
    restart: string;
    menu: string;
    musicOn: string;
    musicOff: string;
    mute: string;
  };
  inspector: {
    level: string;
    damage: string;
    range: string;
    kills: string;
    upgrade: string;
    maxLevel: string;
    sell: string;
    placeHint: string;
  };
  menu: {
    chooseMap: string;
    play: string;
    bestWave: string;
    bestScore: string;
    howTitle: string;
    howItems: readonly string[];
  };
  end: {
    wonTitle: string;
    lostTitle: string;
    wonSub: string;
    lostSub: string;
    wavesCleared: string;
    mascotsStopped: string;
    finalScore: string;
    playAgain: string;
    changeStage: string;
  };
  bossIncoming: string;
  credits: string;
}

const [SONG_2024, SONG_2022] = CLUB_SONGS;

export const DEFEND_STRINGS: Record<Locale, DefendStrings> = {
  en: {
    pageTitle: "Defend Mokdong | Seoul E-Land Digest",
    pageDescription:
      "Tactical pitch tower defense starring Seoul E-Land's 2026 squad against waves of K League 2 rival mascots and giant bosses. Place players, upgrade their FC powers, and unleash Leoul's Roar.",
    eyebrow: "Tower defense · 2026 squad",
    heading: "Defend Mokdong",
    ko: "목동 수비대",
    intro:
      "Rival K League 2 mascots are charging down the Mokdong touchline. Deploy six 2026 Seoul E-Land players whose real FC ratings drive their range and power, upgrade them to Lv.3, and hold the goal line.",
    translateLabel: "Português",
    translateAria: "Play Defend Mokdong in Portuguese",
    backToGames: "All games",
    maps: {
      mokdong: {
        title: "Mokdong Home Stand",
        subtitle: "10 waves across Mokdong Stadium. Stop Rika, Ddokdi and Aguileon before the final whistle.",
        badge: "10 Waves",
      },
      gauntlet: {
        title: "Away Playoff Gauntlet",
        subtitle: "12 intense waves on a double-hairpin playoff pitch with tougher rival surges.",
        badge: "12 Waves",
      },
      endless: {
        title: "Endless Promotion Push",
        subtitle: "Infinite scaling waves on Mokdong Stadium. How deep can your squad hold the line?",
        badge: "Endless",
      },
    },
    units: {
      baek: { role: "Press Slow", desc: "Slows dribbling mascots by 44% in midfield." },
      osmar: { role: "Tackle AoE", desc: "Shockwave tackle hits & stuns all nearby rivals." },
      gabriel: { role: "Rapid Wing", desc: "High-tempo shots that shred swift runners." },
      carius: { role: "Chain Pass", desc: "Through-balls bounce across up to 4 rivals." },
      euller: { role: "Dead Ball", desc: "Curled left-foot rockets with splash blast." },
      kimhyun: { role: "Boss Killer", desc: "Long-range headers dealing +40% to bosses." },
    },
    hud: {
      momentum: "Momentum",
      lives: "Goal",
      wave: "Wave",
      score: "Score",
      roar: "Leoul Roar",
      roarReady: "UNLEASH ROAR!",
      sendWave: "Next Wave (+18⚡)",
      speed: "Speed",
      pause: "Pause",
      resume: "Resume",
      restart: "Restart",
      menu: "Stages",
      musicOn: "Music On",
      musicOff: "Music Off",
      mute: "Toggle audio",
    },
    inspector: {
      level: "Lv.",
      damage: "DMG",
      range: "RNG",
      kills: "Stops",
      upgrade: "Upgrade",
      maxLevel: "MAX LV.3",
      sell: "Sell",
      placeHint: "Select a squad player below (keys 1-6), then tap any glowing pitch pad to deploy.",
    },
    menu: {
      chooseMap: "Choose your matchday stage",
      play: "Kick Off Defense",
      bestWave: "Best wave",
      bestScore: "Best score",
      howTitle: "Matchday tactics",
      howItems: [
        "Pick one of six 2026 Seoul E-Land players and place them on glowing tactical pads.",
        "Pair Baek Ji-woong's slow aura with Osmar's AoE tackle or Euller's splash rockets at corners.",
        "Tap any placed player to upgrade to Lv.3, and trigger Leoul's Roar (R) when bosses surge.",
      ],
    },
    end: {
      wonTitle: "Mokdong Fortress Held!",
      lostTitle: "Goal Line Breached",
      wonSub: "Min Sung-jun keeps the clean-sheet spirit alive and the north stand erupts.",
      lostSub: "The rival mascots slipped past the box. Re-set your press and go again.",
      wavesCleared: "Waves cleared",
      mascotsStopped: "Mascots stopped",
      finalScore: "Final score",
      playAgain: "Play Again",
      changeStage: "Change Stage",
    },
    bossIncoming: "BOSS WAVE: {name}!",
    credits: `Leoul, Lenyang and the songs ${songTitle(SONG_2024, "en")} and ${songTitle(SONG_2022, "en")} belong to Seoul E-Land FC. K League 2 rival mascots belong to their clubs and are used with permission.`,
  },
  pt: {
    pageTitle: "Defend Mokdong | Seoul E-Land Digest",
    pageDescription:
      "Defesa de torre no gramado com o elenco 2026 do Seoul E-Land contra ondas de mascotes rivais da K League 2 e chefões gigantes. Escale jogadores, evolua poderes e solte o Rugido do Leoul.",
    eyebrow: "Defesa tática · Elenco 2026",
    heading: "Defend Mokdong",
    ko: "목동 수비대",
    intro:
      "Os mascotes rivais da K League 2 estão avançando pelo gramado de Mokdong. Posicione seis jogadores do elenco 2026 do Seoul E-Land, evolua até o nível 3 e proteja o gol.",
    translateLabel: "English",
    translateAria: "Play Defend Mokdong in English",
    backToGames: "Todos os jogos",
    maps: {
      mokdong: {
        title: "Estádio de Mokdong",
        subtitle: "10 ondas em casa. Pare Rika, Ddokdi e Aguileon antes do apito final.",
        badge: "10 Ondas",
      },
      gauntlet: {
        title: "Playoff Fora de Casa",
        subtitle: "12 ondas intensas em um gramado em zigue-zague com rivais mais fortes.",
        badge: "12 Ondas",
      },
      endless: {
        title: "Corrida Infinita",
        subtitle: "Ondas sem fim em Mokdong. Até onde sua defesa consegue segurar o acesso?",
        badge: "Infinito",
      },
    },
    units: {
      baek: { role: "Pressão", desc: "Desacelera mascotes rivais em 44% no meio." },
      osmar: { role: "Carrinho AoE", desc: "Onda de impacto que acerta e atordoa ao redor." },
      gabriel: { role: "Ponta Veloz", desc: "Chutes rápidos que derrubam pontas velozes." },
      carius: { role: "Passe em Cadeia", desc: "Enfiadas que ricocheteiam em até 4 rivais." },
      euller: { role: "Bola Parada", desc: "Chutes colocados de canhota com dano em área." },
      kimhyun: { role: "Caça-Chefes", desc: "Cabeceios de longa distância (+40% em chefes)." },
    },
    hud: {
      momentum: "Ímpeto",
      lives: "Gol",
      wave: "Onda",
      score: "Pontos",
      roar: "Rugido",
      roarReady: "SOLTAR RUGIDO!",
      sendWave: "Próxima Onda (+18⚡)",
      speed: "Veloc.",
      pause: "Pausar",
      resume: "Voltar",
      restart: "Reiniciar",
      menu: "Fases",
      musicOn: "Música Ligada",
      musicOff: "Música Desligada",
      mute: "Alternar som",
    },
    inspector: {
      level: "Nv.",
      damage: "DANO",
      range: "ALC",
      kills: "Cortes",
      upgrade: "Evoluir",
      maxLevel: "MÁX NV.3",
      sell: "Vender",
      placeHint: "Escolha um jogador abaixo (teclas 1-6) e toque em um ponto luminoso do campo.",
    },
    menu: {
      chooseMap: "Escolha o estádio da rodada",
      play: "Começar Defesa",
      bestWave: "Melhor onda",
      bestScore: "Recorde",
      howTitle: "Tática de jogo",
      howItems: [
        "Escolha entre seis jogadores de 2026 do Seoul E-Land e posicione nos pontos táticos.",
        "Combine a pressão do Baek Ji-woong com os carrinhos do Osmar ou a canhota do Euller nas curvas.",
        "Toque em um jogador para evoluir ao Nv.3 e solte o Rugido do Leoul (R) contra chefões.",
      ],
    },
    end: {
      wonTitle: "Fortaleza de Mokdong Intacta!",
      lostTitle: "Defesa Vazada",
      wonSub: "Min Sung-jun fecha o gol e a arquibancada norte explode em festa.",
      lostSub: "Os mascotes rivais furaram o bloqueio. Ajuste a marcação e tente de novo.",
      wavesCleared: "Ondas vencidas",
      mascotsStopped: "Mascotes parados",
      finalScore: "Pontuação final",
      playAgain: "Jogar de Novo",
      changeStage: "Mudar Fase",
    },
    bossIncoming: "CHEFÃO EM CAMPO: {name}!",
    credits: `Leoul, Lenyang e as músicas ${songTitle(SONG_2024, "pt")} e ${songTitle(SONG_2022, "pt")} pertencem ao Seoul E-Land FC. Os mascotes rivais da K League 2 pertencem aos seus clubes e são usados com permissão.`,
  },
};
