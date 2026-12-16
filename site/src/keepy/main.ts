import { OPPONENT_SLUGS } from "../h2h/data";
import { KeepyAudio } from "./audio";
import { KEEPY_STRINGS, type Locale } from "./i18n";
import { renderKeepy, type KeepyImages } from "./render";
import {
  KeepySim,
  STAGE_H,
  STAGE_W,
  localKeepyDateYmd,
  medalFor,
  sanitizeKeepySave,
  type KeepyHero,
  type KeepyMode,
  type KeepySave,
} from "./sim";

const SAVE_KEY = "keepy-uppy-v1";

function loadSave(): KeepySave {
  try {
    return sanitizeKeepySave(JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null"));
  } catch {
    return sanitizeKeepySave(null);
  }
}

function persistSave(save: KeepySave): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Private browsing or blocked storage.
  }
}

function loadImg(src: string): HTMLImageElement {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img;
}

export function mountKeepy(root: HTMLElement): void {
  const locale: Locale = root.dataset.locale === "pt" ? "pt" : "en";
  const t = KEEPY_STRINGS[locale];
  const playBase = root.dataset.playBase ?? "/play/";
  const dashBase = root.dataset.dashBase ?? "/play/dash/";
  const audio = new KeepyAudio(root.dataset.song ?? "");

  const save = loadSave();
  let mode: KeepyMode = "endless";
  let hero: KeepyHero = "leoul";
  let sim = new KeepySim({ mode, hero, dateKey: localKeepyDateYmd(), seed: Date.now() });
  let audioStarted = false;

  const imgs: KeepyImages = {
    backdrop: loadImg(`${playBase}sticker/night-small.webp`),
    ball: loadImg(`${playBase}ball-spin.webp`),
    star: loadImg(`${playBase}icon-star.webp`),
    treat: loadImg(`${playBase}icon-fish.webp`),
    leoulReady: loadImg(`${playBase}leoul-ready.webp`),
    leoulKick: loadImg(`${playBase}leoul-kick.webp`),
    leoulCelebrate: loadImg(`${playBase}leoul-celebrate.webp`),
    lenyangReady: loadImg(`${playBase}lenyang-ready.webp`),
    lenyangJump: loadImg(`${playBase}lenyang-jump.webp`),
    rivals: new Map(),
  };

  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const canvas = q<HTMLCanvasElement>("[data-kp-canvas]");
  const ctx = canvas.getContext("2d")!;
  new ResizeObserver(() => {
    if (!canvas.clientWidth) return;
    const scale = Math.max(1, Math.min(2, canvas.clientWidth * devicePixelRatio / STAGE_W));
    canvas.width = Math.round(STAGE_W * scale);
    canvas.height = Math.round(STAGE_H * scale);
    ctx.setTransform(canvas.width / STAGE_W, 0, 0, canvas.height / STAGE_H, 0, 0);
    renderKeepy(ctx, sim, imgs, t.readyHint);
  }).observe(canvas);
  const hudJuggles = q<HTMLElement>("[data-kp-juggles]");
  const hudScore = q<HTMLElement>("[data-kp-score]");
  const hudBest = q<HTMLElement>("[data-kp-best]");
  const hudCombo = q<HTMLElement>("[data-kp-combo]");
  const hudWind = q<HTMLElement>("[data-kp-wind]");
  const musicBtn = q<HTMLButtonElement>("[data-kp-music]");
  const muteBtn = q<HTMLButtonElement>("[data-kp-mute]");
  const overEl = q<HTMLElement>("[data-kp-over]");
  const overJuggles = q<HTMLElement>("[data-kp-over-juggles]");
  const overScore = q<HTMLElement>("[data-kp-over-score]");
  const overCombo = q<HTMLElement>("[data-kp-over-combo]");
  const overMedal = q<HTMLElement>("[data-kp-over-medal]");
  const shareBtn = q<HTMLButtonElement>("[data-kp-share]");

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

  function syncSelectors(): void {
    for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-kp-hero]")) {
      const active = btn.dataset.kpHero === hero;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
    for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-kp-mode]")) {
      const active = btn.dataset.kpMode === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
  }

  function syncHud(): void {
    if (hudJuggles.textContent !== String(sim.juggles)) hudJuggles.textContent = String(sim.juggles);
    if (hudScore.textContent !== String(sim.score)) hudScore.textContent = String(sim.score);
    if (hudBest.textContent !== String(save.bestJuggles)) hudBest.textContent = String(save.bestJuggles);
    if (hudCombo.textContent !== `x${sim.multiplier}`) hudCombo.textContent = `x${sim.multiplier}`;
    const kmh = Math.round(Math.abs(sim.wind) * 0.14);
    const wind = kmh < 2 ? t.hud.calm : `${sim.wind > 0 ? "→" : "←"} ${kmh} km/h`;
    if (hudWind.textContent !== wind) hudWind.textContent = wind;
  }

  function resetRun(): void {
    shareBtn.textContent = `📋 ${t.over.copyShare}`;
    sim = new KeepySim({ mode, hero, dateKey: localKeepyDateYmd(), seed: Date.now() });
    overEl.hidden = true;
    syncSelectors();
    syncHud();
    renderKeepy(ctx, sim, imgs, t.readyHint);
  }

  function handleEvents(events: ReturnType<KeepySim["step"]>): void {
    // Rivals first appear at ten touches. Give their sprites five touches to load.
    if (sim.juggles >= 5 && !imgs.rivals.size) {
      for (const slug of OPPONENT_SLUGS) imgs.rivals.set(slug, loadImg(`${dashBase}${slug}-leap.webp`));
    }
    for (const ev of events) {
      if (ev.type === "kick") audio.juggle(sim.combo, false);
      else if (ev.type === "perfect") audio.juggle(sim.combo, true);
      else if (ev.type === "clutch") audio.clutch();
      else if (ev.type === "star") audio.treat();
      else if (ev.type === "wall") audio.wallBounce();
      else if (ev.type === "hazard-bump") audio.deflect();
      else if (ev.type === "hazard-ko") audio.save();
      else if (ev.type === "fever") audio.fever();
      else if (ev.type === "drop") {
        audio.crash();
        if (sim.juggles > save.bestJuggles) save.bestJuggles = sim.juggles;
        if (sim.score > save.bestScore) save.bestScore = sim.score;
        if (sim.mode === "daily") {
          const prev = save.dailyBest[sim.dateKey];
          if (!prev || sim.juggles > prev.juggles) {
            save.dailyBest[sim.dateKey] = { juggles: sim.juggles, score: sim.score };
          }
        }
        persistSave(save);
        overJuggles.textContent = String(sim.juggles);
        overScore.textContent = String(sim.score);
        overCombo.textContent = String(sim.bestCombo);
        overMedal.textContent = t.medals[medalFor(sim.juggles)];
        overEl.hidden = false;
        syncHud();
      }
    }
  }

  canvas.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    unlockAudio();
    if (sim.status === "over") return;
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * STAGE_W;
    const y = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * STAGE_H;
    handleEvents(sim.tap(x, y));
    syncHud();
  });

  root.addEventListener("click", (ev) => {
    const el = (ev.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-kp-hero],[data-kp-mode],[data-kp-again],[data-kp-share],[data-kp-music],[data-kp-mute]",
    );
    if (!el) return;
    unlockAudio();

    if (el.hasAttribute("data-kp-music")) {
      audio.setMusicEnabled(!audio.musicEnabled);
      syncAudioButtons();
      return;
    }
    if (el.hasAttribute("data-kp-mute")) {
      audio.setMuted(!audio.muted);
      syncAudioButtons();
      return;
    }
    if (el.dataset.kpHero) {
      audio.click();
      hero = el.dataset.kpHero as KeepyHero;
      resetRun();
      return;
    }
    if (el.dataset.kpMode) {
      audio.click();
      mode = el.dataset.kpMode as KeepyMode;
      resetRun();
      return;
    }
    if (el.hasAttribute("data-kp-again")) {
      audio.whistle();
      resetRun();
      return;
    }
    if (el.hasAttribute("data-kp-share")) {
      const medal = t.medals[medalFor(sim.juggles)];
      const text =
        locale === "pt"
          ? `🦁 Embaixadinha do Leoul (${sim.mode === "daily" ? `Vento Diário ${sim.dateKey}` : "Infinito"})\n⚽ ${sim.juggles} toques · ${sim.score} pts · ${medal}\nseoulelanddigest.com/pt/play/keepy-uppy`
          : `🦁 Leoul Keepy-Uppy (${sim.mode === "daily" ? `Daily Wind ${sim.dateKey}` : "Endless"})\n⚽ ${sim.juggles} touches · ${sim.score} pts · ${medal}\nseoulelanddigest.com/play/keepy-uppy`;
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(text).catch(() => {});
      }
      shareBtn.textContent = `✓ ${t.over.copied}`;
      audio.card();
    }
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
    if (ev.key.toLowerCase() === "m") {
      audio.setMuted(!audio.muted);
      syncAudioButtons();
      return;
    }
    if (sim.status === "over") {
      if (ev.key === " " || ev.key === "Enter") {
        ev.preventDefault();
        resetRun();
      }
      return;
    }
    if (ev.key === " " || ev.key === "ArrowUp") {
      ev.preventDefault();
      unlockAudio();
      handleEvents(sim.keyKick(0));
      syncHud();
    } else if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      unlockAudio();
      handleEvents(sim.keyKick(-1));
      syncHud();
    } else if (ev.key === "ArrowRight") {
      ev.preventDefault();
      unlockAudio();
      handleEvents(sim.keyKick(1));
      syncHud();
    }
  });

  document.addEventListener("visibilitychange", () => audio.suspend(document.hidden));

  let lastTs = performance.now();
  function frame(ts: number): void {
    requestAnimationFrame(frame);
    if (sim.status === "over" || (sim.status === "ready" && ts - lastTs < 40)) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    handleEvents(sim.step(dt));
    renderKeepy(ctx, sim, imgs, t.readyHint);
    if (sim.status === "playing") syncHud();
  }
  requestAnimationFrame(frame);

  syncAudioButtons();
  resetRun();
}

for (const el of document.querySelectorAll<HTMLElement>("[data-keepy-root]")) {
  mountKeepy(el);
}
