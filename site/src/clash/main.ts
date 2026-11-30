import { AI_TIER, OPPONENT_SLUGS, OPPONENTS, type OpponentSlug } from "../h2h/data";
import { ClashAudio } from "./audio";
import {
  ALL_TEMPLATES,
  CROSS_GAMES,
  DECK_SIZE,
  FINISH_RANK,
  PACK_COST,
  PACK_TIERS,
  PITY_THRESHOLD,
  STAT_KEYS,
  TEMPLATE_BY_ID,
  allCardIds,
  applyMatchOutcome,
  bestOwnedDeck,
  buyPack,
  claimDailyPack,
  computeDeckSynergies,
  countByFinish,
  instantiateCard,
  localDateYmd,
  matchingStyle,
  ownedCardList,
  playHandCard,
  prepareTurn,
  previewCardStat,
  ripMysteryPack,
  sanitizeSave,
  startMatch,
  syncCrossGameRewards,
  totalPacks,
  useTacticalScout,
  type CardFinish,
  type ClashCard,
  type ClashSave,
  type MatchReward,
  type MatchState,
  type PackPull,
  type PackTier,
  type RoundRecord,
  type StatKey,
} from "./engine";
import { CLASH_STRINGS, type Locale } from "./i18n";

const SAVE_KEY = "clash-save-v1";

function loadSave(): ClashSave {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null") as Record<string, unknown> | null;
    return sanitizeSave(raw);
  } catch {
    return sanitizeSave(null);
  }
}

function persistSave(save: ClashSave): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Private browsing or blocked storage.
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] ?? ch));
}

