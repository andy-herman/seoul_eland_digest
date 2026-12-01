// E-Land Quiz Night: pure session engine (Daily 10, Topic Blitz, Sudden Death), lifelines,
// scoring, streak persistence, and Wordle-style share grid generator. Zero DOM imports.

import { rng, seedFromString } from "../h2h/data";
import { QUIZ_BANK, type QuizCategory, type QuizLocale, type QuizQuestion } from "./bank";

export type QuizMode = "daily" | "blitz" | "sudden";

export interface AnswerLog {
  questionId: string;
  category: QuizCategory;
  chosenIndex: number; // -1 if timed out
  correct: boolean;
  pointsEarned: number;
  usedHint: boolean;
  usedFifty: boolean;
}

export interface QuizSession {
  mode: QuizMode;
  topic: QuizCategory | "all";
  dateKey: string;
  questions: QuizQuestion[];
  index: number;
  score: number;
  streak: number;
  bestStreak: number;
  fiftyLeft: number;
  hintLeft: number;
  eliminated: number[]; // indices removed by 50/50 for current question
  hintRevealed: boolean;
  answered: AnswerLog | null;
  log: AnswerLog[];
  finished: boolean;
}

export interface QuizSave {
  dailyDone: Record<string, { score: number; correct: number; total: number; grid: string }>;
  dailyStreak: number;
  lastDailyDate: string | null;
  bestBlitz: number;
  bestSudden: number;
  totalAnswered: number;
  totalCorrect: number;
}

export function createDefaultQuizSave(): QuizSave {
  return {
    dailyDone: {},
    dailyStreak: 0,
    lastDailyDate: null,
    bestBlitz: 0,
    bestSudden: 0,
    totalAnswered: 0,
    totalCorrect: 0,
  };
}

export function sanitizeQuizSave(raw: Partial<QuizSave> | null | undefined): QuizSave {
  const def = createDefaultQuizSave();
  if (!raw || typeof raw !== "object") return def;
  return {
    dailyDone: raw.dailyDone && typeof raw.dailyDone === "object" ? { ...raw.dailyDone } : {},
    dailyStreak: Math.max(0, Number(raw.dailyStreak) || 0),
    lastDailyDate: typeof raw.lastDailyDate === "string" ? raw.lastDailyDate : null,
    bestBlitz: Math.max(0, Number(raw.bestBlitz) || 0),
    bestSudden: Math.max(0, Number(raw.bestSudden) || 0),
    totalAnswered: Math.max(0, Number(raw.totalAnswered) || 0),
    totalCorrect: Math.max(0, Number(raw.totalCorrect) || 0),
  };
}

