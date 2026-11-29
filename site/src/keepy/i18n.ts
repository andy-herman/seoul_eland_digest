import { CLUB_SONGS, songTitle } from "../lib/clubSongs";
import type { MedalRank } from "./sim";

export type Locale = "en" | "pt";

export interface KeepyStrings {
  pageTitle: string;
  pageDescription: string;
  eyebrow: string;
  heading: string;
  ko: string;
  intro: string;
  translateLabel: string;
  translateAria: string;
  backToGames: string;
  heroes: {
    leoul: string;
    lenyang: string;
  };
  modes: {
    endless: string;
    daily: string;
  };
  hud: {
    juggles: string;
    score: string;
    best: string;
    combo: string;
    wind: string;
    calm: string;
    fever: string;
    musicOn: string;
    musicOff: string;
    mute: string;
  };
  medals: Record<MedalRank, string>;
  readyHint: string;
  keysHint: string;
  over: {
    title: string;
    juggles: string;
    score: string;
    bestCombo: string;
    medal: string;
    copyShare: string;
    copied: string;
    again: string;
  };
  credits: string;
}

const [SONG_2024, SONG_2022] = CLUB_SONGS;

export const KEEPY_STRINGS: Record<Locale, KeepyStrings> = {
  en: {
    pageTitle: "Leoul Keepy-Uppy | Seoul E-Land Digest",
    pageDescription:
      "One-thumb soccer juggling at Mokdong Stadium with Leoul and Lenyang. Tap under the ball for Perfect combos, ride Mokdong wind gusts, dodge flying K League 2 mascots, and trigger Fever x5.",
    eyebrow: "Physics arcade · One-thumb",
    heading: "Leoul Keepy-Uppy",
    ko: "레울 리프팅",
    intro:
      "Tap or click under the ball to keep it off the Mokdong grass. Nail center sweet-spot touches to charge Fever x5, grab floating stars, ride the wind gusts, and watch out for swooping K League 2 mascots.",
    translateLabel: "Português",
    translateAria: "Play Leoul Keepy-Uppy in Portuguese",
    backToGames: "All games",
    heroes: {
      leoul: "Leoul",
      lenyang: "Lenyang",
    },
    modes: {
      endless: "Endless",
      daily: "Daily Wind",
    },
    hud: {
      juggles: "Touches",
      score: "Score",
      best: "Best",
      combo: "Combo",
      wind: "Wind",
      calm: "Calm",
      fever: "Fever",
      musicOn: "Music On",
      musicOff: "Music Off",
      mute: "Toggle audio",
    },
    medals: {
      none: "Warmup",
      bronze: "Bronze Boot (15+)",
      silver: "Silver Touch (30+)",
      gold: "Gold Juggler (50+)",
      legend: "Mokdong Legend (80+)",
    },
    readyHint: "Tap the ball (or press Space) to start juggling!",
    keysHint: "Tap/click ball · Space/↑ kick · ←/→ angled touch · M mute",
    over: {
      title: "Ball Dropped!",
      juggles: "Touches",
      score: "Score",
      bestCombo: "Best Combo",
      medal: "Rank",
      copyShare: "Share Score",
      copied: "Copied!",
      again: "Juggle Again",
    },
    credits: `Leoul, Lenyang and the songs ${songTitle(SONG_2024, "en")} and ${songTitle(SONG_2022, "en")} belong to Seoul E-Land FC. K League 2 rival mascots belong to their clubs and are used with permission.`,
  },
  pt: {
    pageTitle: "Embaixadinha do Leoul | Seoul E-Land Digest",
    pageDescription:
      "Jogo de embaixadinha com um dedo no Estádio de Mokdong com o Leoul e a Lenyang. Acerte o centro da bola para combos Perfeitos, encare rajadas de vento e mascotes voadores da K League 2.",
    eyebrow: "Arcade de física · Um toque",
    heading: "Embaixadinha do Leoul",
    ko: "레울 리프팅",
    intro:
      "Toque ou clique embaixo da bola para não deixá-la cair no gramado de Mokdong. Acerte o ponto certo para ativar a Febre x5, pegue estrelas no ar e cuidado com os mascotes rivais voando.",
    translateLabel: "English",
    translateAria: "Play Leoul Keepy-Uppy in English",
    backToGames: "Todos os jogos",
    heroes: {
      leoul: "Leoul",
      lenyang: "Lenyang",
    },
    modes: {
      endless: "Infinito",
      daily: "Vento Diário",
    },
    hud: {
      juggles: "Toques",
      score: "Pontos",
      best: "Recorde",
      combo: "Combo",
      wind: "Vento",
      calm: "Calmo",
      fever: "Febre",
      musicOn: "Música Ligada",
      musicOff: "Música Desligada",
      mute: "Alternar som",
    },
    medals: {
      none: "Aquecimento",
      bronze: "Chuteira Bronze (15+)",
      silver: "Toque de Prata (30+)",
      gold: "Craque de Ouro (50+)",
      legend: "Lenda de Mokdong (80+)",
    },
    readyHint: "Toque na bola (ou aperte Espaço) para começar!",
    keysHint: "Toque/clique na bola · Espaço/↑ chuta · ←/→ toque angulado · M som",
    over: {
      title: "A Bola Caiu!",
      juggles: "Toques",
      score: "Pontos",
      bestCombo: "Maior Combo",
      medal: "Nível",
      copyShare: "Compartilhar",
      copied: "Copiado!",
      again: "Jogar de Novo",
    },
    credits: `Leoul, Lenyang e as músicas ${songTitle(SONG_2024, "pt")} e ${songTitle(SONG_2022, "pt")} pertencem ao Seoul E-Land FC. Os mascotes rivais da K League 2 pertencem aos seus clubes e são usados com permissão.`,
  },
};