function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function mountClash(root: HTMLElement): void {
  const locale: Locale = root.dataset.locale === "pt" ? "pt" : "en";
  const t = CLASH_STRINGS[locale];
  const playBase = root.dataset.playBase ?? "/play/";
  const audio = new ClashAudio(root.dataset.song ?? "");

  const save = loadSave();
  const autoClaimed = syncCrossGameRewards(save, (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  });
  if (autoClaimed.length) persistSave(save);

  type TabId = "packs" | "duel" | "album";
  let activeTab: TabId = totalPacks(save) > 0 ? "packs" : "duel";

  // Pack-ripping stage state
  let stagedPackTier: PackTier | null =
    save.packs["hyper-vault"] > 0 ? "hyper-vault" : save.packs["holo-box"] > 0 ? "holo-box" : save.packs.mystery > 0 ? "mystery" : null;
  let packPhase: "shop" | "sealed" | "ripping" | "reveal" = stagedPackTier ? "sealed" : "shop";
  let ripProgress = 0;
  let activePulls: PackPull[] = [];
  let revealedCount = 0;
  let isDraggingTear = false;
  let lastTearTick = 0;

  // Duel / TCG Battle state
  let selectedRival: OpponentSlug = OPPONENT_SLUGS.find((s) => !save.beaten.includes(s)) ?? "busan-ipark";
  let editingDeck = false;
  let match: MatchState | null = null;
  let selectedHandIndex = 0;
  let lastRound: RoundRecord | null = null;
  let lastReward: MatchReward | null = null;
  let roarArmed = false;
  let switchArmed = false;

  // Binder state
  let albumFilter: "all" | "legends" | "supporters" | "holo" | "squad" | "rivals" | "missing" = "all";
  let modalCard: ClashCard | null = null;
  let modalLockedId: string | null = null;
  let audioStarted = false;

  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const hudCoins = q<HTMLElement>("[data-cl-coins]");
  const hudRecord = q<HTMLElement>("[data-cl-record]");
  const hudBinder = q<HTMLElement>("[data-cl-binder]");
  const hudHolos = q<HTMLElement>("[data-cl-holos]");
  const packsBadge = q<HTMLElement>("[data-cl-packs-badge]");
  const musicBtn = q<HTMLButtonElement>("[data-cl-music]");
  const muteBtn = q<HTMLButtonElement>("[data-cl-mute]");
  const toastEl = q<HTMLElement>("[data-cl-toast]");
  const fxCanvas = root.querySelector<HTMLCanvasElement>("[data-cl-fx]");
  const viewPacks = q<HTMLElement>('[data-cl-view="packs"]');
  const viewDuel = q<HTMLElement>('[data-cl-view="duel"]');
  const viewAlbum = q<HTMLElement>('[data-cl-view="album"]');
  const modalEl = q<HTMLElement>("[data-cl-modal]");
  const modalBody = q<HTMLElement>("[data-cl-modal-body]");

  // Lightweight foil confetti & prismatic starburst particle canvas
  interface ConfettiBit {
    x: number;
    y: number;
    vx: number;
    vy: number;
    w: number;
    h: number;
    rot: number;
    vr: number;
    color: string;
    life: number;
    maxLife: number;
  }
  const fxBits: ConfettiBit[] = [];
  let fxRunning = false;

  function burstConfetti(kind: "rip" | "foil" | "holo" | "hyper" | "secret" | "win"): void {
    if (!fxCanvas) return;
    const rect = root.getBoundingClientRect();
    fxCanvas.width = Math.max(300, Math.round(rect.width));
    fxCanvas.height = Math.max(300, Math.round(rect.height));
    const cx = fxCanvas.width * 0.5;
    const cy = Math.min(fxCanvas.height * 0.36, 300);
    const palettes: Record<typeof kind, string[]> = {
      rip: ["#fde047", "#ffe38a", "#ffffff", "#38bdf8"],
      foil: ["#d4a872", "#fde68a", "#ffffff"],
      holo: ["#67e8f9", "#c084fc", "#fde047", "#4ade80"],
      hyper: ["#f472b6", "#fde047", "#67e8f9", "#c084fc", "#ffffff"],
      secret: ["#fde047", "#f59e0b", "#fffbeb", "#f472b6", "#67e8f9"],
      win: ["#4ade80", "#fde047", "#ffffff", "#38bdf8"],
    };
    const count = kind === "secret" ? 95 : kind === "hyper" ? 65 : kind === "holo" || kind === "win" ? 36 : 22;
    const colors = palettes[kind];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 140 + Math.random() * (kind === "secret" || kind === "hyper" ? 420 : 280);
      fxBits.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 140,
        w: 5 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 14,
        color: colors[i % colors.length],
        life: 0.9 + Math.random() * 0.75,
        maxLife: 1.65,
      });
    }
    if (!fxRunning) {
      fxRunning = true;
      let prev = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        const ctx = fxCanvas.getContext("2d");
        if (!ctx) {
          fxRunning = false;
          return;
        }
        ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        for (let i = fxBits.length - 1; i >= 0; i--) {
          const b = fxBits[i];
          b.life -= dt;
          if (b.life <= 0) {
            fxBits.splice(i, 1);
            continue;
          }
          b.vy += 460 * dt;
          b.vx *= 0.99;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.rot += b.vr * dt;
          ctx.save();
          ctx.globalAlpha = Math.min(1, b.life / 0.4);
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          ctx.fillStyle = b.color;
          ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
          ctx.restore();
        }
        if (fxBits.length > 0) requestAnimationFrame(tick);
        else {
          ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
          fxRunning = false;
        }
      };
      requestAnimationFrame(tick);
    }
  }

  let toastTimer: number | null = null;
  function showToast(msg: string): void {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 3400);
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
    muteBtn.setAttribute("aria-pressed", String(audio.muted));
    muteBtn.setAttribute("aria-label", audio.muted ? t.hud.unmute : t.hud.mute);
    muteBtn.textContent = audio.muted ? "🔇" : "🔊";
  }

  function artUrl(rel: string): string {
    return `${playBase}${rel}`;
  }

  function syncHud(): void {
    const counts = countByFinish(save.collection);
    const holoPlus = counts.holo + counts.hyper + counts.secret;
    hudCoins.textContent = `${save.coins} 🪙`;
    hudRecord.textContent = `${save.wins}-${save.draws}-${save.losses}`;
    hudBinder.textContent = `${Object.keys(save.collection).length}/${ALL_TEMPLATES.length}`;
    hudHolos.textContent = String(holoPlus);
    const sealed = totalPacks(save);
    packsBadge.textContent = sealed > 0 ? String(sealed) : "";
    packsBadge.hidden = sealed === 0;
  }

  function renderTabs(): void {
    for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-cl-tab]")) {
      const tab = btn.dataset.clTab as TabId;
      btn.setAttribute("aria-selected", String(tab === activeTab));
      btn.classList.toggle("is-active", tab === activeTab);
    }
    viewPacks.hidden = activeTab !== "packs";
    viewDuel.hidden = activeTab !== "duel";
    viewAlbum.hidden = activeTab !== "album";
  }

  /** Render the 6 stat rows inside a full Clash TCG card. */
  function renderStatRows(
    card: ClashCard,
    opts: {
      interactive: boolean;
      highlightStat?: StatKey;
      roarActive?: boolean;
      carryBonus?: number;
      activeSynergies?: readonly import("./engine").SynergyId[];
      side?: "seoul" | "rival";
      roundOutcome?: RoundRecord | null;
    },
  ): string {
    return STAT_KEYS.map((k, idx) => {
      const prev = previewCardStat(card, k, {
        roar: opts.roarActive,
        carry: opts.carryBonus,
        activeSynergies: opts.activeSynergies,
      });
      const styleHit = matchingStyle(card, k);
      const isPicked = opts.highlightStat === k;
      let stateCls = "";
      if (isPicked && opts.roundOutcome) {
        if (opts.roundOutcome.winner === "draw") stateCls = "is-draw";
        else if (opts.roundOutcome.winner === opts.side) stateCls = "is-win";
        else stateCls = "is-lose";
      }
      const totalShown = isPicked && opts.roundOutcome ? (opts.side === "seoul" ? opts.roundOutcome.seoulTotal : opts.roundOutcome.rivalTotal) : prev.base;
      const bonusNum = prev.styleBonus + prev.abilityBonus + prev.synergyBonus + (opts.carryBonus ?? 0) + (opts.roarActive ? 4 : 0);
      const barPct = Math.min(100, Math.round((prev.total / 104) * 100));
      const tag = opts.interactive ? "button" : "div";
      const attrs = opts.interactive ? `type="button" data-pick-stat="${k}"` : "";
      return `
        <${tag} class="cl-stat-row ${opts.interactive ? "is-clickable" : ""} ${styleHit ? "has-style" : ""} ${isPicked ? "is-picked" : ""} ${stateCls}" ${attrs}>
          <span class="cl-stat-key">${opts.interactive ? `<kbd>${idx + 1}</kbd>` : ""}${escapeHtml(t.stats[k].short)}</span>
          <span class="cl-stat-bar"><i style="width:${barPct}%"></i></span>
          <span class="cl-stat-val">
            <strong>${totalShown}</strong>
            ${bonusNum > 0 && !opts.roundOutcome ? `<span class="cl-bonus-pill">+${bonusNum}</span>` : ""}
          </span>
        </${tag}>
      `;
    }).join("");
  }

  /** Render a full 3D-tiltable collectible TCG card with Foil, Holo, Hyper Rare Prismatic, or Secret Gold-Rainbow shader layers! */
  function renderTcgCard(
    card: ClashCard,
    opts: {
      side?: "seoul" | "rival";
      hidden?: boolean;
      interactive?: boolean;
      highlightStat?: StatKey;
      roarActive?: boolean;
      carryBonus?: number;
      activeSynergies?: readonly import("./engine").SynergyId[];
      roundOutcome?: RoundRecord | null;
      compact?: boolean;
      badgeHtml?: string;
    } = {},
  ): string {
    if (opts.hidden) {
      return `
        <article class="cl-tcg-card cl-finish-base cl-card-back" style="--card-accent:${card.accent}">
          <div class="cl-back-inner">
            <img src="${artUrl(card.thumbPath)}" alt="" width="110" height="110" />
            <strong>${escapeHtml(card.name)}</strong>
            <span>${escapeHtml(t.arena.hiddenCard)}</span>
          </div>
        </article>
      `;
    }

    const finInfo = t.finishes[card.finish];
    const abInfo = t.abilities[card.ability];
    const roleLabel = card.kind === "rival" && card.archetype ? t.archetypes[card.archetype] : card.sublabel;
    const isPrism = card.finish === "holo" || card.finish === "hyper" || card.finish === "secret";
    const eraChip = card.era ? `<span class="cl-era-tag">${escapeHtml(card.era)}</span>` : "";
    const serialChip = card.serial ? `<span class="cl-serial-tag">${escapeHtml(card.serial)}</span>` : "";

    return `
      <article
        class="cl-tcg-card cl-card-3d cl-tier-${card.color} cl-finish-${card.finish} ${opts.side === "rival" ? "cl-side-rival" : "cl-side-seoul"} ${opts.compact ? "is-compact" : ""}"
        data-holo-card
        style="--card-accent:${card.accent}"
      >
        <div class="cl-holo-foil" aria-hidden="true"></div>
        <div class="cl-holo-sparkle" aria-hidden="true"></div>
        <div class="cl-holo-glare" aria-hidden="true"></div>
        ${opts.badgeHtml ?? ""}

        <div class="cl-card-inner">
          <div class="cl-card-banner">
            <span class="cl-finish-pill cl-fp-${card.finish}">${escapeHtml(finInfo.short)}</span>
            <span class="cl-role-pill">${escapeHtml(t.roles[card.role])}</span>
            ${serialChip}
          </div>

          <div class="cl-fc-top">
            <div class="cl-fc-ovr">
              <b>${card.ovr}</b>
              <span>${escapeHtml(card.pos)}</span>
            </div>
            <div class="cl-fc-art ${isPrism ? "is-prism-art" : ""}">
              <img src="${artUrl(card.artPath)}" alt="${escapeHtml(card.name)}" width="160" height="160" />
            </div>
          </div>

          <div class="cl-fc-nameplate">
            <h3>${escapeHtml(card.name)}</h3>
            <p>${escapeHtml(card.korean)} · ${escapeHtml(roleLabel)}</p>
            ${eraChip}
          </div>

          <div class="cl-ability-bar">
            <strong>✦ ${escapeHtml(abInfo.name)}</strong>
            <span>${escapeHtml(abInfo.desc)}</span>
          </div>

          ${
            opts.compact
              ? `
                <div class="cl-compact-stats">
                  ${STAT_KEYS.map((k) => `<span><small>${escapeHtml(t.stats[k].short)}</small><b>${card.stats[k]}</b></span>`).join("")}
                </div>
              `
              : `
                <div class="cl-fc-stats">
                  ${renderStatRows(card, {
                    interactive: Boolean(opts.interactive),
                    highlightStat: opts.highlightStat,
                    roarActive: opts.roarActive,
                    carryBonus: opts.carryBonus,
                    activeSynergies: opts.activeSynergies,
                    side: opts.side ?? "seoul",
                    roundOutcome: opts.roundOutcome,
                  })}
                </div>
              `
          }
        </div>
      </article>
    `;
  }

  /** Render the Mystery Booster Shop + Interactive Tear-Open Foil Pack Stage! */
  function renderPacksView(): void {
    const today = localDateYmd();
    const dailyReady = save.lastDaily !== today;
    const pityLine =
      save.pityCounter >= PITY_THRESHOLD - 1
        ? `<span class="cl-pity-pill is-armed">${escapeHtml(t.packsView.pityArmed)}</span>`
        : `<span class="cl-pity-pill">${escapeHtml(fmt(t.packsView.pityTracker, { n: save.pityCounter }))}</span>`;

    // Stage A: Sealed Foil Pack ready to drag-rip or click-rip!
    if ((packPhase === "sealed" || packPhase === "ripping") && stagedPackTier) {
      const tier = stagedPackTier;
      const pct = Math.round(ripProgress * 100);
      const packCrest =
        tier === "hyper-vault"
          ? "clash/legends/joo-min-kyu-2015.webp"
          : tier === "holo-box"
            ? "clash/legends/leandro-2020.webp"
            : "clash/club/supporters-guncheong.webp";
      viewPacks.innerHTML = `
        <div class="cl-rip-stage cl-rip-${tier}">
          <div class="cl-rip-head">
            <div>
              <h2>${escapeHtml(t.packNames[tier])}</h2>
              <p>${escapeHtml(t.packOdds[tier])}</p>
            </div>
            ${pityLine}
          </div>

          <div class="cl-booster-arena">
            <div class="cl-booster-wrap cl-card-3d ${packPhase === "ripping" ? "is-ripping" : ""}" data-booster-pack data-holo-card style="--rip:${ripProgress}">
              <div class="cl-booster-top-seal" data-tear-strip role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${escapeHtml(t.packsView.slideToRip)}">
                <div class="cl-crimp-teeth"></div>
                <div class="cl-tear-track">
                  <span class="cl-tear-fill" style="width:${pct}%"></span>
                  <span class="cl-tear-label">${escapeHtml(packPhase === "ripping" ? t.packsView.ripping : t.packsView.slideToRip)}</span>
                  <span class="cl-tear-knob" style="left:${Math.max(4, Math.min(92, pct))}%">✂</span>
                </div>
              </div>

              <div class="cl-booster-body">
                <div class="cl-booster-sheen"></div>
                <div class="cl-booster-badge">${escapeHtml(tier === "hyper-vault" ? "100% HYPER / SECRET" : tier === "holo-box" ? "PRISMATIC HOLO" : "MYSTERY BOOSTER")}</div>
                <img class="cl-booster-art" src="${artUrl(packCrest)}" alt="" width="170" height="210" />
                <div class="cl-booster-title">
                  <small>SEOUL E-LAND TCG</small>
                  <strong>${escapeHtml(t.packNames[tier])}</strong>
                  <span>5 RANDOM CARDS · 3D HOLOGRAPHIC</span>
                </div>
                <div class="cl-crimp-teeth is-bottom"></div>
              </div>
            </div>
          </div>

          <p class="cl-rip-hint">${escapeHtml(t.packsView.tapToRip)}</p>
          <div class="cl-rip-controls">
            <button type="button" class="cl-btn-primary" data-instant-rip>✂ ${escapeHtml(t.packsView.ripBtn.replace("({n})", "").trim())}</button>
            <button type="button" class="cl-btn-ghost" data-exit-rip>${escapeHtml(t.packsView.donePack)}</button>
          </div>
        </div>
      `;
      return;
    }

    // Stage B: Card-by-Card Flip Walkout + Full 5-Card Holographic Showcase!
    if (packPhase === "reveal" && activePulls.length > 0) {
      const remaining = activePulls.length - revealedCount;
      const allRevealed = remaining <= 0;
      const latest = revealedCount > 0 ? activePulls[revealedCount - 1] : null;
      const nextPull = !allRevealed ? activePulls[revealedCount] : null;
      const nextGlow = nextPull ? `cl-glow-${nextPull.finish}` : "";

      const pullBadge = (p: PackPull) => {
        if (p.isNewCard) return `<span class="cl-pull-ribbon is-new">${escapeHtml(t.packsView.newBadge)}</span>`;
        if (p.isFinishUpgrade) return `<span class="cl-pull-ribbon is-upgrade">⬆ ${escapeHtml(t.packsView.upgradeBadge)}</span>`;
        return `<span class="cl-pull-ribbon is-dupe">${escapeHtml(fmt(t.packsView.dupeBadge, { n: p.coinsAwarded }))}</span>`;
      };

      const canRipAgain = stagedPackTier && save.packs[stagedPackTier] > 0;
      const nextAvailableTier = PACK_TIERS.find((pt) => save.packs[pt] > 0) ?? null;
      const latestBio = latest?.card.bio?.[locale] ?? "";

      viewPacks.innerHTML = `
        <div class="cl-reveal-stage ${latest ? `cl-aura-${latest.finish}` : ""}">
          ${
            !allRevealed
              ? `
                ${
                  latest
                    ? `<div class="cl-walkout-banner cl-wb-${latest.finish}">${escapeHtml(t.walkoutBanners[latest.finish])}</div>`
                    : ""
                }
                <div class="cl-walkout-grid">
                  <div class="cl-walkout-focus">
                    ${
                      latest
                        ? renderTcgCard(latest.card, { compact: true, badgeHtml: pullBadge(latest) })
                        : `<div class="cl-walkout-placeholder">✨</div>`
                    }
                    ${latestBio ? `<p class="cl-walkout-bio">${escapeHtml(latestBio)}</p>` : ""}
                  </div>
                  <div class="cl-walkout-stack-col">
                    <button type="button" class="cl-card-stack ${nextGlow}" data-flip-next>
                      <span class="cl-stack-count">${remaining}</span>
                      <img src="${artUrl("leoul-wave.webp")}" alt="" width="84" height="106" />
                      <strong>${escapeHtml(t.packsView.tapCardFlip.replace("{n}", String(remaining)))}</strong>
                      ${
                        nextPull && (nextPull.finish === "hyper" || nextPull.finish === "secret")
                          ? `<span class="cl-stack-spark">✦ ${nextPull.finish === "secret" ? "SECRET AURA!" : "HYPER PRISM!"} ✦</span>`
                          : ""
                      }
                    </button>
                    <button type="button" class="cl-btn-ghost" data-reveal-all>${escapeHtml(t.packsView.revealAll)}</button>
                  </div>
                </div>
              `
              : `
                <div class="cl-haul-showcase">
                  <p class="cl-tilt-tip">✨ ${escapeHtml(t.packsView.tiltTip)}</p>
                  <div class="cl-haul-five">
                    ${activePulls
                      .map(
                        (pull, idx) => `
                          <div class="cl-haul-slot" style="animation-delay:${idx * 70}ms" data-inspect-card="${pull.templateId}" data-inspect-finish="${pull.finish}">
                            ${renderTcgCard(pull.card, { compact: true, badgeHtml: pullBadge(pull) })}
                          </div>
                        `,
                      )
                      .join("")}
                  </div>
                  <div class="cl-reveal-actions">
                    ${
                      canRipAgain && stagedPackTier
                        ? `<button type="button" class="cl-btn-primary" data-stage-pack="${stagedPackTier}">✂ ${escapeHtml(t.packsView.ripAnother)} (${save.packs[stagedPackTier]})</button>`
                        : nextAvailableTier
                          ? `<button type="button" class="cl-btn-primary" data-stage-pack="${nextAvailableTier}">✂ ${escapeHtml(t.packNames[nextAvailableTier])} (${save.packs[nextAvailableTier]})</button>`
                          : ""
                    }
                    <button type="button" class="cl-btn-gold" data-cl-tab="duel">⚔ ${escapeHtml(t.tabs.duel)}</button>
                    <button type="button" class="cl-btn-ghost" data-exit-rip>${escapeHtml(t.packsView.donePack)}</button>
                  </div>
                </div>
              `
          }
        </div>
      `;
      return;
    }

    // Stage C: Booster Pack Shop & Sealed Inventory
    const shopCards = PACK_TIERS.map((tier) => {
      const sealed = save.packs[tier];
      const cost = PACK_COST[tier];
      const canBuy = save.coins >= cost;
      const crest =
        tier === "hyper-vault"
          ? "clash/legends/joo-min-kyu-2015.webp"
          : tier === "holo-box"
            ? "clash/legends/leandro-2020.webp"
            : "clash/club/supporters-guncheong.webp";
      return `
        <article class="cl-shop-pack cl-shop-${tier} ${sealed > 0 ? "has-sealed" : ""}">
          <div class="cl-shop-foil">
            <div class="cl-booster-sheen"></div>
            <img src="${artUrl(crest)}" alt="" width="88" height="114" />
            ${sealed > 0 ? `<span class="cl-pack-count">${sealed}</span>` : ""}
          </div>
          <h3>${escapeHtml(t.packNames[tier])}</h3>
          <p class="cl-shop-tag">${escapeHtml(t.packTaglines[tier])}</p>
          <p class="cl-shop-odds">${escapeHtml(t.packOdds[tier])}</p>
          <div class="cl-shop-btns">
            ${
              sealed > 0
                ? `<button type="button" class="cl-btn-primary" data-stage-pack="${tier}">✂ ${escapeHtml(fmt(t.packsView.ripBtn, { n: sealed }))}</button>`
                : ""
            }
            <button type="button" class="${sealed > 0 ? "cl-btn-ghost" : "cl-btn-gold"}" data-buy-pack="${tier}" ${canBuy ? "" : "disabled"}>
              ${escapeHtml(fmt(t.packsView.buyBtn, { c: cost }))}
            </button>
          </div>
        </article>
      `;
    }).join("");

    const crossHtml = CROSS_GAMES.map((g) => {
      const claimed = save.claimedGames.includes(g.id);
      const label = t.crossGameNames[g.id] ?? g.id;
      return `
        <div class="cl-cross-row ${claimed ? "is-claimed" : ""}">
          <span>${escapeHtml(label)}</span>
          <span class="cl-cross-tier">${escapeHtml(t.packNames[g.tier])}</span>
          <em>${escapeHtml(claimed ? `✓ ${t.packsView.arcadeClaimed}` : t.packsView.arcadeLocked)}</em>
        </div>
      `;
    }).join("");

    viewPacks.innerHTML = `
      <div class="cl-packs-shop">
        <div class="cl-shop-top">
          <div>
            <h2>${escapeHtml(t.packsView.stageHeading)}</h2>
            <p>${escapeHtml(t.packsView.stageSub)}</p>
          </div>
          <div class="cl-shop-top-right">
            ${pityLine}
            <button type="button" class="cl-btn-gold" data-claim-daily ${dailyReady ? "" : "disabled"}>
              📅 ${escapeHtml(dailyReady ? t.packsView.dailyBtn : t.packsView.dailyClaimed)}
            </button>
          </div>
        </div>

        <div class="cl-shop-grid">${shopCards}</div>

        <div class="cl-cross-box">
          <h3>🎮 ${escapeHtml(t.packsView.arcadeTitle)}</h3>
          <p>${escapeHtml(t.packsView.arcadeDesc)}</p>
          <div class="cl-cross-grid">${crossHtml}</div>
        </div>
      </div>
    `;
  }

  /** Render the Card Battle Lobby OR Live 5-Round TCG Hand Battle! */
  function renderDuelView(): void {
    if (!match) {
      const rivalsSorted = [...OPPONENT_SLUGS].sort((a, b) => AI_TIER[a] - AI_TIER[b] || OPPONENTS[a].club.localeCompare(OPPONENTS[b].club));
      const rivalButtons = rivalsSorted
        .map((slug) => {
          const opp = OPPONENTS[slug];
          const tier = AI_TIER[slug];
          const beaten = save.beaten.includes(slug);
          const selected = slug === selectedRival;
          return `
            <button type="button" class="cl-rival-btn ${selected ? "is-selected" : ""} ${beaten ? "is-beaten" : ""}" data-select-rival="${slug}" style="--rival-color:${opp.color}" aria-pressed="${selected}">
              <img src="${artUrl(`h2h/mascot-heads/${slug}.webp`)}" alt="" width="42" height="42" loading="lazy" />
              <span class="cl-rival-meta">
                <b>${escapeHtml(opp.name)}</b>
                <small>${escapeHtml(opp.club)}</small>
              </span>
              <span class="cl-rival-badges">
                <em class="cl-tier-pill cl-t${tier}">${escapeHtml(t.tiers[tier])}</em>
                ${beaten ? `<i class="cl-beaten-pip">✓</i>` : ""}
              </span>
            </button>
          `;
        })
        .join("");

      const deckCards = save.deck.map((id) => instantiateCard(id, save.collection[id]?.finish ?? "base"));
      const lobbySynergies = computeDeckSynergies(deckCards);
      const synergyPillsHtml = lobbySynergies.length
        ? `<div class="cl-syn-strip">${lobbySynergies.map((s) => `<span class="cl-syn-pill">⚡ ${escapeHtml(t.synergies[s].label)} (+2)</span>`).join("")}</div>`
        : "";
      const deckPreview = deckCards
        .map((card) => {
          return `
            <div class="cl-mini-card cl-tier-${card.color} cl-finish-${card.finish}">
              <div class="cl-holo-foil" aria-hidden="true"></div>
              <span class="cl-mini-fin cl-fp-${card.finish}">${escapeHtml(t.finishes[card.finish].short)}</span>
              <span class="cl-mini-ovr">${card.ovr}</span>
              <img src="${artUrl(card.artPath)}" alt="${escapeHtml(card.name)}" width="58" height="68" />
              <b>${escapeHtml(card.name)}</b>
              <small>${escapeHtml(t.roles[card.role])} · ${escapeHtml(card.pos)}</small>
            </div>
          `;
        })
        .join("");

      let deckEditorHtml = "";
      if (editingDeck) {
        const ownedCards = ownedCardList(save.collection).sort(
          (a, b) => FINISH_RANK[b.finish] - FINISH_RANK[a.finish] || b.ovr - a.ovr,
        );
        deckEditorHtml = `
          <div class="cl-deck-picker">
            <p class="cl-deck-hint">${escapeHtml(t.setup.deckHint)} (${save.deck.length}/${DECK_SIZE})</p>
            <div class="cl-deck-grid">
              ${ownedCards
                .map((c) => {
                  const inDeck = save.deck.includes(c.templateId);
                  return `
                    <button type="button" class="cl-pick-chip cl-finish-${c.finish} ${inDeck ? "is-picked" : ""}" data-toggle-card="${c.templateId}" aria-pressed="${inDeck}">
                      <img src="${artUrl(c.thumbPath)}" alt="" width="36" height="36" loading="lazy" />
                      <span>
                        <b>${escapeHtml(c.name)}</b>
                        <small>${escapeHtml(t.finishes[c.finish].short)} · ${c.ovr} ${escapeHtml(c.pos)}</small>
                      </span>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </div>
        `;
      }

      const opp = OPPONENTS[selectedRival];
      viewDuel.innerHTML = `
        <div class="cl-lobby">
          <div class="cl-lobby-section">
            <div class="cl-section-head">
              <h2>${escapeHtml(t.setup.pickRival)}</h2>
              <span class="cl-ladder-pill">${escapeHtml(t.setup.ladderCount)}: <strong>${save.beaten.length}/16</strong></span>
            </div>
            <div class="cl-rival-grid">${rivalButtons}</div>
          </div>

          <div class="cl-lobby-section">
            <div class="cl-section-head">
              <h2>${escapeHtml(t.setup.yourDeck)}</h2>
              <div class="cl-hand-actions">
                <button type="button" class="cl-btn-ghost" data-deck-best>${escapeHtml(t.setup.autoBest)}</button>
                <button type="button" class="cl-btn-ghost" data-deck-random>${escapeHtml(t.setup.shuffleDeck)}</button>
                <button type="button" class="cl-btn-ghost" data-deck-toggle>${escapeHtml(editingDeck ? t.setup.doneEdit : t.setup.editDeck)}</button>
              </div>
            </div>
            <div class="cl-deck-row">${deckPreview}</div>
            ${synergyPillsHtml}
            ${deckEditorHtml}

            <div class="cl-rules-strip">
              <strong>${escapeHtml(t.setup.tcgRulesTitle)}</strong>
              <ul>${t.setup.tcgRules.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
            </div>

            <div class="cl-kickoff-bar">
              <div class="cl-matchup-preview">
                <img src="${artUrl("leoul-kick.webp")}" alt="" width="44" height="56" />
                <span><strong>Seoul E-Land</strong> ${escapeHtml(t.arena.vs)} <strong>${escapeHtml(opp.name)}</strong> (${escapeHtml(opp.club)})</span>
                <img src="${artUrl(`h2h/mascot-heads/${selectedRival}.webp`)}" alt="" width="44" height="44" />
              </div>
              <button type="button" class="cl-btn-primary" data-start-duel ${save.deck.length !== DECK_SIZE ? "disabled" : ""}>
                ▶ ${escapeHtml(t.setup.startDuel)}
              </button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // Active or Finished TCG Battle Arena
    const m = match;
    const opp = OPPONENTS[m.rival];
    const pips = Array.from({ length: 5 }, (_, i) => {
      const rec = m.history[i];
      if (!rec) return `<span class="cl-pip ${i + 1 === m.round ? "is-current" : ""}">${i + 1}</span>`;
      const cls = rec.winner === "seoul" ? "is-seoul" : rec.winner === "rival" ? "is-rival" : "is-draw";
      return `<span class="cl-pip ${cls}">${rec.winner === "seoul" ? "S" : rec.winner === "rival" ? "R" : "="}</span>`;
    }).join("");

    // Full-time screen
    if (m.finished && !lastRound) {
      const outcomeTitle = m.winner === "seoul" ? t.arena.matchWin : m.winner === "rival" ? t.arena.matchLoss : t.arena.matchDraw;
      const tieNote =
        m.seoulScore === m.rivalScore && m.seoulMargin !== 0
          ? `<p class="cl-tiebreak">${escapeHtml(fmt(t.arena.tiebreakNote, { m: `${m.seoulMargin > 0 ? "+" : ""}${m.seoulMargin}` }))}</p>`
          : "";
      const rewardsList: string[] = [];
      if (lastReward?.coinsEarned) {
        rewardsList.push(`<span class="cl-reward-chip">${escapeHtml(fmt(t.arena.rewardCoins, { n: lastReward.coinsEarned }))}</span>`);
      }
      if (lastReward?.packEarned) {
        rewardsList.push(`<span class="cl-reward-chip is-pack">🎁 ${escapeHtml(fmt(t.arena.rewardPack, { pack: t.packNames[lastReward.packEarned] }))}</span>`);
      }
      if (lastReward?.mascotUnlocked) {
        rewardsList.push(`<span class="cl-reward-chip is-mascot">✨ ${escapeHtml(fmt(t.arena.rewardMascot, { name: OPPONENTS[lastReward.mascotUnlocked].name }))}</span>`);
      }
      const logRows = m.history
        .map((r) => {
          const badge = r.winner === "seoul" ? "W" : r.winner === "rival" ? "L" : "D";
          return `
            <div class="cl-log-row is-${r.winner}">
              <span>R${r.round}</span>
              <span>${escapeHtml(r.seoulCard.name)} (${escapeHtml(t.finishes[r.seoulCard.finish].short)})</span>
              <strong>${escapeHtml(t.stats[r.stat].short)}: ${r.seoulTotal} - ${r.rivalTotal}</strong>
              <span>${escapeHtml(r.rivalCard.name)} (${escapeHtml(r.rivalCard.pos)})</span>
              <em>${badge}</em>
            </div>
          `;
        })
        .join("");

      viewDuel.innerHTML = `
        <div class="cl-arena cl-fulltime">
          <div class="cl-scoreboard">
            <div class="cl-sb-side">
              <img src="${artUrl("leoul-celebrate.webp")}" alt="" width="52" height="64" />
              <span>Seoul E-Land</span>
              <strong>${m.seoulScore}</strong>
            </div>
            <div class="cl-sb-mid"><div class="cl-pips">${pips}</div></div>
            <div class="cl-sb-side is-right">
              <strong>${m.rivalScore}</strong>
              <span>${escapeHtml(opp.name)}</span>
              <img src="${artUrl(`h2h/mascot-heads/${m.rival}.webp`)}" alt="" width="48" height="48" />
            </div>
          </div>

          <div class="cl-ft-card">
            <h2>${escapeHtml(outcomeTitle)}</h2>
            ${tieNote}
            <div class="cl-reward-row">${rewardsList.join("")}</div>
            <div class="cl-log-table">${logRows}</div>
            <div class="cl-ft-actions">
              ${totalPacks(save) > 0 ? `<button type="button" class="cl-btn-gold" data-go-packs>✂ ${escapeHtml(t.arena.ripPacksNow)} (${totalPacks(save)})</button>` : ""}
              <button type="button" class="cl-btn-primary" data-rematch>↻ ${escapeHtml(t.arena.rematch)}</button>
              <button type="button" class="cl-btn-ghost" data-back-lobby>${escapeHtml(t.arena.newRival)}</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    prepareTurn(m);
    const showingRec = lastRound;
    const isAttackTurn = !showingRec && m.initiative === "seoul";
    const isCounterTurn = !showingRec && m.initiative === "rival";
    const clampedIdx = Math.min(selectedHandIndex, Math.max(0, m.seoulHand.length - 1));
    selectedHandIndex = clampedIdx;
    const activeHandCard = showingRec ? showingRec.seoulCard : m.seoulHand[clampedIdx];
    const rivalDisplayCard = showingRec ? showingRec.rivalCard : m.pendingRivalCard ?? m.rivalDeck[0];
    const rivalRevealed = Boolean(showingRec || isCounterTurn || m.scoutedRound === m.round);
    const calledStat = showingRec?.stat ?? m.pendingRivalStat ?? undefined;

    let bannerHtml = "";
    if (showingRec) {
      const verdict =
        showingRec.winner === "seoul"
          ? t.arena.roundWin
          : showingRec.winner === "rival"
            ? t.arena.roundLoss
            : t.arena.roundDraw;
      const notes: string[] = [];
      if (showingRec.seoulStyleName) notes.push(`+${showingRec.seoulStyleBonus} ${showingRec.seoulStyleName}`);
      if (showingRec.seoulAbilityBonus > 0) notes.push(`+${showingRec.seoulAbilityBonus} ${t.abilities[showingRec.seoulCard.ability].name}`);
      if (showingRec.seoulSynergyId) notes.push(`+${showingRec.seoulSynergyBonus} ${t.synergies[showingRec.seoulSynergyId].label}`);
      if (showingRec.seoulRoleBonus > 0) notes.push(`+${showingRec.seoulRoleBonus} Role`);
      if (showingRec.seoulCarryBonus > 0) notes.push(`+${showingRec.seoulCarryBonus} Momentum`);
      if (showingRec.roarUsed) notes.push(`+4 Roar`);
      if (showingRec.switchUsed) notes.push(`🔄 ${t.arena.switchBtn}`);
      if (showingRec.shieldTriggered) notes.push(t.arena.shieldProc);
      if (showingRec.nextCarryGranted > 0 && !m.finished) {
        notes.push(fmt(t.arena.carryGranted, { n: showingRec.nextCarryGranted }));
      }
      bannerHtml = `
        <div class="cl-clash-banner is-${showingRec.winner}">
          <div class="cl-clash-stat">${escapeHtml(t.stats[showingRec.stat].full)} (${escapeHtml(t.stats[showingRec.stat].short)})</div>
          <div class="cl-clash-nums">
            <span class="${showingRec.winner === "seoul" ? "is-hi" : ""}">${showingRec.seoulTotal}</span>
            <em>${escapeHtml(t.arena.vs)}</em>
            <span class="${showingRec.winner === "rival" ? "is-hi" : ""}">${showingRec.rivalTotal}</span>
          </div>
          <p class="cl-clash-verdict">${escapeHtml(verdict)}</p>
          ${notes.length ? `<p class="cl-clash-bonuses">${escapeHtml(notes.join(" · "))}</p>` : ""}
          <button type="button" class="cl-btn-primary" data-next-round>
            ${escapeHtml(m.finished ? t.arena.seeResult : t.arena.nextRound)} →
          </button>
        </div>
      `;
    } else {
      const titleText = isAttackTurn
        ? t.arena.yourTurnTitle
        : switchArmed
          ? t.arena.switchArmed
          : fmt(t.arena.counterTurnTitle, { stat: t.stats[m.pendingRivalStat!].full.toUpperCase() });
      const subText = isAttackTurn
        ? t.arena.chooseStatPrompt
        : switchArmed
          ? t.arena.switchHint
          : fmt(t.arena.counterTurnSub, { name: opp.name, stat: t.stats[m.pendingRivalStat!].full });
      const roarLabel = !m.roarAvailable ? t.arena.roarUsed : roarArmed ? t.arena.roarArmed : t.arena.roarBtn;
      const scoutLabel = !m.scoutAvailable ? t.arena.scoutUsed : t.arena.scoutBtn;
      const switchLabel = !m.switchAvailable ? t.arena.switchUsed : switchArmed ? t.arena.switchArmed : t.arena.switchBtn;
      bannerHtml = `
        <div class="cl-turn-banner ${isAttackTurn || switchArmed ? "is-seoul" : "is-rival"}">
          <div>
            <strong>${escapeHtml(titleText)}</strong>
            <p>${escapeHtml(subText)}</p>
            ${m.seoulCarryBonus > 0 ? `<span class="cl-carry-pill">⚡ ${escapeHtml(fmt(t.arena.carryActive, { n: m.seoulCarryBonus }))}</span>` : ""}
          </div>
          <div class="cl-tactic-btns">
            ${
              isCounterTurn && !switchArmed
                ? `<button type="button" class="cl-btn-primary" data-play-counter>${escapeHtml(t.arena.playCounterBtn)}</button>`
                : ""
            }
            ${
              isCounterTurn
                ? `<button type="button" class="cl-roar-btn ${switchArmed ? "is-armed" : ""}" data-toggle-switch ${!m.switchAvailable ? "disabled" : ""}>🔄 ${escapeHtml(switchLabel)}</button>`
                : ""
            }
            <button type="button" class="cl-roar-btn ${roarArmed ? "is-armed" : ""}" data-toggle-roar ${!m.roarAvailable ? "disabled" : ""}>
              🦁 ${escapeHtml(roarLabel)}
            </button>
            ${
              isAttackTurn
                ? `<button type="button" class="cl-btn-ghost" data-use-scout ${!m.scoutAvailable ? "disabled" : ""}>👁 ${escapeHtml(scoutLabel)}</button>`
                : ""
            }
          </div>
        </div>
      `;
    }

    // Fanned TCG Hand Tray at the bottom of the battle mat!
    const handTrayHtml = !showingRec
      ? `
        <div class="cl-hand-tray">
          <div class="cl-hand-tray-head">
            <strong>${escapeHtml(fmt(t.arena.yourHand, { n: m.seoulHand.length }))}</strong>
            <span>${escapeHtml(fmt(t.arena.drawPile, { n: m.seoulDrawPile.length }))}</span>
          </div>
          <div class="cl-hand-cards">
            ${m.seoulHand
              .map((card, idx) => {
                const selected = idx === clampedIdx;
                const focusStat: StatKey =
                  isCounterTurn && m.pendingRivalStat
                    ? m.pendingRivalStat
                    : [...STAT_KEYS].sort(
                        (a, b) =>
                          previewCardStat(card, b, { carry: m.seoulCarryBonus }).total -
                          previewCardStat(card, a, { carry: m.seoulCarryBonus }).total,
                      )[0];
                const statVal = previewCardStat(card, focusStat, { roar: roarArmed && selected, carry: m.seoulCarryBonus }).total;
                return `
                  <button
                    type="button"
                    class="cl-hand-card cl-tier-${card.color} cl-finish-${card.finish} ${selected ? "is-selected" : ""}"
                    data-select-hand="${idx}"
                    aria-pressed="${selected}"
                  >
                    <div class="cl-holo-foil" aria-hidden="true"></div>
                    <span class="cl-hc-top">
                      <em class="cl-fp-${card.finish}">${escapeHtml(t.finishes[card.finish].short)}</em>
                      <strong>${card.ovr}</strong>
                    </span>
                    <img src="${artUrl(card.artPath)}" alt="${escapeHtml(card.name)}" width="74" height="84" />
                    <span class="cl-hc-name">${escapeHtml(card.name)}</span>
                    <span class="cl-hc-stat ${isCounterTurn ? "is-counter-val" : ""}">
                      ${escapeHtml(t.stats[focusStat].short)} <b>${statVal}</b>
                    </span>
                    <span class="cl-hc-ab">✦ ${escapeHtml(t.abilities[card.ability].name)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      `
      : "";

    viewDuel.innerHTML = `
      <div class="cl-arena">
        <div class="cl-scoreboard">
          <div class="cl-sb-side">
            <img src="${artUrl("leoul-ready.webp")}" alt="" width="44" height="54" />
            <span>Seoul E-Land</span>
            <strong>${m.seoulScore}</strong>
          </div>
          <div class="cl-sb-mid">
            <span class="cl-round-label">${escapeHtml(fmt(t.arena.roundOf, { r: showingRec ? showingRec.round : m.round }))}</span>
            <div class="cl-pips">${pips}</div>
          </div>
          <div class="cl-sb-side is-right">
            <strong>${m.rivalScore}</strong>
            <span>${escapeHtml(opp.name)}</span>
            <img src="${artUrl(`h2h/mascot-heads/${m.rival}.webp`)}" alt="" width="44" height="44" />
          </div>
        </div>

        ${
          m.activeSynergies.length
            ? `<div class="cl-syn-strip is-arena">${m.activeSynergies.map((s) => `<span class="cl-syn-pill">⚡ ${escapeHtml(t.synergies[s].label)} (+2)</span>`).join("")}</div>`
            : ""
        }

        ${bannerHtml}

        <div class="cl-duel-stage cl-pitch-mat">
          ${renderTcgCard(activeHandCard, {
            side: "seoul",
            interactive: isAttackTurn || (isCounterTurn && switchArmed),
            highlightStat: calledStat,
            roarActive: showingRec ? showingRec.roarUsed : roarArmed,
            carryBonus: showingRec ? showingRec.seoulCarryBonus : m.seoulCarryBonus,
            activeSynergies: m.activeSynergies,
            roundOutcome: showingRec,
          })}
          <div class="cl-vs-badge">${escapeHtml(t.arena.vs)}</div>
          ${renderTcgCard(rivalDisplayCard, {
            side: "rival",
            hidden: !rivalRevealed,
            interactive: false,
            highlightStat: calledStat,
            roundOutcome: showingRec,
          })}
        </div>

        ${handTrayHtml}

        <div class="cl-arena-foot">
          <span>${escapeHtml(t.arena.keysHint)}</span>
          <button type="button" class="cl-btn-ghost" data-back-lobby>${escapeHtml(t.arena.quitDuel)}</button>
        </div>
      </div>
    `;
  }

  /** Render the 61-Card Holographic Binder with Era Legends & Finish Showcase! */
  function renderAlbumView(): void {
    const ids = allCardIds();
    const counts = countByFinish(save.collection);
    const holoCount = counts.holo + counts.hyper + counts.secret;
    const hyperCount = counts.hyper + counts.secret;

    const filtered = ids.filter((id) => {
      const entry = save.collection[id];
      const tpl = TEMPLATE_BY_ID[id];
      if (albumFilter === "legends") return tpl.kind === "legend";
      if (albumFilter === "supporters") return tpl.kind === "supporter";
      if (albumFilter === "holo") return Boolean(entry && FINISH_RANK[entry.finish] >= FINISH_RANK.holo);
      if (albumFilter === "squad") return tpl.kind === "player";
      if (albumFilter === "rivals") return tpl.kind === "rival";
      if (albumFilter === "missing") return !entry;
      return true;
    });

    // Order Legends -> Coach & Supporters -> 2026 Squad -> K2 Mascots
    filtered.sort((a, b) => {
      const ta = TEMPLATE_BY_ID[a];
      const tb = TEMPLATE_BY_ID[b];
      const kindOrder = (k: string) => (k === "legend" ? 0 : k === "supporter" ? 1 : k === "player" ? 2 : 3);
      const oa = Boolean(save.collection[a]);
      const ob = Boolean(save.collection[b]);
      return kindOrder(ta.kind) - kindOrder(tb.kind) || Number(ob) - Number(oa) || tb.baseOvr - ta.baseOvr;
    });

    const ownedTotal = Object.keys(save.collection).length;
    const pct = Math.round((ownedTotal / ids.length) * 100);
    const filters: { id: typeof albumFilter; label: string }[] = [
      { id: "all", label: t.albumView.all },
      { id: "legends", label: t.albumView.legends },
      { id: "supporters", label: t.albumView.supporters },
      { id: "holo", label: `${t.albumView.holoPlus} (${holoCount})` },
      { id: "squad", label: t.albumView.squad },
      { id: "rivals", label: t.albumView.rivals },
      { id: "missing", label: `${t.albumView.missing} (${ids.length - ownedTotal})` },
    ];

    const gridHtml = filtered
      .map((id) => {
        const entry = save.collection[id];
        const tpl = TEMPLATE_BY_ID[id];
        if (!entry) {
          return `
            <button type="button" class="cl-binder-slot is-locked ${tpl.kind === "legend" ? "is-legend-locked" : ""}" data-inspect-locked="${id}">
              <span class="cl-slot-fin">${tpl.kind === "legend" ? "HYPER" : "?"}</span>
              <img src="${artUrl(tpl.artPath)}" alt="" width="86" height="96" loading="lazy" />
              <b>${tpl.kind === "legend" ? escapeHtml(tpl.era?.split("·")[0]?.trim() ?? "LEGEND") : "???"}</b>
              <small>${escapeHtml(tpl.sublabel)}</small>
            </button>
          `;
        }
        const card = instantiateCard(id, entry.finish);
        return `
          <button
            type="button"
            class="cl-binder-slot cl-card-3d cl-tier-${card.color} cl-finish-${card.finish} is-owned"
            data-holo-card
            data-inspect-card="${id}"
            data-inspect-finish="${card.finish}"
          >
            <div class="cl-holo-foil" aria-hidden="true"></div>
            <div class="cl-holo-glare" aria-hidden="true"></div>
            <span class="cl-slot-fin cl-fp-${card.finish}">${escapeHtml(t.finishes[card.finish].short)}</span>
            <span class="cl-slot-ovr">${card.ovr}</span>
            <img src="${artUrl(card.artPath)}" alt="${escapeHtml(card.name)}" width="86" height="96" loading="lazy" />
            <b>${escapeHtml(card.name)}</b>
            <small>${escapeHtml(card.era ? card.era.split("·")[0].trim() : card.sublabel)}</small>
          </button>
        `;
      })
      .join("");

    viewAlbum.innerHTML = `
      <div class="cl-album">
        <div class="cl-album-head">
          <div class="cl-album-title-row">
            <div>
              <h2>${escapeHtml(t.albumView.heading)}</h2>
              <p>${escapeHtml(fmt(t.albumView.progress, { owned: ownedTotal, total: ids.length }))} · <strong>${escapeHtml(fmt(t.albumView.holoProgress, { holo: holoCount, hyper: hyperCount }))}</strong></p>
            </div>
          </div>
          <div class="cl-album-bar"><i style="width:${pct}%"></i></div>
        </div>
        <div class="cl-filter-row">
          ${filters
            .map(
              (f) =>
                `<button type="button" class="cl-filter-btn ${albumFilter === f.id ? "is-active" : ""}" data-album-filter="${f.id}">${escapeHtml(f.label)}</button>`,
            )
            .join("")}
        </div>
        <div class="cl-album-grid">${gridHtml}</div>
      </div>
    `;
  }

  function renderModal(): void {
    if (!modalCard && !modalLockedId) {
      modalEl.hidden = true;
      return;
    }
    if (modalCard) {
      const entry = save.collection[modalCard.templateId];
      const bio =
        modalCard.bio?.[locale] ??
        (modalCard.kind === "rival" && modalCard.slug ? OPPONENTS[modalCard.slug].fact[locale] : "");
      modalBody.innerHTML = `
        <p class="cl-modal-tip">✨ ${escapeHtml(t.packsView.tiltTip)}</p>
        ${renderTcgCard(modalCard, { side: modalCard.kind === "rival" ? "rival" : "seoul" })}
        <div class="cl-modal-meta">
          <p class="cl-modal-perk"><strong>${escapeHtml(t.finishes[modalCard.finish].label)}:</strong> ${escapeHtml(t.finishes[modalCard.finish].perk)}</p>
          ${bio ? `<p class="cl-modal-lore">${escapeHtml(bio)}</p>` : ""}
          ${entry ? `<p class="cl-modal-copies">${escapeHtml(fmt(t.albumView.copiesLabel, { n: entry.copies }))}</p>` : ""}
        </div>
      `;
    } else if (modalLockedId) {
      const tpl = TEMPLATE_BY_ID[modalLockedId];
      const hint =
        tpl.kind === "legend"
          ? t.albumView.legendUnlockHint
          : tpl.kind === "rival"
            ? t.albumView.rivalUnlockHint
            : t.albumView.lockedCard;
      modalBody.innerHTML = `
        <div class="cl-modal-locked">
          <img src="${artUrl(tpl.artPath)}" alt="" width="136" height="150" />
          <h3>${tpl.kind === "legend" ? escapeHtml(tpl.era ?? "???") : "???"}</h3>
          <p>${escapeHtml(tpl.sublabel)}</p>
          <p>${escapeHtml(hint)}</p>
        </div>
      `;
    }
    modalEl.hidden = false;
  }

  function renderAll(): void {
    syncHud();
    renderTabs();
    if (activeTab === "packs") renderPacksView();
    else if (activeTab === "duel") renderDuelView();
    else renderAlbumView();
    renderModal();
  }

  /** Complete tearing open the staged mystery pack! */
  function completePackRip(): void {
    if (!stagedPackTier || packPhase === "reveal") return;
    if (save.packs[stagedPackTier] <= 0) {
      packPhase = "shop";
      renderAll();
      return;
    }
    packPhase = "ripping";
    ripProgress = 1;
    audio.packTear();
    burstConfetti("rip");
    renderPacksView();

    const tier = stagedPackTier;
    window.setTimeout(() => {
      activePulls = ripMysteryPack(save, tier, Date.now());
      persistSave(save);
      revealedCount = 0;
      packPhase = "reveal";
      ripProgress = 0;
      renderAll();
      if (activePulls.length > 0) {
        flipNextCard();
      }
    }, 340);
  }

  function flipNextCard(): void {
    if (packPhase !== "reveal" || revealedCount >= activePulls.length) return;
    const pull = activePulls[revealedCount];
    revealedCount++;
    audio.revealByFinish(pull.finish);
    if (pull.finish !== "base") burstConfetti(pull.finish);
    renderPacksView();
  }

  function revealAllCards(): void {
    if (packPhase !== "reveal") return;
    revealedCount = activePulls.length;
    const topPull = activePulls[activePulls.length - 1];
    if (topPull) {
      audio.revealByFinish(topPull.finish);
      if (topPull.finish !== "base") burstConfetti(topPull.finish);
    }
    renderPacksView();
  }

  function kickoffMatch(): void {
    if (save.deck.length !== DECK_SIZE) return;
    unlockAudio();
    audio.whistle();
    match = startMatch(save, selectedRival, Date.now());
    prepareTurn(match);
    selectedHandIndex = 0;
    lastRound = null;
    lastReward = null;
    roarArmed = false;
    switchArmed = false;
    editingDeck = false;
    renderAll();
  }

  function commitCardPlay(stat: StatKey | null): void {
    if (!match || match.finished || lastRound) return;
    const usedRoar = roarArmed && match.roarAvailable;
    const usedSwitch = switchArmed && match.switchAvailable && match.initiative === "rival";
    roarArmed = false;
    switchArmed = false;
    if (usedRoar) audio.roarBoost();
    else audio.cardPlay();

    const rec = playHandCard(match, selectedHandIndex, stat, usedRoar, usedSwitch);
    lastRound = rec;
    selectedHandIndex = 0;
    if (rec.winner === "seoul") {
      audio.clashWin();
      burstConfetti("win");
    } else if (rec.winner === "rival") audio.clashLose();
    else audio.clashDraw();

    if (match.finished) {
      lastReward = applyMatchOutcome(save, match);
      persistSave(save);
    }
    renderAll();
  }

  function advanceRound(): void {
    if (!match || !lastRound) return;
    audio.cardFlip();
    lastRound = null;
    if (match.finished) {
      if (match.winner === "seoul") audio.goal();
      else if (match.winner === "rival") audio.miss();
      else audio.whistle();
    }
    renderAll();
  }

  // Interactive 3D Holographic Card Tilt Listener (mouse + touch)
  root.addEventListener("pointermove", (ev) => {
    const card = (ev.target as HTMLElement | null)?.closest<HTMLElement>("[data-holo-card]");
    if (card) {
      const r = card.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
      const py = Math.max(0, Math.min(1, (ev.clientY - r.top) / Math.max(1, r.height)));
      const rx = (0.5 - py) * 20;
      const ry = (px - 0.5) * 24;
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      card.style.setProperty("--hyp", `${Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 2).toFixed(2)}`);
      card.classList.add("is-tilting");
    }

    // Handle active drag across the booster pack tear strip!
    if (isDraggingTear && packPhase === "sealed") {
      const strip = root.querySelector<HTMLElement>("[data-tear-strip]");
      if (strip) {
        const r = strip.getBoundingClientRect();
        const prog = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
        if (prog > ripProgress) {
          ripProgress = prog;
          const packEl = root.querySelector<HTMLElement>("[data-booster-pack]");
          const fill = strip.querySelector<HTMLElement>(".cl-tear-fill");
          const knob = strip.querySelector<HTMLElement>(".cl-tear-knob");
          if (packEl) packEl.style.setProperty("--rip", String(ripProgress));
          if (fill) fill.style.width = `${Math.round(ripProgress * 100)}%`;
          if (knob) knob.style.left = `${Math.max(4, Math.min(92, Math.round(ripProgress * 100)))}%`;
          if (ripProgress - lastTearTick >= 0.14) {
            lastTearTick = ripProgress;
            audio.tearTick(ripProgress);
          }
          if (ripProgress >= 0.82) {
            isDraggingTear = false;
            completePackRip();
          }
        }
      }
    }
  });

  root.addEventListener("pointerout", (ev) => {
    const card = (ev.target as HTMLElement | null)?.closest<HTMLElement>("[data-holo-card]");
    if (card && !card.contains(ev.relatedTarget as Node | null)) {
      card.classList.remove("is-tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    }
  });

  root.addEventListener("pointerdown", (ev) => {
    const strip = (ev.target as HTMLElement | null)?.closest<HTMLElement>("[data-tear-strip]");
    if (strip && packPhase === "sealed") {
      ev.preventDefault();
      unlockAudio();
      isDraggingTear = true;
      lastTearTick = 0;
      const r = strip.getBoundingClientRect();
      ripProgress = Math.max(0.08, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
      audio.tearTick(ripProgress);
    }
  });

  window.addEventListener("pointerup", () => {
    if (!isDraggingTear) return;
    isDraggingTear = false;
    if (packPhase === "sealed") {
      // Friendly click/tap fallback: even a short drag/tap rips open cleanly!
      completePackRip();
    }
  });

  // Main click delegation
  root.addEventListener("click", (ev) => {
    const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-cl-tab],[data-cl-music],[data-cl-mute],[data-stage-pack],[data-buy-pack],[data-instant-rip],[data-exit-rip],[data-flip-next],[data-reveal-all],[data-claim-daily],[data-select-rival],[data-deck-best],[data-deck-random],[data-deck-toggle],[data-toggle-card],[data-start-duel],[data-select-hand],[data-pick-stat],[data-play-counter],[data-toggle-roar],[data-toggle-switch],[data-use-scout],[data-next-round],[data-rematch],[data-back-lobby],[data-go-packs],[data-album-filter],[data-inspect-card],[data-inspect-locked],[data-cl-modal-close]",
    );
    if (!target) return;
    unlockAudio();

    if (target.dataset.clTab) {
      audio.click();
      activeTab = target.dataset.clTab as TabId;
      if (activeTab === "packs" && packPhase === "reveal") {
        packPhase = "shop";
      }
      renderAll();
      return;
    }
    if (target.hasAttribute("data-cl-music")) {
      audio.setMusicEnabled(!audio.musicEnabled);
      syncAudioButtons();
      return;
    }
    if (target.hasAttribute("data-cl-mute")) {
      audio.setMuted(!audio.muted);
      syncAudioButtons();
      return;
    }
    if (target.dataset.stagePack) {
      const tier = target.dataset.stagePack as PackTier;
      if (save.packs[tier] > 0) {
        audio.cardFlip();
        stagedPackTier = tier;
        packPhase = "sealed";
        ripProgress = 0;
        activePulls = [];
        revealedCount = 0;
        activeTab = "packs";
        renderAll();
      }
      return;
    }
    if (target.dataset.buyPack) {
      const tier = target.dataset.buyPack as PackTier;
      if (buyPack(save, tier)) {
        persistSave(save);
        audio.card();
        stagedPackTier = tier;
        packPhase = "sealed";
        ripProgress = 0;
        activePulls = [];
        revealedCount = 0;
        renderAll();
      }
      return;
    }
    if (target.hasAttribute("data-instant-rip")) {
      completePackRip();
      return;
    }
    if (target.hasAttribute("data-exit-rip")) {
      audio.click();
      packPhase = "shop";
      stagedPackTier = null;
      activePulls = [];
      revealedCount = 0;
      renderAll();
      return;
    }
    if (target.hasAttribute("data-flip-next")) {
      flipNextCard();
      return;
    }
    if (target.hasAttribute("data-reveal-all")) {
      revealAllCards();
      return;
    }
    if (target.hasAttribute("data-claim-daily")) {
      if (claimDailyPack(save, localDateYmd())) {
        persistSave(save);
        audio.card();
        stagedPackTier = "mystery";
        packPhase = "sealed";
        ripProgress = 0;
        showToast(fmt(t.arena.rewardPack, { pack: t.packNames.mystery }));
        renderAll();
      }
      return;
    }
    if (target.dataset.selectRival) {
      audio.click();
      selectedRival = target.dataset.selectRival as OpponentSlug;
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-deck-best")) {
      audio.click();
      save.deck = bestOwnedDeck(save.collection);
      persistSave(save);
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-deck-random")) {
      audio.cardFlip();
      const pool = Object.keys(save.collection).filter((id) => Boolean(TEMPLATE_BY_ID[id]));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      save.deck = pool.slice(0, DECK_SIZE);
      persistSave(save);
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-deck-toggle")) {
      audio.click();
      editingDeck = !editingDeck;
      renderDuelView();
      return;
    }
    if (target.dataset.toggleCard) {
      const id = target.dataset.toggleCard;
      if (save.deck.includes(id)) {
        save.deck = save.deck.filter((x) => x !== id);
      } else if (save.deck.length < DECK_SIZE) {
        save.deck = [...save.deck, id];
      } else {
        save.deck = [...save.deck.slice(1), id];
      }
      audio.click();
      persistSave(save);
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-start-duel") || target.hasAttribute("data-rematch")) {
      kickoffMatch();
      return;
    }
    if (target.dataset.selectHand !== undefined && match && !lastRound) {
      audio.cardFlip();
      selectedHandIndex = Number(target.dataset.selectHand);
      renderDuelView();
      return;
    }
    if (target.dataset.pickStat && match && !match.finished && !lastRound && (match.initiative === "seoul" || switchArmed)) {
      commitCardPlay(target.dataset.pickStat as StatKey);
      return;
    }
    if (target.hasAttribute("data-play-counter") && match && !match.finished && !lastRound && match.initiative === "rival") {
      commitCardPlay(match.pendingRivalStat);
      return;
    }
    if (target.hasAttribute("data-toggle-switch") && match && match.switchAvailable && match.initiative === "rival") {
      audio.card();
      switchArmed = !switchArmed;
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-toggle-roar") && match && match.roarAvailable) {
      audio.click();
      roarArmed = !roarArmed;
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-use-scout") && match && match.scoutAvailable) {
      if (useTacticalScout(match)) {
        audio.card();
        renderDuelView();
      }
      return;
    }
    if (target.hasAttribute("data-next-round")) {
      advanceRound();
      return;
    }
    if (target.hasAttribute("data-back-lobby")) {
      audio.click();
      match = null;
      lastRound = null;
      lastReward = null;
      roarArmed = false;
      renderAll();
      return;
    }
    if (target.hasAttribute("data-go-packs")) {
      audio.click();
      match = null;
      lastRound = null;
      const nextTier = PACK_TIERS.find((pt) => save.packs[pt] > 0) ?? null;
      stagedPackTier = nextTier;
      packPhase = nextTier ? "sealed" : "shop";
      ripProgress = 0;
      activeTab = "packs";
      renderAll();
      return;
    }
    if (target.dataset.albumFilter) {
      audio.click();
      albumFilter = target.dataset.albumFilter as typeof albumFilter;
      renderAlbumView();
      return;
    }
    if (target.dataset.inspectCard) {
      const id = target.dataset.inspectCard;
      const fin = (target.dataset.inspectFinish as CardFinish | undefined) ?? save.collection[id]?.finish ?? "base";
      audio.cardFlip();
      modalCard = instantiateCard(id, fin);
      modalLockedId = null;
      renderModal();
      return;
    }
    if (target.dataset.inspectLocked) {
      audio.click();
      modalCard = null;
      modalLockedId = target.dataset.inspectLocked;
      renderModal();
      return;
    }
    if (target.hasAttribute("data-cl-modal-close")) {
      modalCard = null;
      modalLockedId = null;
      renderModal();
    }
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
    if (ev.key === "Escape" && (modalCard || modalLockedId)) {
      modalCard = null;
      modalLockedId = null;
      renderModal();
      return;
    }
    if (ev.key.toLowerCase() === "m") {
      audio.setMuted(!audio.muted);
      syncAudioButtons();
      return;
    }
    if (activeTab === "packs" && (ev.key === " " || ev.key === "Enter")) {
      if (packPhase === "sealed") {
        ev.preventDefault();
        unlockAudio();
        completePackRip();
        return;
      }
      if (packPhase === "reveal" && revealedCount < activePulls.length) {
        ev.preventDefault();
        unlockAudio();
        flipNextCard();
        return;
      }
    }
    if (activeTab !== "duel" || !match) return;
    if (lastRound && (ev.key === " " || ev.key === "Enter")) {
      ev.preventDefault();
      advanceRound();
      return;
    }
    if (!lastRound && !match.finished) {
      if (ev.key.toLowerCase() === "b" && match.roarAvailable) {
        roarArmed = !roarArmed;
        renderDuelView();
        return;
      }
      if (match.initiative === "seoul") {
        const digit = Number(ev.key);
        if (digit >= 1 && digit <= 6) {
          ev.preventDefault();
          unlockAudio();
          commitCardPlay(STAT_KEYS[digit - 1]);
        }
      } else if (ev.key === " " || ev.key === "Enter") {
        ev.preventDefault();
        unlockAudio();
        commitCardPlay(match.pendingRivalStat);
      }
    }
  });

  document.addEventListener("visibilitychange", () => audio.suspend(document.hidden));

  syncAudioButtons();
  renderAll();
  if (autoClaimed.length) {
    showToast(`+${autoClaimed.length} ${t.packsView.arcadeTitle}`);
  }
}

for (const el of document.querySelectorAll<HTMLElement>("[data-clash-root]")) {
  mountClash(el);
}