function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  const r = rng(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Build a balanced 10-question Daily Quiz deterministically for a given YYYY-MM-DD date. */
export function selectDailyQuestions(dateYmd: string): QuizQuestion[] {
  const seed = seedFromString(`eland-daily-quiz:${dateYmd}`);
  const byCat: Record<QuizCategory, QuizQuestion[]> = {
    season: shuffleWithSeed(QUIZ_BANK.filter((q) => q.category === "season"), seed ^ 101),
    squad: shuffleWithSeed(QUIZ_BANK.filter((q) => q.category === "squad"), seed ^ 202),
    rivals: shuffleWithSeed(QUIZ_BANK.filter((q) => q.category === "rivals"), seed ^ 303),
    club: shuffleWithSeed(QUIZ_BANK.filter((q) => q.category === "club"), seed ^ 404),
  };
  // 3 season + 3 squad + 2 rivals + 2 club = 10 balanced questions
  const picked: QuizQuestion[] = [
    ...byCat.season.slice(0, 3),
    ...byCat.squad.slice(0, 3),
    ...byCat.rivals.slice(0, 2),
    ...byCat.club.slice(0, 2),
  ];
  return shuffleWithSeed(picked, seed ^ 505);
}

export function startQuizSession(
  mode: QuizMode,
  opts: { topic?: QuizCategory | "all"; dateKey: string; seed?: number },
): QuizSession {
  const topic = opts.topic ?? "all";
  let questions: QuizQuestion[];
  if (mode === "daily") {
    questions = selectDailyQuestions(opts.dateKey);
  } else {
    const pool = topic === "all" ? QUIZ_BANK : QUIZ_BANK.filter((q) => q.category === topic);
    const shuffled = shuffleWithSeed(pool, opts.seed ?? Date.now());
    questions = mode === "blitz" ? shuffled.slice(0, Math.min(10, shuffled.length)) : shuffled;
  }

  return {
    mode,
    topic,
    dateKey: opts.dateKey,
    questions,
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    fiftyLeft: mode === "sudden" ? 2 : 1,
    hintLeft: mode === "sudden" ? 2 : 1,
    eliminated: [],
    hintRevealed: false,
    answered: null,
    log: [],
    finished: false,
  };
}

export function currentQuestion(session: QuizSession): QuizQuestion | null {
  if (session.finished || session.index >= session.questions.length) return null;
  return session.questions[session.index];
}

/** Use 50/50 lifeline: eliminates exactly 2 wrong options on the active question. */
export function useFiftyFifty(session: QuizSession): number[] {
  const q = currentQuestion(session);
  if (!q || session.answered || session.fiftyLeft <= 0 || session.eliminated.length > 0) return [];
  session.fiftyLeft--;
  const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
  const picked = shuffleWithSeed(wrongIndices, seedFromString(`${q.id}:${session.index}:5050`)).slice(0, 2);
  session.eliminated = picked;
  return picked;
}

/** Use Lenyang's Hint lifeline on the active question. */
export function useLenyangHint(session: QuizSession): boolean {
  const q = currentQuestion(session);
  if (!q || session.answered || session.hintLeft <= 0 || session.hintRevealed) return false;
  session.hintLeft--;
  session.hintRevealed = true;
  return true;
}

/** Submit an answer (0..3, or -1 for timeout). `secondsLeft` (0..20) grants speed bonus in Blitz/Daily. */
export function submitAnswer(session: QuizSession, chosenIndex: number, secondsLeft = 10): AnswerLog {
  const q = currentQuestion(session);
  if (!q || session.answered) {
    throw new Error("No active unanswered question");
  }
  const correct = chosenIndex === q.answerIndex;
  let pointsEarned = 0;
  if (correct) {
    session.streak++;
    if (session.streak > session.bestStreak) session.bestStreak = session.streak;
    const base = 100;
    const speedBonus = Math.max(0, Math.min(50, Math.round(secondsLeft * 2.5)));
    const streakBonus = Math.min(60, (session.streak - 1) * 15);
    pointsEarned = base + speedBonus + streakBonus;
    session.score += pointsEarned;
  } else {
    session.streak = 0;
  }

  const entry: AnswerLog = {
    questionId: q.id,
    category: q.category,
    chosenIndex,
    correct,
    pointsEarned,
    usedHint: session.hintRevealed,
    usedFifty: session.eliminated.length > 0,
  };
  session.answered = entry;
  session.log.push(entry);

  // In Sudden Death, one wrong answer ends the run after viewing the fact card
  return entry;
}

export function nextQuestion(session: QuizSession): boolean {
  if (!session.answered) return false;
  const wasWrongInSudden = session.mode === "sudden" && !session.answered.correct;
  session.answered = null;
  session.eliminated = [];
  session.hintRevealed = false;
  if (wasWrongInSudden || session.index + 1 >= session.questions.length) {
    session.finished = true;
    return false;
  }
  session.index++;
  return true;
}

export function buildEmojiGrid(log: readonly AnswerLog[]): string {
  return log.map((a) => (a.correct ? "🟩" : "🟥")).join("");
}

export function buildShareText(session: QuizSession, locale: QuizLocale): string {
  const correctCount = session.log.filter((a) => a.correct).length;
  const grid = buildEmojiGrid(session.log);
  if (locale === "pt") {
    const modeLine =
      session.mode === "daily"
        ? `Quiz Diário · ${session.dateKey}`
        : session.mode === "sudden"
          ? `Morte Súbita (${correctCount} acertos)`
          : `Rodada Relâmpago`;
    return `🦁 Seoul E-Land Quiz Night\n${modeLine}\nPlacar: ${correctCount}/${session.log.length} (${session.score} pts)\n${grid}\nseoulelanddigest.com/pt/play/quiz-night`;
  }
  const modeLine =
    session.mode === "daily"
      ? `Daily 10 · ${session.dateKey}`
      : session.mode === "sudden"
        ? `Sudden Death (${correctCount} streak)`
        : `Topic Blitz`;
  return `🦁 Seoul E-Land Quiz Night\n${modeLine}\nScore: ${correctCount}/${session.log.length} (${session.score} pts)\n${grid}\nseoulelanddigest.com/play/quiz-night`;
}

function isNextDay(prevYmd: string, nextYmd: string): boolean {
  const p = new Date(`${prevYmd}T12:00:00Z`).getTime();
  const n = new Date(`${nextYmd}T12:00:00Z`).getTime();
  return Math.round((n - p) / 86_400_000) === 1;
}

export function recordSessionToSave(save: QuizSave, session: QuizSession): void {
  const correctCount = session.log.filter((a) => a.correct).length;
  save.totalAnswered += session.log.length;
  save.totalCorrect += correctCount;

  if (session.mode === "daily") {
    const grid = buildEmojiGrid(session.log);
    const prev = save.dailyDone[session.dateKey];
    if (!prev || session.score > prev.score) {
      save.dailyDone[session.dateKey] = {
        score: session.score,
        correct: correctCount,
        total: session.log.length,
        grid,
      };
    }
    if (save.lastDailyDate !== session.dateKey) {
      if (save.lastDailyDate && isNextDay(save.lastDailyDate, session.dateKey)) {
        save.dailyStreak++;
      } else {
        save.dailyStreak = 1;
      }
      save.lastDailyDate = session.dateKey;
    }
  } else if (session.mode === "blitz") {
    if (session.score > save.bestBlitz) save.bestBlitz = session.score;
  } else if (session.mode === "sudden") {
    if (correctCount > save.bestSudden) save.bestSudden = correctCount;
  }
}

export function localQuizDateYmd(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
