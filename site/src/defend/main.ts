import { OPPONENTS, type OpponentSlug } from "../h2h/data";
import { DefendAudio } from "./audio";
import { DEFEND_STRINGS, type Locale } from "./i18n";
import { renderDefend, type DefendImages } from "./render";
import { buildWaveQueue, DefendSim, FIELD_H, FIELD_W, ROAR_MAX, UNITS, UNIT_ORDER, unitStatsAt, type MapId, type UnitId } from "./sim";

const SAVE_KEY = "defend-mokdong-v1";

interface DefendSave {
  bestScore: number;
  bestWave: number;
  cleared: MapId[];
}

function loadSave(): DefendSave {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "{}") as Partial<DefendSave>;
    return {
      bestScore: Math.max(0, Number(raw.bestScore) || 0),
      bestWave: Math.max(0, Number(raw.bestWave) || 0),
      cleared: Array.isArray(raw.cleared) ? (raw.cleared.filter((m) => m === "mokdong" || m === "gauntlet") as MapId[]) : [],
    };
  } catch {
    return { bestScore: 0, bestWave: 0, cleared: [] };
  }
}

function persistSave(save: DefendSave): void {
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

export function mountDefend(root: HTMLElement): void {
  const locale: Locale = root.dataset.locale === "pt" ? "pt" : "en";
  const t = DEFEND_STRINGS[locale];
  const stickersBase = root.dataset.stickers ?? "/play/h2h/stickers/";
  const mascotsBase = root.dataset.mascots ?? "/play/h2h/mascots/";
  const playBase = root.dataset.playBase ?? "/play/";
  const audio = new DefendAudio(root.dataset.song ?? "");

  const save = loadSave();
  let mapId: MapId = "mokdong";
  let sim: DefendSim | null = null;
  let buildUnit: UnitId | null = "baek";
  let selectedUnitId: number | null = null;
  let hoverPad = -1;
  let paused = false;
  let speed: 1 | 2 = 1;
  let audioStarted = false;
  let screen: "menu" | "play" | "end" = "menu";

  const imgs: DefendImages = {
    stickers: new Map(),
    mascots: new Map(),
    ball: null,
    leoul: null,
    keeper: loadImg(`${stickersBase}1-home.webp`),
  };
  // A wave uses only one or two teams. Warm their walk sheets during the build countdown.
  function prepareWave(wave: number) {
    for (const { slug } of buildWaveQueue(wave, mapId)) {
      if (!imgs.mascots.has(slug)) imgs.mascots.set(slug, loadImg(`${mascotsBase}${slug}.webp`));
    }
  }

  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const menuScreen = q<HTMLElement>('[data-dm-screen="menu"]');
  const playScreen = q<HTMLElement>('[data-dm-screen="play"]');
  const endScreen = q<HTMLElement>('[data-dm-screen="end"]');
  const canvas = q<HTMLCanvasElement>("[data-dm-canvas]");
  const ctx = canvas.getContext("2d")!;
  new ResizeObserver(() => {
    const width = canvas.clientWidth;
    if (!width) return;
    const scale = Math.max(1, Math.min(1.75, width * devicePixelRatio / FIELD_W));
    canvas.width = Math.round(FIELD_W * scale);
    canvas.height = Math.round(FIELD_H * scale);
    ctx.setTransform(canvas.width / FIELD_W, 0, 0, canvas.height / FIELD_H, 0, 0);
    if (sim) renderDefend(ctx, sim, imgs, { buildUnit, selectedUnitId, hoverPad });
  }).observe(canvas);

  const hudGold = q<HTMLElement>("[data-dm-gold]");
  const hudLives = q<HTMLElement>("[data-dm-lives]");
  const hudWave = q<HTMLElement>("[data-dm-wave]");
  const hudScore = q<HTMLElement>("[data-dm-score]");
  const roarBtn = q<HTMLButtonElement>("[data-dm-roar]");
  const sendWaveBtn = q<HTMLButtonElement>("[data-dm-next-wave]");
  const speedBtn = q<HTMLButtonElement>("[data-dm-speed]");
  const pauseBtn = q<HTMLButtonElement>("[data-dm-pause]");
  const musicBtn = q<HTMLButtonElement>("[data-dm-music]");
  const muteBtn = q<HTMLButtonElement>("[data-dm-mute]");
  const inspectorEl = q<HTMLElement>("[data-dm-inspector]");
  const bannerEl = q<HTMLElement>("[data-dm-banner]");
  const menuBestWave = q<HTMLElement>("[data-dm-best-wave]");
  const menuBestScore = q<HTMLElement>("[data-dm-best-score]");
  const endTitle = q<HTMLElement>("[data-dm-end-title]");
  const endSub = q<HTMLElement>("[data-dm-end-sub]");
  const endWaves = q<HTMLElement>("[data-dm-end-waves]");
  const endKills = q<HTMLElement>("[data-dm-end-kills]");
  const endScore = q<HTMLElement>("[data-dm-end-score]");

  let bannerTimer: number | null = null;
  function flashBanner(msg: string): void {
    bannerEl.textContent = msg;
    bannerEl.hidden = false;
    if (bannerTimer !== null) window.clearTimeout(bannerTimer);
    bannerTimer = window.setTimeout(() => {
      bannerEl.hidden = true;
    }, 2800);
  }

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

  function setScreen(next: "menu" | "play" | "end"): void {
    if (next === "play" && screen !== "play") {
      lastTs = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (next !== "play") cancelAnimationFrame(raf);
    screen = next;
    menuScreen.hidden = next !== "menu";
    playScreen.hidden = next !== "play";
    endScreen.hidden = next !== "end";
  }

  function syncMenuStats(): void {
    menuBestWave.textContent = String(save.bestWave);
    menuBestScore.textContent = String(save.bestScore);
    for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-dm-map]")) {
      const id = btn.dataset.dmMap as MapId;
      btn.classList.toggle("is-selected", id === mapId);
      btn.setAttribute("aria-pressed", String(id === mapId));
    }
  }

  function syncHud(): void {
    if (!sim) return;
    hudGold.textContent = `${sim.gold}⚡`;
    hudLives.textContent = `${sim.lives}`;
    hudWave.textContent = sim.map.totalWaves > 0 ? `${sim.wave}/${sim.map.totalWaves}` : `${sim.wave}`;
    hudScore.textContent = String(sim.score);

    const roarReady = sim.roarCharge >= ROAR_MAX;
    roarBtn.disabled = !roarReady || paused;
    roarBtn.classList.toggle("is-ready", roarReady);
    roarBtn.textContent = roarReady ? `🦁 ${t.hud.roarReady}` : `🦁 ${t.hud.roar} ${Math.floor(sim.roarCharge)}%`;

    const canSend = !sim.waveActive && sim.status === "playing" && (sim.map.totalWaves === 0 || sim.wave < sim.map.totalWaves);
    sendWaveBtn.disabled = !canSend || paused;
    speedBtn.textContent = `${speed}x`;
    pauseBtn.textContent = paused ? `▶ ${t.hud.resume}` : `⏸ ${t.hud.pause}`;

    // Roster buttons affordability + active highlight
    for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-dm-unit]")) {
      const id = btn.dataset.dmUnit as UnitId;
      const spec = UNITS[id];
      const affordable = sim.gold >= spec.cost;
      btn.classList.toggle("is-selected", buildUnit === id && selectedUnitId === null);
      btn.classList.toggle("is-short", !affordable);
      btn.setAttribute("aria-pressed", String(buildUnit === id && selectedUnitId === null));
    }

    // Inspector bar
    const selUnit = selectedUnitId !== null ? sim.units.find((u) => u.id === selectedUnitId) : undefined;
    if (selUnit) {
      const spec = UNITS[selUnit.unitId];
      const st = unitStatsAt(selUnit);
      const canUp = st.upgradeCost !== null && sim.gold >= st.upgradeCost;
      inspectorEl.innerHTML = `
        <div class="dm-insp-active">
          <div class="dm-insp-info">
            <strong>#${spec.num} ${spec.name}</strong>
            <span>${t.inspector.level}${selUnit.level} · ${t.inspector.damage} ${st.damage} · ${t.inspector.range} ${st.range} · ${t.inspector.kills} ${selUnit.kills}</span>
          </div>
          <div class="dm-insp-actions">
            ${
              st.upgradeCost !== null
                ? `<button type="button" class="dm-btn-gold" data-dm-upgrade ${canUp ? "" : "disabled"}>⬆ ${t.inspector.upgrade} (${st.upgradeCost}⚡)</button>`
                : `<span class="dm-max-badge">${t.inspector.maxLevel}</span>`
            }
            <button type="button" class="dm-btn-ghost" data-dm-sell>${t.inspector.sell} (+${st.sellValue}⚡)</button>
          </div>
        </div>
      `;
    } else {
      inspectorEl.innerHTML = `<p class="dm-insp-hint">${t.inspector.placeHint}</p>`;
    }
  }

  function finishGame(): void {
    if (!sim) return;
    if (sim.score > save.bestScore) save.bestScore = sim.score;
    if (sim.wave > save.bestWave) save.bestWave = sim.wave;
    if (sim.status === "won" && (sim.map.id === "mokdong" || sim.map.id === "gauntlet") && !save.cleared.includes(sim.map.id)) {
      save.cleared.push(sim.map.id);
    }
    persistSave(save);

    const won = sim.status === "won";
    endTitle.textContent = won ? t.end.wonTitle : t.end.lostTitle;
    endSub.textContent = won ? t.end.wonSub : t.end.lostSub;
    endWaves.textContent = String(sim.wave);
    endKills.textContent = String(sim.kills);
    endScore.textContent = String(sim.score);
    if (won) audio.goal();
    else audio.miss();
    setScreen("end");
    syncMenuStats();
  }

  function startMatch(chosenMap: MapId): void {
    unlockAudio();
    mapId = chosenMap;
    imgs.ball ??= loadImg(`${playBase}ball-spin.webp`);
    imgs.leoul ??= loadImg(`${playBase}leoul-celebrate.webp`);
    for (const id of UNIT_ORDER) {
      const num = UNITS[id].num;
      if (!imgs.stickers.has(num)) imgs.stickers.set(num, loadImg(`${stickersBase}${num}-home.webp`));
    }
    prepareWave(1);
    sim = new DefendSim(mapId);
    buildUnit = "baek";
    selectedUnitId = null;
    hoverPad = -1;
    paused = false;
    speed = 1;
    bannerEl.hidden = true;
    setScreen("play");
    audio.whistle();
    syncHud();
    renderDefend(ctx, sim, imgs, { buildUnit, selectedUnitId, hoverPad });
  }

  function canvasCoords(ev: PointerEvent): { x: number; y: number } {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * FIELD_W,
      y: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * FIELD_H,
    };
  }

  function nearestPad(x: number, y: number): number {
    if (!sim) return -1;
    let best = -1;
    let bestD = 38;
    sim.map.pads.forEach((pad, idx) => {
      const d = Math.hypot(pad.x - x, pad.y - y);
      if (d < bestD) {
        bestD = d;
        best = idx;
      }
    });
    return best;
  }

  canvas.addEventListener("pointermove", (ev) => {
    if (!sim || screen !== "play") return;
    const pt = canvasCoords(ev);
    hoverPad = nearestPad(pt.x, pt.y);
  });

  canvas.addEventListener("pointerleave", () => {
    hoverPad = -1;
  });

  canvas.addEventListener("pointerdown", (ev) => {
    if (!sim || screen !== "play") return;
    unlockAudio();
    const pt = canvasCoords(ev);
    const padIdx = nearestPad(pt.x, pt.y);
    if (padIdx < 0) {
      selectedUnitId = null;
      syncHud();
      return;
    }
    const existing = sim.unitOnPad(padIdx);
    if (existing) {
      selectedUnitId = selectedUnitId === existing.id ? null : existing.id;
      audio.click();
      syncHud();
      return;
    }
    if (buildUnit) {
      const placed = sim.placeUnit(padIdx, buildUnit);
      if (placed) {
        selectedUnitId = placed.id;
        audio.placeUnit();
        syncHud();
      } else {
        audio.click();
      }
    }
  });

  root.addEventListener("click", (ev) => {
    const el = (ev.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-dm-map],[data-dm-start],[data-dm-unit],[data-dm-upgrade],[data-dm-sell],[data-dm-roar],[data-dm-next-wave],[data-dm-speed],[data-dm-pause],[data-dm-restart],[data-dm-back-menu],[data-dm-music],[data-dm-mute]",
    );
    if (!el) return;
    unlockAudio();

    if (el.dataset.dmMap) {
      audio.click();
      mapId = el.dataset.dmMap as MapId;
      syncMenuStats();
      return;
    }
    if (el.hasAttribute("data-dm-start") || el.hasAttribute("data-dm-restart")) {
      startMatch(mapId);
      return;
    }
    if (el.hasAttribute("data-dm-back-menu")) {
      audio.click();
      sim = null;
      setScreen("menu");
      syncMenuStats();
      return;
    }
    if (el.hasAttribute("data-dm-music")) {
      audio.setMusicEnabled(!audio.musicEnabled);
      syncAudioButtons();
      return;
    }
    if (el.hasAttribute("data-dm-mute")) {
      audio.setMuted(!audio.muted);
      syncAudioButtons();
      return;
    }
    if (!sim) return;
    if (el.dataset.dmUnit) {
      audio.click();
      buildUnit = el.dataset.dmUnit as UnitId;
      selectedUnitId = null;
      syncHud();
      return;
    }
    if (el.hasAttribute("data-dm-upgrade") && selectedUnitId !== null) {
      if (sim.upgradeUnit(selectedUnitId)) {
        audio.upgradeUnit();
        syncHud();
      }
      return;
    }
    if (el.hasAttribute("data-dm-sell") && selectedUnitId !== null) {
      if (sim.sellUnit(selectedUnitId) > 0) {
        selectedUnitId = null;
        audio.sellUnit();
        syncHud();
      }
      return;
    }
    if (el.hasAttribute("data-dm-roar")) {
      const evs = sim.triggerRoar();
      if (evs.length) {
        audio.roarBlast();
        syncHud();
      }
      return;
    }
    if (el.hasAttribute("data-dm-next-wave")) {
      const evs = sim.startNextWave(true);
      handleSimEvents(evs);
      syncHud();
      return;
    }
    if (el.hasAttribute("data-dm-speed")) {
      audio.click();
      speed = speed === 1 ? 2 : 1;
      syncHud();
      return;
    }
    if (el.hasAttribute("data-dm-pause")) {
      audio.click();
      paused = !paused;
      syncHud();
    }
  });

  function handleSimEvents(events: ReturnType<DefendSim["step"]>): void {
    let playedShot = false;
    let playedKo = false;
    for (const e of events) {
      if (e.type === "shoot" && !playedShot) {
        audio.shoot();
        playedShot = true;
      } else if (e.type === "aoe") {
        audio.shockwave();
      } else if (e.type === "chain") {
        audio.chainPass();
      } else if (e.type === "ko" && !playedKo) {
        audio.enemyKO();
        playedKo = true;
      } else if (e.type === "leak") {
        audio.goalLeak();
      } else if (e.type === "boss" && e.slug) {
        audio.bossHorn();
        flashBanner(t.bossIncoming.replace("{name}", OPPONENTS[e.slug as OpponentSlug].name));
      } else if (e.type === "wave-clear") {
        if (sim && (!sim.map.totalWaves || sim.wave < sim.map.totalWaves)) prepareWave(sim.wave + 1);
        audio.waveClear();
      } else if (e.type === "win" || e.type === "lose") {
        finishGame();
        return;
      }
    }
  }

  // Keyboard hotkeys
  window.addEventListener("keydown", (ev) => {
    if (screen !== "play" || !sim) return;
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
    const digit = Number(ev.key);
    if (digit >= 1 && digit <= 6) {
      buildUnit = UNIT_ORDER[digit - 1];
      selectedUnitId = null;
      syncHud();
      return;
    }
    const lower = ev.key.toLowerCase();
    if (ev.key === " ") {
      ev.preventDefault();
      paused = !paused;
      syncHud();
    } else if (lower === "r" && sim.roarCharge >= ROAR_MAX && !paused) {
      const evs = sim.triggerRoar();
      if (evs.length) audio.roarBlast();
      syncHud();
    } else if (lower === "n" && !sim.waveActive && !paused) {
      handleSimEvents(sim.startNextWave(true));
      syncHud();
    }
  });

  document.addEventListener("visibilitychange", () => {
    audio.suspend(document.hidden);
    if (document.hidden && screen === "play") {
      paused = true;
      syncHud();
    }
  });

  // Main animation loop
  let lastTs = performance.now();
  let raf = 0;
  let hudTick = 0;
  function frame(ts: number): void {
    raf = requestAnimationFrame(frame);
    if (paused && ts - lastTs < 100) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (screen === "play" && sim) {
      if (!paused && sim.status === "playing") {
        const substeps = speed === 2 ? 2 : 1;
        for (let s = 0; s < substeps; s++) {
          if (sim.status !== "playing") break;
          handleSimEvents(sim.step(dt));
        }
      }
      if (sim) {
        renderDefend(ctx, sim, imgs, { buildUnit, selectedUnitId, hoverPad });
        hudTick += dt;
        if (hudTick >= 0.12) {
          hudTick = 0;
          syncHud();
        }
      }
    }
  }

  syncAudioButtons();
  syncMenuStats();
  setScreen("menu");
}

for (const el of document.querySelectorAll<HTMLElement>("[data-defend-root]")) {
  mountDefend(el);
}
