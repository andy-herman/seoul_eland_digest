import { CLUB_SONGS, songTitle } from "../lib/clubSongs";
import type { QuizCategory, QuizLocale } from "./bank";

export interface QuizStrings {
  pageTitle: string;
  pageDescription: string;
  eyebrow: string;
  heading: string;
  ko: string;
  intro: string;
  translateLabel: string;
  translateAria: string;
  backToGames: string;
  categories: Record<QuizCategory | "all", string>;
  modes: {
    dailyTitle: string;
    dailyDesc: string;
    dailyDone: string;
    dailyPlay: string;
    blitzTitle: string;
    blitzDesc: string;
    blitzPlay: string;
    suddenTitle: string;
    suddenDesc: string;
    suddenPlay: string;
  };
  hud: {
    dailyStreak: string;
    bestBlitz: string;
    bestSudden: string;
    accuracy: string;
    musicOn: string;
    musicOff: string;
    mute: string;
    questionOf: string;
    streakLabel: string;
    scoreLabel: string;
    timerSec: string;
  };
  play: {
    fiftyBtn: string;
    hintBtn: string;
    lenyangSays: string;
    correctVerdict: string;
    wrongVerdict: string;
    timeoutVerdict: string;
    nextBtn: string;
    finishBtn: string;
    quitBtn: string;
    keysHint: string;
  };
  result: {
    perfect: string;
    great: string;
    solid: string;
    warmup: string;
    score: string;
    correct: string;
    bestStreak: string;
    copyShare: string;
    copied: string;
    playAgain: string;
    backMenu: string;
  };
  credits: string;
}

const [SONG_2024, SONG_2022] = CLUB_SONGS;

