import { QuizAudio } from "./audio";
import { QUIZ_BANK, type QuizCategory, type QuizLocale } from "./bank";
import {
  buildEmojiGrid,
  buildShareText,
  currentQuestion,
  localQuizDateYmd,
  nextQuestion,
  recordSessionToSave,
  sanitizeQuizSave,
  startQuizSession,
  submitAnswer,
  useFiftyFifty,
  useLenyangHint,
  type QuizMode,
  type QuizSave,
  type QuizSession,
} from "./engine";
import { QUIZ_STRINGS } from "./i18n";

const SAVE_KEY = "quiz-night-v1";
const QUESTION_TIME_SEC = 20;

function loadSave(): QuizSave {
  try {
    return sanitizeQuizSave(JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null"));
  } catch {
    return sanitizeQuizSave(null);
  }
}

function persistSave(save: QuizSave): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Private browsing or blocked storage.
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] ?? ch));
}

function fmt(tpl: string, vars: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function mountQuiz(root: HTMLElement): void {
  const locale: QuizLocale = root.dataset.locale === "pt" ? "pt" : "en";
  const t = QUIZ_STRINGS[locale];
  const playBase = root.dataset.playBase ?? "/play/";
  const audio = new QuizAudio(root.dataset.song ?? "");

  const save = loadSave();
  let blitzTopic: QuizCategory | "all" = "all";
  let session: QuizSession | null = null;
  let screen: "menu" | "play" | "result" = "menu";
  let timeLeft = QUESTION_TIME_SEC;
  let timerId: number | null = null;
  let audioStarted = false;
  let shareCopied = false;

  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const hudStreak = q<HTMLElement>("[data-qz-daily-streak]");
  const hudBlitz = q<HTMLElement>("[data-qz-best-blitz]");
  const hudSudden = q<HTMLElement>("[data-qz-best-sudden]");
  const hudAcc = q<HTMLElement>("[data-qz-accuracy]");
  const musicBtn = q<HTMLButtonElement>("[data-qz-music]");
  const muteBtn = q<HTMLButtonElement>("[data-qz-mute]");
  const stageEl = q<HTMLElement>("[data-qz-stage]");

  function unlockAudio(): void {
    audio.unlock();
    if (!audioStarted) {
      audioStarted = true;
      audio.startMusic();
    }
    syncAudioButtons();
  }

  function syncAudioButtons(): void {
    musicBtn.textContent = `♪ ${audio.musicEnabled ? t.hud.musicOn : t.hud.musicOff}`;
    musicBtn.setAttribute("aria-pressed", String(audio.musicEnabled));
    muteBtn.textContent = audio.muted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-pressed", String(audio.muted));
  }

  function stopTimer(): void {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer(): void {
    stopTimer();
    timeLeft = QUESTION_TIME_SEC;
    timerId = window.setInterval(() => {
      if (!session || session.answered || screen !== "play") {
        stopTimer();
        return;
      }
      timeLeft = Math.max(0, Number((timeLeft - 0.1).toFixed(1)));
      const bar = stageEl.querySelector<HTMLElement>("[data-qz-timer-bar]");
      const num = stageEl.querySelector<HTMLElement>("[data-qz-timer-num]");
      if (bar) bar.style.width = `${(timeLeft / QUESTION_TIME_SEC) * 100}%`;
      if (num) num.textContent = fmt(t.hud.timerSec, { s: Math.ceil(timeLeft) });
      if (timeLeft <= 5 && Math.abs(timeLeft - Math.round(timeLeft)) < 0.06 && timeLeft > 0) {
        audio.tick();
      }
      if (timeLeft <= 0) {
        stopTimer();
        handleAnswer(-1);
      }
    }, 100);
  }

  function syncHud(): void {
    hudStreak.textContent = String(save.dailyStreak);
    hudBlitz.textContent = String(save.bestBlitz);
    hudSudden.textContent = String(save.bestSudden);
    const pct = save.totalAnswered > 0 ? Math.round((save.totalCorrect / save.totalAnswered) * 100) : 0;
    hudAcc.textContent = `${pct}%`;
  }

  function renderMenu(): void {
    stopTimer();
    const today = localQuizDateYmd();
    const todayDone = save.dailyDone[today];
    const dailyBtnText = todayDone
      ? fmt(t.modes.dailyDone, { c: todayDone.correct, s: todayDone.score })
      : t.modes.dailyPlay;

    const topics: (QuizCategory | "all")[] = ["all", "season", "squad", "rivals", "club"];
    const topicChips = topics
      .map(
        (cat) =>
          `<button type="button" class="qz-topic-chip ${blitzTopic === cat ? "is-active" : ""}" data-qz-topic="${cat}" aria-pressed="${blitzTopic === cat}">${escapeHtml(t.categories[cat])}</button>`,
      )
      .join("");

    stageEl.innerHTML = `
      <div class="qz-menu">
        <div class="qz-mode-grid">
          <article class="qz-mode-card is-daily">
            <div class="qz-mode-head">
              <span class="qz-date-pill">📅 ${escapeHtml(today)}</span>
              <img src="${playBase}leoul-wave.webp" alt="" width="56" height="72" />
            </div>
            <h2>${escapeHtml(t.modes.dailyTitle)}</h2>
            <p>${escapeHtml(t.modes.dailyDesc)}</p>
            ${todayDone ? `<div class="qz-today-grid">${escapeHtml(todayDone.grid)}</div>` : ""}
            <button type="button" class="qz-btn-primary" data-qz-start="daily">▶ ${escapeHtml(dailyBtnText)}</button>
          </article>

          <article class="qz-mode-card">
            <div class="qz-mode-head">
              <span class="qz-date-pill">⚡ ${QUIZ_BANK.length} ${locale === "pt" ? "perguntas" : "questions"}</span>
              <img src="${playBase}sticker/crew/10.webp" alt="" width="68" height="82" />
            </div>
            <h2>${escapeHtml(t.modes.blitzTitle)}</h2>
            <p>${escapeHtml(t.modes.blitzDesc)}</p>
            <div class="qz-topic-row">${topicChips}</div>
            <button type="button" class="qz-btn-primary" data-qz-start="blitz">▶ ${escapeHtml(t.modes.blitzPlay)}</button>
          </article>

          <article class="qz-mode-card is-sudden">
            <div class="qz-mode-head">
              <span class="qz-date-pill">🔥 1 ${locale === "pt" ? "vida" : "life"}</span>
              <img src="${playBase}lenyang-starry.webp" alt="" width="56" height="72" />
            </div>
            <h2>${escapeHtml(t.modes.suddenTitle)}</h2>
            <p>${escapeHtml(t.modes.suddenDesc)}</p>
            <button type="button" class="qz-btn-gold" data-qz-start="sudden">▶ ${escapeHtml(t.modes.suddenPlay)}</button>
          </article>
        </div>
      </div>
    `;
  }

  function renderPlay(): void {
    const s = session;
    if (!s) return;
    const qItem = currentQuestion(s);
    if (!qItem) {
      renderResult();
      return;
    }
    const answered = s.answered;
    const isSil = Boolean(qItem.silhouette && !answered);
    const totalLabel = s.mode === "sudden" ? `∞` : String(s.questions.length);

    const pipsHtml =
      s.mode !== "sudden"
        ? `<div class="qz-pips">${s.questions
            .map((_, i) => {
              const log = s.log[i];
              const cls = log ? (log.correct ? "is-ok" : "is-bad") : i === s.index ? "is-now" : "";
              return `<span class="qz-pip ${cls}"></span>`;
            })
            .join("")}</div>`
        : "";

    const mediaHtml = qItem.image
      ? `<div class="qz-media ${isSil ? "is-silhouette" : ""}"><img src="${playBase}${qItem.image}" alt="" width="144" height="144" /></div>`
      : "";

    const hintHtml = s.hintRevealed
      ? `
        <div class="qz-hint-box">
          <img src="${playBase}lenyang-starry.webp" alt="" width="44" height="44" />
          <div>
            <strong>${escapeHtml(t.play.lenyangSays)}</strong>
            <p>${escapeHtml(qItem.hint[locale])}</p>
          </div>
        </div>
      `
      : "";

    const choicesHtml = qItem.choices[locale]
      .map((label, idx) => {
        const eliminated = s.eliminated.includes(idx);
        let stateCls = "";
        if (answered) {
          if (idx === qItem.answerIndex) stateCls = "is-correct";
          else if (idx === answered.chosenIndex) stateCls = "is-wrong";
          else stateCls = "is-dim";
        }
        return `
          <button
            type="button"
            class="qz-choice ${eliminated ? "is-eliminated" : ""} ${stateCls}"
            data-qz-answer="${idx}"
            ${answered || eliminated ? "disabled" : ""}
          >
            <kbd>${idx + 1}</kbd>
            <span>${escapeHtml(label)}</span>
          </button>
        `;
      })
      .join("");

    let feedbackHtml = "";
    if (answered) {
      const verdict = answered.correct
        ? fmt(t.play.correctVerdict, { pts: answered.pointsEarned })
        : answered.chosenIndex === -1
          ? t.play.timeoutVerdict
          : t.play.wrongVerdict;
      const willEnd =
        (s.mode === "sudden" && !answered.correct) || s.index + 1 >= s.questions.length;
      feedbackHtml = `
        <div class="qz-feedback ${answered.correct ? "is-ok" : "is-bad"}">
          <div class="qz-feedback-text">
            <strong>${escapeHtml(verdict)}</strong>
            <p>${escapeHtml(qItem.fact[locale])}</p>
          </div>
          <button type="button" class="qz-btn-primary" data-qz-next>
            ${escapeHtml(willEnd ? t.play.finishBtn : t.play.nextBtn)} →
          </button>
        </div>
      `;
    }

    stageEl.innerHTML = `
      <div class="qz-play">
        <div class="qz-play-head">
          <span class="qz-q-counter">${escapeHtml(fmt(t.hud.questionOf, { i: s.index + 1, n: totalLabel }))}</span>
          <span class="qz-cat-pill">${escapeHtml(t.categories[qItem.category])}</span>
          <div class="qz-play-nums">
            <span>🔥 ${escapeHtml(t.hud.streakLabel)}: <b>${s.streak}</b></span>
            <span>★ ${escapeHtml(t.hud.scoreLabel)}: <b>${s.score}</b></span>
            <span class="qz-timer-chip" data-qz-timer-num>${escapeHtml(fmt(t.hud.timerSec, { s: Math.ceil(timeLeft) }))}</span>
          </div>
        </div>

        <div class="qz-timer-track"><i data-qz-timer-bar style="width:${(timeLeft / QUESTION_TIME_SEC) * 100}%"></i></div>
        ${pipsHtml}

        <div class="qz-card">
          <div class="qz-card-main">
            ${mediaHtml}
            <h2 class="qz-prompt">${escapeHtml(qItem.prompt[locale])}</h2>
          </div>

          ${hintHtml}

          <div class="qz-lifelines">
            <button type="button" class="qz-life-btn" data-qz-fifty ${answered || s.fiftyLeft <= 0 || s.eliminated.length > 0 ? "disabled" : ""}>
              ✂ ${escapeHtml(t.play.fiftyBtn)} (${s.fiftyLeft})
            </button>
            <button type="button" class="qz-life-btn" data-qz-hint ${answered || s.hintLeft <= 0 || s.hintRevealed ? "disabled" : ""}>
              🐾 ${escapeHtml(t.play.hintBtn)} (${s.hintLeft})
            </button>
          </div>

          <div class="qz-choices">${choicesHtml}</div>
          ${feedbackHtml}
        </div>

        <div class="qz-play-foot">
          <span>${escapeHtml(t.play.keysHint)}</span>
          <button type="button" class="qz-btn-ghost" data-qz-menu>← ${escapeHtml(t.play.quitBtn)}</button>
        </div>
      </div>
    `;
  }

  function renderResult(): void {
    stopTimer();
    if (!session) return;
    const correctCount = session.log.filter((l) => l.correct).length;
    const total = Math.max(1, session.log.length);
    const ratio = correctCount / total;
    const headline =
      ratio >= 1 ? t.result.perfect : ratio >= 0.8 ? t.result.great : ratio >= 0.5 ? t.result.solid : t.result.warmup;
    const grid = buildEmojiGrid(session.log);
    const imgFile = ratio >= 0.8 ? "leoul-celebrate.webp" : ratio >= 0.5 ? "leoul-wave.webp" : "lenyang-ready.webp";

    stageEl.innerHTML = `
      <div class="qz-result">
        <img src="${playBase}${imgFile}" alt="" width="110" height="134" />
        <h2>${escapeHtml(headline)}</h2>
        <div class="qz-grid-display">${escapeHtml(grid)}</div>
        <div class="qz-result-stats">
          <span><small>${escapeHtml(t.result.correct)}</small><b>${correctCount} / ${session.log.length}</b></span>
          <span><small>${escapeHtml(t.result.score)}</small><b>${session.score}</b></span>
          <span><small>${escapeHtml(t.result.bestStreak)}</small><b>${session.bestStreak}</b></span>
        </div>
        <div class="qz-result-actions">
          <button type="button" class="qz-btn-gold" data-qz-copy>📋 ${escapeHtml(shareCopied ? t.result.copied : t.result.copyShare)}</button>
          <button type="button" class="qz-btn-primary" data-qz-replay>↻ ${escapeHtml(t.result.playAgain)}</button>
          <button type="button" class="qz-btn-ghost" data-qz-menu>${escapeHtml(t.result.backMenu)}</button>
        </div>
      </div>
    `;
  }

  function startMode(mode: QuizMode): void {
    unlockAudio();
    audio.whistle();
    shareCopied = false;
    session = startQuizSession(mode, { topic: blitzTopic, dateKey: localQuizDateYmd(), seed: Date.now() });
    screen = "play";
    renderPlay();
    startTimer();
  }

  function handleAnswer(choiceIdx: number): void {
    if (!session || session.answered) return;
    stopTimer();
    const res = submitAnswer(session, choiceIdx, timeLeft);
    if (res.correct) audio.correct(session.streak);
    else audio.wrong();
    renderPlay();
  }

  function handleNext(): void {
    if (!session || !session.answered) return;
    const hasMore = nextQuestion(session);
    if (!hasMore) {
      recordSessionToSave(save, session);
      persistSave(save);
      syncHud();
      screen = "result";
      const ok = session.log.filter((l) => l.correct).length;
      if (ok >= Math.ceil(session.log.length * 0.7)) audio.goal();
      else audio.whistle();
      renderResult();
    } else {
      audio.click();
      renderPlay();
      startTimer();
    }
  }

  root.addEventListener("click", (ev) => {
    const el = (ev.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-qz-start],[data-qz-topic],[data-qz-answer],[data-qz-fifty],[data-qz-hint],[data-qz-next],[data-qz-copy],[data-qz-replay],[data-qz-menu],[data-qz-music],[data-qz-mute]",
    );
    if (!el) return;
    unlockAudio();

    if (el.hasAttribute("data-qz-music")) {
      audio.setMusicEnabled(!audio.musicEnabled);
      syncAudioButtons();
      return;
    }
    if (el.hasAttribute("data-qz-mute")) {
      audio.setMuted(!audio.muted);
      syncAudioButtons();
      return;
    }
    if (el.dataset.qzTopic) {
      audio.click();
      blitzTopic = el.dataset.qzTopic as QuizCategory | "all";
      renderMenu();
      return;
    }
    if (el.dataset.qzStart) {
      startMode(el.dataset.qzStart as QuizMode);
      return;
    }
    if (el.dataset.qzAnswer !== undefined) {
      handleAnswer(Number(el.dataset.qzAnswer));
      return;
    }
    if (el.hasAttribute("data-qz-fifty") && session) {
      if (useFiftyFifty(session).length) {
        audio.lifeline();
        renderPlay();
      }
      return;
    }
    if (el.hasAttribute("data-qz-hint") && session) {
      if (useLenyangHint(session)) {
        audio.lifeline();
        renderPlay();
      }
      return;
    }
    if (el.hasAttribute("data-qz-next")) {
      handleNext();
      return;
    }
    if (el.hasAttribute("data-qz-copy") && session) {
      const text = buildShareText(session, locale);
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(text).catch(() => {});
      }
      shareCopied = true;
      audio.card();
      renderResult();
      return;
    }
    if (el.hasAttribute("data-qz-replay") && session) {
      startMode(session.mode);
      return;
    }
    if (el.hasAttribute("data-qz-menu")) {
      audio.click();
      stopTimer();
      session = null;
      screen = "menu";
      syncHud();
      renderMenu();
    }
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
    const low = ev.key.toLowerCase();
    if (low === "m") {
      audio.setMuted(!audio.muted);
      syncAudioButtons();
      return;
    }
    if (screen !== "play" || !session) return;
    if (session.answered) {
      if (ev.key === " " || ev.key === "Enter") {
        ev.preventDefault();
        handleNext();
      }
      return;
    }
    const digit = Number(ev.key);
    if (digit >= 1 && digit <= 4 && !session.eliminated.includes(digit - 1)) {
      ev.preventDefault();
      unlockAudio();
      handleAnswer(digit - 1);
    } else if (low === "f" && session.fiftyLeft > 0 && session.eliminated.length === 0) {
      unlockAudio();
      if (useFiftyFifty(session).length) {
        audio.lifeline();
        renderPlay();
      }
    } else if (low === "h" && session.hintLeft > 0 && !session.hintRevealed) {
      unlockAudio();
      if (useLenyangHint(session)) {
        audio.lifeline();
        renderPlay();
      }
    }
  });

  document.addEventListener("visibilitychange", () => audio.suspend(document.hidden));

  syncAudioButtons();
  syncHud();
  renderMenu();
}

for (const el of document.querySelectorAll<HTMLElement>("[data-quiz-root]")) {
  mountQuiz(el);
}
