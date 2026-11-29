// E-Land Quiz Night headless verification suite.
// Run:
//   npx esbuild src/quiz/headless.ts --bundle --platform=node --format=esm --outfile=/tmp/quiz-headless.mjs && node /tmp/quiz-headless.mjs

import { QUIZ_BANK, type QuizCategory } from "./bank";
import {
  buildShareText,
  createDefaultQuizSave,
  currentQuestion,
  nextQuestion,
  recordSessionToSave,
  sanitizeQuizSave,
  selectDailyQuestions,
  startQuizSession,
  submitAnswer,
  useFiftyFifty,
  useLenyangHint,
} from "./engine";
import { QUIZ_STRINGS } from "./i18n";

const violations: string[] = [];
const fail = (m: string) => violations.push(m);

// 1. Validate entire question bank
if (QUIZ_BANK.length < 75) fail(`Expected >=75 verified questions, got ${QUIZ_BANK.length}`);
const seenIds = new Set<string>();
const catCounts: Record<QuizCategory, number> = { season: 0, squad: 0, rivals: 0, club: 0 };

for (const q of QUIZ_BANK) {
  if (seenIds.has(q.id)) fail(`Duplicate question id: ${q.id}`);
  seenIds.add(q.id);
  catCounts[q.category]++;
  if (q.answerIndex < 0 || q.answerIndex > 3) fail(`${q.id}: invalid answerIndex ${q.answerIndex}`);

  for (const loc of ["en", "pt"] as const) {
    if (!q.prompt[loc]?.trim()) fail(`${q.id}: empty ${loc} prompt`);
    if (!q.hint[loc]?.trim()) fail(`${q.id}: empty ${loc} hint`);
    if (!q.fact[loc]?.trim()) fail(`${q.id}: empty ${loc} fact`);
    if (q.prompt[loc].includes("—") || q.fact[loc].includes("—")) fail(`${q.id}: em-dash in ${loc}`);
    const ch = q.choices[loc];
    if (ch.length !== 4) fail(`${q.id}: ${loc} choices length !== 4`);
    if (new Set(ch).size !== 4) fail(`${q.id}: duplicate choices in ${loc}: ${JSON.stringify(ch)}`);
  }
}

for (const c of ["season", "squad", "rivals", "club"] as const) {
  if (catCounts[c] < 10) fail(`Category ${c} has only ${catCounts[c]} questions (expected >=10)`);
}

// 2. Daily determinism & cross-day variety
const day1A = selectDailyQuestions("2026-11-29").map((q) => q.id);
const day1B = selectDailyQuestions("2026-11-29").map((q) => q.id);
const day2 = selectDailyQuestions("2026-11-30").map((q) => q.id);
if (day1A.length !== 10) fail(`Daily quiz length ${day1A.length} !== 10`);
if (day1A.join(",") !== day1B.join(",")) fail("Daily quiz is not deterministic for the same date");
if (day1A.join(",") === day2.join(",")) fail("Different dates produced identical daily quiz");

// 3. Full Daily run with lifelines + share text + streak persistence
{
  const save = createDefaultQuizSave();
  const s = startQuizSession("daily", { dateKey: "2026-11-29" });
  const elim = useFiftyFifty(s);
  const q0 = currentQuestion(s)!;
  if (elim.length !== 2 || elim.includes(q0.answerIndex)) fail(`50/50 eliminated invalid options: ${JSON.stringify(elim)}`);
  if (!useLenyangHint(s)) fail("Lenyang hint should succeed");
  if (useLenyangHint(s)) fail("Lenyang hint should not succeed twice on same question");

  let step = 0;
  while (!s.finished) {
    const q = currentQuestion(s)!;
    const pick = step === 3 ? (q.answerIndex + 1) % 4 : q.answerIndex;
    submitAnswer(s, pick, 14);
    nextQuestion(s);
    step++;
  }
  if (s.log.length !== 10) fail(`Daily log length ${s.log.length} !== 10`);
  if (s.log.filter((l) => l.correct).length !== 9) fail("Expected 9/10 correct");
  recordSessionToSave(save, s);
  if (save.dailyStreak !== 1) fail(`Expected dailyStreak 1, got ${save.dailyStreak}`);

  // Next consecutive day increments streak to 2
  const s2 = startQuizSession("daily", { dateKey: "2026-11-30" });
  while (!s2.finished) {
    submitAnswer(s2, currentQuestion(s2)!.answerIndex, 10);
    nextQuestion(s2);
  }
  recordSessionToSave(save, s2);
  if (save.dailyStreak !== 2) fail(`Expected consecutive dailyStreak 2, got ${save.dailyStreak}`);

  const shareEn = buildShareText(s, "en");
  const sharePt = buildShareText(s, "pt");
  if (!shareEn.includes("9/10") || !shareEn.includes("🟩")) fail("EN share grid malformed");
  if (!sharePt.includes("9/10") || !sharePt.includes("🟥")) fail("PT share grid malformed");

  const round = sanitizeQuizSave(JSON.parse(JSON.stringify(save)));
  if (round.dailyStreak !== 2) fail("sanitizeQuizSave lost dailyStreak");
}

// 4. Sudden Death ends immediately on first wrong answer
{
  const s = startQuizSession("sudden", { dateKey: "2026-11-29", seed: 99 });
  for (let i = 0; i < 4; i++) {
    submitAnswer(s, currentQuestion(s)!.answerIndex, 12);
    nextQuestion(s);
  }
  const wrongIdx = (currentQuestion(s)!.answerIndex + 1) % 4;
  submitAnswer(s, wrongIdx, 5);
  nextQuestion(s);
  if (!s.finished) fail("Sudden Death did not finish after wrong answer");
  if (s.log.length !== 5) fail(`Sudden Death log expected 5, got ${s.log.length}`);
}

for (const loc of ["en", "pt"] as const) {
  if (QUIZ_STRINGS[loc].intro.includes("—") || QUIZ_STRINGS[loc].credits.includes("—")) {
    fail(`Em-dash found in ${loc} Quiz copy`);
  }
}

console.log(JSON.stringify({ ok: violations.length === 0, violations, totalQuestions: QUIZ_BANK.length, catCounts }, null, 2));
if (violations.length) process.exit(1);