export const QUIZ_STRINGS: Record<QuizLocale, QuizStrings> = {
  en: {
    pageTitle: "E-Land Quiz Night | Seoul E-Land Digest",
    pageDescription:
      "Daily 10-question Seoul E-Land FC trivia built from the real 2026 K League 2 season, 35-man squad, 16 rival mascots, and Mokdong club lore. Includes silhouettes, lifelines and shareable grids.",
    eyebrow: "Daily trivia · 2026 season",
    heading: "E-Land Quiz Night",
    ko: "이랜드 퀴즈 나이트",
    intro:
      "Test your Mokdong matchday knowledge across 100+ verified questions from the 2026 K League 2 season, squad numbers, visual player silhouettes, and rival mascots. Play the Daily 10 and share your score grid.",
    translateLabel: "Português",
    translateAria: "Play E-Land Quiz Night in Portuguese",
    backToGames: "All games",
    categories: {
      all: "All Topics",
      season: "2026 Season",
      squad: "Squad & Numbers",
      rivals: "K2 Mascots",
      club: "Mokdong & Lore",
    },
    modes: {
      dailyTitle: "Daily 10 Challenge",
      dailyDesc: "Same 10 balanced questions for every fan today. Build your daily streak and copy your score grid.",
      dailyDone: "Today's score: {c}/10 ({s} pts) · Replay",
      dailyPlay: "Play Today's 10",
      blitzTitle: "Topic Blitz",
      blitzDesc: "Pick any category for a fast 10-question matchday sprint with speed and streak multipliers.",
      blitzPlay: "Start Blitz",
      suddenTitle: "Sudden Death",
      suddenDesc: "One wrong answer blows the final whistle. Two 50/50s and two Lenyang hints to survive.",
      suddenPlay: "Enter Sudden Death",
    },
    hud: {
      dailyStreak: "Daily streak",
      bestBlitz: "Best Blitz",
      bestSudden: "Sudden Best",
      accuracy: "Accuracy",
      musicOn: "Music On",
      musicOff: "Music Off",
      mute: "Toggle audio",
      questionOf: "Question {i} / {n}",
      streakLabel: "Streak",
      scoreLabel: "Score",
      timerSec: "{s}s",
    },
    play: {
      fiftyBtn: "50/50",
      hintBtn: "Lenyang Hint",
      lenyangSays: "Lenyang whispers:",
      correctVerdict: "Top corner! +{pts} pts",
      wrongVerdict: "Off the post!",
      timeoutVerdict: "Time's up!",
      nextBtn: "Next Question",
      finishBtn: "Full-Time Scorecard",
      quitBtn: "Menu",
      keysHint: "Keys: 1-4 answer · F 50/50 · H Hint · Space/Enter next",
    },
    result: {
      perfect: "Mokdong Encyclopedia!",
      great: "North Stand Veteran!",
      solid: "Solid Matchday Shift!",
      warmup: "Time for Another Digest Read!",
      score: "Total Points",
      correct: "Correct",
      bestStreak: "Best Streak",
      copyShare: "Copy Share Grid",
      copied: "Copied to clipboard!",
      playAgain: "Play Again",
      backMenu: "All Modes",
    },
    credits: `Questions are built from 2026 Seoul E-Land Digest match logs, squad profiles and official club facts. Leoul, Lenyang and the songs ${songTitle(SONG_2024, "en")} and ${songTitle(SONG_2022, "en")} belong to Seoul E-Land FC. K League 2 rival mascots belong to their clubs and are used with permission.`,
  },
  pt: {
    pageTitle: "Noite de Quiz E-Land | Seoul E-Land Digest",
    pageDescription:
      "Quiz diário de 10 perguntas sobre o Seoul E-Land FC com fatos reais da K League 2 de 2026, elenco, mascotes rivais e história de Mokdong. Inclui silhuetas, ajudas e resultado compartilhável.",
    eyebrow: "Quiz diário · Temporada 2026",
    heading: "E-Land Quiz Night",
    ko: "이랜드 퀴즈 나이트",
    intro:
      "Teste sua memória de arquibancada em mais de 100 perguntas reais sobre a temporada 2026 da K League 2, camisas do elenco, silhuetas de jogadores e mascotes rivais. Jogue o Desafio Diário de 10 perguntas.",
    translateLabel: "English",
    translateAria: "Play E-Land Quiz Night in English",
    backToGames: "Todos os jogos",
    categories: {
      all: "Todos os Temas",
      season: "Temporada 2026",
      squad: "Elenco e Camisas",
      rivals: "Mascotes da K2",
      club: "Mokdong e Clube",
    },
    modes: {
      dailyTitle: "Desafio Diário (10)",
      dailyDesc: "As mesmas 10 perguntas equilibradas para todos os torcedores hoje. Compartilhe sua grade de acertos.",
      dailyDone: "Placar de hoje: {c}/10 ({s} pts) · Jogar de novo",
      dailyPlay: "Jogar as 10 de Hoje",
      blitzTitle: "Rodada Relâmpago",
      blitzDesc: "Escolha o tema para uma corrida de 10 perguntas com bônus de velocidade e sequência.",
      blitzPlay: "Iniciar Relâmpago",
      suddenTitle: "Morte Súbita",
      suddenDesc: "Um erro encerra o jogo na hora. Você tem duas ajudas 50/50 e duas dicas da Lenyang.",
      suddenPlay: "Entrar na Morte Súbita",
    },
    hud: {
      dailyStreak: "Sequência diária",
      bestBlitz: "Recorde Relâmpago",
      bestSudden: "Recorde Súbita",
      accuracy: "Acerto",
      musicOn: "Música Ligada",
      musicOff: "Música Desligada",
      mute: "Alternar som",
      questionOf: "Pergunta {i} / {n}",
      streakLabel: "Sequência",
      scoreLabel: "Pontos",
      timerSec: "{s}s",
    },
    play: {
      fiftyBtn: "50/50",
      hintBtn: "Dica da Lenyang",
      lenyangSays: "Lenyang cochicha:",
      correctVerdict: "Na gaveta! +{pts} pts",
      wrongVerdict: "Bateu na trave!",
      timeoutVerdict: "Tempo esgotado!",
      nextBtn: "Próxima Pergunta",
      finishBtn: "Ver Placar Final",
      quitBtn: "Menu",
      keysHint: "Teclas: 1-4 responde · F 50/50 · H Dica · Espaço/Enter avança",
    },
    result: {
      perfect: "Enciclopédia de Mokdong!",
      great: "Veterano da Arquibancada Norte!",
      solid: "Ótima Partida!",
      warmup: "Hora de Reler o Digest!",
      score: "Pontuação",
      correct: "Acertos",
      bestStreak: "Maior Sequência",
      copyShare: "Copiar Grade",
      copied: "Copiado!",
      playAgain: "Jogar de Novo",
      backMenu: "Todos os Modos",
    },
    credits: `As perguntas vêm dos registros reais de 2026 do Seoul E-Land Digest, elenco e história do clube. Leoul, Lenyang e as músicas ${songTitle(SONG_2024, "pt")} e ${songTitle(SONG_2022, "pt")} pertencem ao Seoul E-Land FC. Os mascotes rivais da K League 2 pertencem aos seus clubes e são usados com permissão.`,
  },
};
