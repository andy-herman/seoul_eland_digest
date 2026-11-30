import { AI_TIER, OPPONENT_SLUGS, OPPONENTS, type OpponentSlug } from "../h2h/data";
import { COMMENTS_PER_PACK, READS_PER_PACK, loadEngagement } from "../lib/fanRewards";
import { koTeam } from "../lib/teamNamesKo";
import { ClashAudio } from "./audio";
import {
  ALL_TEMPLATES,
  CROSS_GAMES,
  DECK_SIZE,
  FINISH_RANK,
  GOAL_THRESHOLD,
  PACK_COST,
  PACK_TIERS,
  PITY_THRESHOLD,
  TEMPLATE_BY_ID,
  TOTAL_ROUNDS,
  TURN_MINUTES,
  allCardIds,
  applyMatchOutcome,
  attackWithLane,
  bestOwnedDeck,
  buildRivalTcgDeck,
  buyPack,
  cardDisplayBio,
  cardDisplayEra,
  cardDisplayName,
  cardDisplaySub,
  castSpellFromHand,
  claimDailyPack,
  computeDeckSynergies,
  countByFinish,
  decodeDeckCode,
  deployUnitFromHand,
  encodeDeckCode,
  endTurn,
  getOppSide,
  getSide,
  instantiateCard,
  localDateYmd,
  ownedCardList,
  ripMysteryPack,
  runAiTurn,
  sanitizeSave,
  startTcgMatch,
  syncCrossGameRewards,
  totalPacks,
  type BoardUnit,
  type CardFinish,
  type ClashCard,
  type ClashSave,
  type MatchReward,
  type PackPull,
  type PackTier,
  type SideId,
  type TcgMatchState,
} from "./engine";
import { CLASH_STRINGS, type Locale } from "./i18n";
import {
  COUNTRY_OPTIONS,
  buildUserDataExport,
  createOnlineRoom,
  defaultLangForCountry,
  deleteMyAccount,
  fetchLeaderboard,
  fetchOnlineRoom,
  isCloudConfigured,
  joinOnlineRoom,
  loadSavedAccount,
  pushCloudProfile,
  saveAccountLocal,
  signInAccount,
  signUpAccount,
  syncOnlineRoomState,
  updateAccountPreferences,
  type LeaderboardRow,
  type OnlineConfig,
  type PreferredLang,
  type SupporterAccount,
} from "./online";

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
  } catch {}
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] ?? ch));
}

function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function mountClash(root: HTMLElement): void {
  const locale: Locale = root.dataset.locale === "ko" ? "ko" : root.dataset.locale === "pt" ? "pt" : "en";
  const t = CLASH_STRINGS[locale];
  const playBase = root.dataset.playBase ?? "/play/";
  const cName = (c: { name: string; korean: string }) => cardDisplayName(c, locale);
  const cSub = (c: { name: string; korean: string; sublabel: string; sublabelKo?: string }) => cardDisplaySub(c, locale);
  const cEra = (c: { era?: string; eraKo?: string }) => cardDisplayEra(c, locale);
  const cBio = (c: { bio?: { en: string; pt: string; ko?: string } }) => cardDisplayBio(c, locale);
  const oppDisplayName = (slug: OpponentSlug) => (locale === "ko" ? OPPONENTS[slug].korean : OPPONENTS[slug].name);
  const oppDisplayClub = (slug: OpponentSlug) => (locale === "ko" ? koTeam(OPPONENTS[slug].club, "full") : OPPONENTS[slug].club);
  const spellChip = locale === "ko" ? "✨ 스펠" : "✨ SPELL";
  const gearChip = locale === "ko" ? "🎒 아이템" : "🎒 GEAR";
  const onlineCfg: OnlineConfig = {
    supabaseUrl: root.dataset.supabaseUrl ?? "",
    supabaseAnonKey: root.dataset.supabaseKey ?? "",
  };
  const audio = new ClashAudio(root.dataset.song ?? "");

  let save = loadSave();
  let account: SupporterAccount | null = loadSavedAccount();

  const autoClaimed = syncCrossGameRewards(save, (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  });
  if (autoClaimed.length) persistSave(save);

  type TabId = "packs" | "duel" | "pvp" | "album";
  let activeTab: TabId = totalPacks(save) > 0 ? "packs" : "duel";

  // Pack stage state
  let stagedPackTier: PackTier | null =
    save.packs["hyper-vault"] > 0 ? "hyper-vault" : save.packs["holo-box"] > 0 ? "holo-box" : save.packs.mystery > 0 ? "mystery" : null;
  let packPhase: "shop" | "sealed" | "ripping" | "reveal" = stagedPackTier ? "sealed" : "shop";
  let ripProgress = 0;
  let activePulls: PackPull[] = [];
  let revealedCount = 0;
  let isDraggingTear = false;
  let lastTearTick = 0;

  // TCG Match state
  let selectedRival: OpponentSlug = OPPONENT_SLUGS.find((s) => !save.beaten.includes(s)) ?? "busan-ipark";
  let editingDeck = false;
  let match: TcgMatchState | null = null;
  let selectedHandIdx: number | null = null;
  let lastReward: MatchReward | null = null;
  let isNewGoalRecord = false;
  let passHandoff: SideId | null = null; // For Local 2P Pass-and-Play privacy screen

  // Online PvP & Leaderboard state
  let leaderboard: LeaderboardRow[] = [];
  let activeRoomCode: string | null = null;
  let myOnlineSide: SideId = "p1";
  let waitingRoomCode: string | null = null;
  let pvpPollTimer: number | null = null;
  let pvpNotice = "";
  let deckCodeCopied = false;

  // Account & Card Modal state
  let showAccountModal = false;
  let authMode: "signup" | "signin" = "signup";
  let authError = "";
  let authNotice = "";
  let confirmingDelete = false;
  let albumFilter: "all" | "legends" | "supporters" | "items" | "holo" | "squad" | "away" | "rivals" | "missing" = "all";
  let modalCard: ClashCard | null = null;
  let modalLockedId: string | null = null;
  let audioStarted = false;

  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const hudCoins = q<HTMLElement>("[data-cl-coins]");
  const hudGoals = q<HTMLElement>("[data-cl-goals]");
  const hudRecord = q<HTMLElement>("[data-cl-record]");
  const hudBinder = q<HTMLElement>("[data-cl-binder]");
  const packsBadge = q<HTMLElement>("[data-cl-packs-badge]");
  const accountBtn = q<HTMLButtonElement>("[data-cl-account-btn]");
  const musicBtn = q<HTMLButtonElement>("[data-cl-music]");
  const muteBtn = q<HTMLButtonElement>("[data-cl-mute]");
  const toastEl = q<HTMLElement>("[data-cl-toast]");
  const fxCanvas = root.querySelector<HTMLCanvasElement>("[data-cl-fx]");
  const viewPacks = q<HTMLElement>('[data-cl-view="packs"]');
  const viewDuel = q<HTMLElement>('[data-cl-view="duel"]');
  const viewPvp = q<HTMLElement>('[data-cl-view="pvp"]');
  const viewAlbum = q<HTMLElement>('[data-cl-view="album"]');
  const modalEl = q<HTMLElement>("[data-cl-modal]");
  const modalBody = q<HTMLElement>("[data-cl-modal-body]");

  const artUrl = (rel: string) => `${playBase}${rel}`;

  let toastTimer: number | null = null;
  function showToast(msg: string): void {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 3600);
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
    muteBtn.textContent = audio.muted ? "🔇" : "🔊";
  }

  // Foil Confetti Particle Burst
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
  }
  const fxBits: ConfettiBit[] = [];
  let fxRunning = false;

  function burstConfetti(kind: "rip" | "foil" | "holo" | "hyper" | "secret" | "goal"): void {
    if (!fxCanvas) return;
    const rect = root.getBoundingClientRect();
    fxCanvas.width = Math.max(300, Math.round(rect.width));
    fxCanvas.height = Math.max(300, Math.round(rect.height));
    const cx = fxCanvas.width * 0.5;
    const cy = Math.min(fxCanvas.height * 0.34, 280);
    const palettes: Record<typeof kind, string[]> = {
      rip: ["#fde047", "#ffe38a", "#ffffff", "#38bdf8"],
      foil: ["#d4a872", "#fde68a", "#ffffff"],
      holo: ["#67e8f9", "#c084fc", "#fde047", "#4ade80"],
      hyper: ["#f472b6", "#fde047", "#67e8f9", "#c084fc", "#ffffff"],
      secret: ["#fde047", "#f59e0b", "#fffbeb", "#f472b6", "#67e8f9"],
      goal: ["#4ade80", "#fde047", "#ffffff", "#eb003b"],
    };
    const count = kind === "secret" ? 95 : kind === "hyper" ? 65 : kind === "goal" ? 50 : kind === "holo" ? 36 : 22;
    const colors = palettes[kind];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 140 + Math.random() * (kind === "secret" || kind === "hyper" || kind === "goal" ? 420 : 260);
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

  function syncAndPushProfile(): void {
    persistSave(save);
    if (account) void pushCloudProfile(onlineCfg, account, save);
  }

  async function refreshLeaderboard(): Promise<void> {
    leaderboard = await fetchLeaderboard(onlineCfg, account, save);
    if (activeTab === "pvp") renderPvpView();
    if (showAccountModal) renderModal();
  }

  function syncHud(): void {
    hudCoins.textContent = `${save.coins} 🪙`;
    hudGoals.textContent = `${save.totalGoals} ⚽`;
    hudRecord.textContent = `${save.wins}-${save.draws}-${save.losses}`;
    hudBinder.textContent = `${Object.keys(save.collection).length}/${ALL_TEMPLATES.length}`;
    const sealed = totalPacks(save);
    packsBadge.textContent = sealed > 0 ? String(sealed) : "";
    packsBadge.hidden = sealed === 0;
    accountBtn.textContent = account ? `👤 ${account.handle}` : `👤 ${t.hud.accountBtn}`;
    accountBtn.classList.toggle("is-signed-in", Boolean(account));
  }

  function renderTabs(): void {
    for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-cl-tab]")) {
      const tab = btn.dataset.clTab as TabId;
      btn.setAttribute("aria-selected", String(tab === activeTab));
      btn.classList.toggle("is-active", tab === activeTab);
    }
    viewPacks.hidden = activeTab !== "packs";
    viewDuel.hidden = activeTab !== "duel";
    viewPvp.hidden = activeTab !== "pvp";
    viewAlbum.hidden = activeTab !== "album";
  }

  /** Render a full 3D-tiltable Collectible TCG Card (shows ⚡ Cost, ⚔ ATK / 🛡 HP or ✨ SPELL, Keywords & Holographic Shader!). */
  function renderCollectibleCard(card: ClashCard, opts: { compact?: boolean; badgeHtml?: string } = {}): string {
    const finInfo = t.finishes[card.finish];
    const isSpell = card.cardType === "spell" && card.spellEffect;
    const kwBadges = card.keywords
      .map((kw) => `<span class="cl-kw-chip">${escapeHtml(t.keywords[kw].badge)}</span>`)
      .join("");
    const abilityText = isSpell
      ? `<strong>✨ ${escapeHtml(t.spells[card.spellEffect!].name)}:</strong> ${escapeHtml(t.spells[card.spellEffect!].desc)}`
      : card.keywords.length
        ? card.keywords.map((kw) => `<strong>${escapeHtml(t.keywords[kw].badge)}</strong> ${escapeHtml(t.keywords[kw].desc)}`).join(" · ")
        : "";
    const eraText = cEra(card);
    const eraChip = eraText ? `<span class="cl-era-tag">${escapeHtml(eraText)}</span>` : "";
    const serialChip = card.serial ? `<span class="cl-serial-tag">${escapeHtml(card.serial)}</span>` : "";

    return `
      <article
        class="cl-tcg-card cl-card-3d cl-tier-${card.color} cl-finish-${card.finish} ${isSpell ? "is-spell-card" : ""} ${opts.compact ? "is-compact" : ""}"
        data-holo-card
        style="--card-accent:${card.accent}"
      >
        <div class="cl-holo-foil" aria-hidden="true"></div>
        <div class="cl-holo-sparkle" aria-hidden="true"></div>
        <div class="cl-holo-glare" aria-hidden="true"></div>
        ${opts.badgeHtml ?? ""}

        <div class="cl-card-inner">
          <div class="cl-card-banner">
            <span class="cl-cost-orb">${card.cost}⚡</span>
            <span class="cl-finish-pill cl-fp-${card.finish}">${escapeHtml(finInfo.short)}</span>
            <span class="cl-role-pill">${escapeHtml(isSpell ? "SPELL" : t.roles[card.role])}</span>
            ${serialChip}
          </div>

          <div class="cl-fc-top">
            <div class="cl-fc-art">
              <img src="${artUrl(card.artPath)}" alt="${escapeHtml(cName(card))}" width="150" height="160" />
            </div>
          </div>

          <div class="cl-fc-nameplate">
            <h3>${escapeHtml(cName(card))}</h3>
            <p>${locale === "ko" ? escapeHtml(cSub(card)) : `${escapeHtml(card.korean)} · ${escapeHtml(cSub(card))}`}</p>
            ${eraChip}
          </div>

          ${
            isSpell
              ? `<div class="cl-spell-box">${abilityText}</div>`
              : `
                <div class="cl-tcg-stat-bar">
                  <span class="cl-stat-atk">⚔ ${card.atk}</span>
                  <span class="cl-kw-row">${kwBadges}</span>
                  <span class="cl-stat-hp">🛡 ${card.hp}</span>
                </div>
                ${!opts.compact && abilityText ? `<div class="cl-ability-bar">${abilityText}</div>` : ""}
              `
          }
        </div>
      </article>
    `;
  }

  /** TAB 1: Mystery Booster Shop, Interactive Rip Stage & Site Engagement Rewards! */
  function renderPacksView(): void {
    const today = localDateYmd();
    const dailyReady = save.lastDaily !== today;
    const engagement = loadEngagement();
    const readsMod = engagement.articlesRead.length % READS_PER_PACK;
    const commentsMod = engagement.totalComments % COMMENTS_PER_PACK;

    const pityLine =
      save.pityCounter >= PITY_THRESHOLD - 1
        ? `<span class="cl-pity-pill is-armed">${escapeHtml(t.packsView.pityArmed)}</span>`
        : `<span class="cl-pity-pill">${escapeHtml(fmt(t.packsView.pityTracker, { n: save.pityCounter }))}</span>`;

    // Stage A: Sealed Booster Ready to Rip
    if ((packPhase === "sealed" || packPhase === "ripping") && stagedPackTier) {
      const tier = stagedPackTier;
      const pct = Math.round(ripProgress * 100);
      const packCrest =
        tier === "hyper-vault"
          ? "clash/legends/joo-min-kyu-2015.webp"
          : tier === "holo-box"
            ? "clash/legends/leandro-2020.webp"
            : "clash/club/reporter-jo-aram.webp";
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
                <div class="cl-booster-badge">${escapeHtml(tier === "hyper-vault" ? "35% HYPER / SECRET" : tier === "holo-box" ? "ULTRA HOLO PACK" : "MYSTERY BOOSTER")}</div>
                <img class="cl-booster-art" src="${artUrl(packCrest)}" alt="" width="170" height="210" />
                <div class="cl-booster-title">
                  <small>SEOUL E-LAND TCG</small>
                  <strong>${escapeHtml(t.packNames[tier])}</strong>
                  <span>5 RANDOM CARDS · 69-CARD SET</span>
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

    // Stage B: Card-by-Card Walkout & 5-Card Reveal Showcase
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
      const latestBio = latest ? cBio(latest.card) : "";

      viewPacks.innerHTML = `
        <div class="cl-reveal-stage ${latest ? `cl-aura-${latest.finish}` : ""}">
          ${
            !allRevealed
              ? `
                ${latest ? `<div class="cl-walkout-banner cl-wb-${latest.finish}">${escapeHtml(t.walkoutBanners[latest.finish])}</div>` : ""}
                <div class="cl-walkout-grid">
                  <div class="cl-walkout-focus">
                    ${latest ? renderCollectibleCard(latest.card, { compact: false, badgeHtml: pullBadge(latest) }) : ""}
                    ${latestBio ? `<p class="cl-walkout-bio">${escapeHtml(latestBio)}</p>` : ""}
                  </div>
                  <div class="cl-walkout-stack-col">
                    <button type="button" class="cl-card-stack ${nextGlow}" data-flip-next>
                      <span class="cl-stack-count">${remaining}</span>
                      <img src="${artUrl("leoul-wave.webp")}" alt="" width="84" height="106" />
                      <strong>${escapeHtml(t.packsView.tapCardFlip.replace("{n}", String(remaining)))}</strong>
                      ${
                        nextPull && (nextPull.finish === "hyper" || nextPull.finish === "secret")
                          ? `<span class="cl-stack-spark">✦ ${nextPull.finish === "secret" ? "SECRET GRAIL!" : "HYPER PRISM!"} ✦</span>`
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
                            ${renderCollectibleCard(pull.card, { compact: true, badgeHtml: pullBadge(pull) })}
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

    // Stage C: Pack Shop + Site Reading/Comment Missions + Cross-Game Rewards
    const shopCards = PACK_TIERS.map((tier) => {
      const sealed = save.packs[tier];
      const cost = PACK_COST[tier];
      const canBuy = save.coins >= cost;
      const crest =
        tier === "hyper-vault"
          ? "clash/legends/joo-min-kyu-2015.webp"
          : tier === "holo-box"
            ? "clash/legends/leandro-2020.webp"
            : "clash/club/reporter-jo-aram.webp";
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
            ${sealed > 0 ? `<button type="button" class="cl-btn-primary" data-stage-pack="${tier}">✂ ${escapeHtml(fmt(t.packsView.ripBtn, { n: sealed }))}</button>` : ""}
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

    const articlesHref = locale === "ko" ? "/ko/articles" : locale === "pt" ? "/pt/articles" : "/articles";
    const mTitle = locale === "ko" ? "사이트 미션 (기사 읽고 댓글 달면 무료 팩!)" : locale === "pt" ? "Missões do Site (Leia & Comente por Pacotes!)" : "Site Missions (Read & Comment for Free Packs!)";
    const mReadCta = locale === "ko" ? "기사 읽으러 가기 →" : locale === "pt" ? "Ler Artigos →" : "Read Articles →";
    const mReadH = locale === "ko" ? "리뷰·기사 읽기" : locale === "pt" ? "Ler Artigos & Resumos" : "Read Digests & Articles";
    const mReadP = locale === "ko" ? "기사 1편 +15 🪙 · 3편 읽을 때마다 무료 미스터리 팩 +1" : locale === "pt" ? "+15 🪙 por artigo · +1 Pacote Misterioso a cada 3 leituras" : "+15 🪙 per article · +1 Free Mystery Pack every 3 reads";
    const mComH = locale === "ko" ? "서포터 댓글 남기기" : locale === "pt" ? "Comentar nos Artigos" : "Post Supporter Comments";
    const mComP = locale === "ko" ? "페이지당 +25 🪙 · 2개 댓글마다 무료 미스터리 팩 +1" : locale === "pt" ? "+25 🪙 por página · +1 Pacote Misterioso a cada 2 comentários" : "+25 🪙 per page · +1 Free Mystery Pack every 2 comments";
    const mTotH = locale === "ko" ? "사이트 활동 보상 누적" : locale === "pt" ? "Recompensas do Site" : "Site Engagement Earned";
    const mTotP = locale === "ko" ? "기사 읽기와 댓글로 모은 코인과 팩이 바로 지갑에 들어옵니다!" : locale === "pt" ? "Seus pontos e pacotes de leitura entram direto no seu baralho!" : "Points & packs earned across the site credit straight to your TCG wallet!";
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

        <div class="cl-missions-box">
          <div class="cl-missions-head">
            <h3>📖 ${mTitle}</h3>
            <a href="${articlesHref}" class="cl-btn-ghost">${mReadCta}</a>
          </div>
          <div class="cl-missions-grid">
            <div class="cl-mission-card">
              <strong>📖 ${mReadH}</strong>
              <p>${mReadP}</p>
              <div class="cl-mission-prog"><span>${readsMod}/${READS_PER_PACK} → 🎁</span><small>${engagement.articlesRead.length} total</small></div>
            </div>
            <div class="cl-mission-card">
              <strong>💬 ${mComH}</strong>
              <p>${mComP}</p>
              <div class="cl-mission-prog"><span>${commentsMod}/${COMMENTS_PER_PACK} → 🎁</span><small>${engagement.totalComments} total</small></div>
            </div>
            <div class="cl-mission-card">
              <strong>🪙 ${mTotH}</strong>
              <p>${mTotP}</p>
              <div class="cl-mission-prog"><span>+${engagement.pointsEarned} 🪙</span><small>+${engagement.packsEarned} ${locale === "ko" ? "팩" : "packs"}</small></div>
            </div>
          </div>
        </div>

        <div class="cl-cross-box">
          <h3>🎮 ${escapeHtml(t.packsView.arcadeTitle)}</h3>
          <p>${escapeHtml(t.packsView.arcadeDesc)}</p>
          <div class="cl-cross-grid">${crossHtml}</div>
        </div>
      </div>
    `;
  }

  /** Render one Pitch Lane Slot (either occupied by a BoardUnit or empty deployable turf). */
  function renderLaneSlot(
    m: TcgMatchState,
    sideId: SideId,
    lane: 0 | 1 | 2,
    unit: BoardUnit | null,
    opts: { canDeployHere: boolean; canAttackHere: boolean; oppHasWall: boolean },
  ): string {
    const laneName = t.arena.laneNames[lane];
    if (!unit) {
      if (opts.canDeployHere) {
        return `
          <button type="button" class="cl-lane-slot is-deployable" data-deploy-lane="${lane}">
            <span class="cl-lane-tag">${escapeHtml(laneName)}</span>
            <strong>${escapeHtml(t.arena.placeHere)}</strong>
          </button>
        `;
      }
      return `
        <div class="cl-lane-slot is-empty">
          <span class="cl-lane-tag">${escapeHtml(laneName)}</span>
          <small>${escapeHtml(t.arena.emptyLane)}</small>
        </div>
      `;
    }

    const totalAtk = unit.atk + unit.tempAtk;
    const opp = getOppSide(m, sideId);
    const hasBlocker = Boolean(opp.lanes[lane] || opts.oppHasWall);
    const actionLabel = hasBlocker ? t.arena.attackBtn : t.arena.shootBtn;
    const isWall = unit.card.keywords.includes("wall");
    const kwChips = unit.card.keywords.map((k) => `<span>${escapeHtml(t.keywords[k].badge)}</span>`).join("");

    const inner = `
      <div class="cl-holo-foil" aria-hidden="true"></div>
      <span class="cl-bu-top">
        <em class="cl-fp-${unit.card.finish}">${escapeHtml(t.finishes[unit.card.finish].short)}</em>
        ${unit.shield ? `<i class="cl-bu-shield">🧤</i>` : ""}
        ${isWall ? `<i class="cl-bu-wall">🛡</i>` : ""}
      </span>
      <img src="${artUrl(unit.card.artPath)}" alt="${escapeHtml(cName(unit.card))}" width="74" height="84" />
      <b class="cl-bu-name">${escapeHtml(cName(unit.card))}</b>
      <span class="cl-bu-kws">${kwChips}</span>
      <span class="cl-bu-stats">
        <strong class="cl-bu-atk">⚔ ${totalAtk}</strong>
        <strong class="cl-bu-hp">🛡 ${unit.hp}/${unit.maxHp}</strong>
      </span>
      ${opts.canAttackHere ? `<span class="cl-bu-cta">${escapeHtml(actionLabel)}</span>` : ""}
    `;

    if (opts.canAttackHere) {
      return `
        <button type="button" class="cl-board-unit cl-tier-${unit.card.color} cl-finish-${unit.card.finish} is-ready" data-attack-lane="${lane}">
          ${inner}
        </button>
      `;
    }
    return `
      <div class="cl-board-unit cl-tier-${unit.card.color} cl-finish-${unit.card.finish} ${unit.attacksLeft === 0 ? "is-spent" : ""}">
        ${inner}
      </div>
    `;
  }

  /** TAB 2: Solo League Lobby OR Live 90-Minute Goal-Scoring 3-Lane TCG Match! */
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
            <button type="button" class="cl-rival-btn ${selected ? "is-selected" : ""}" data-select-rival="${slug}" style="--rival-color:${opp.color}" aria-pressed="${selected}">
              <img src="${artUrl(`h2h/mascot-heads/${slug}.webp`)}" alt="" width="40" height="40" loading="lazy" />
              <span class="cl-rival-meta"><b>${escapeHtml(oppDisplayName(slug))}</b><small>${escapeHtml(oppDisplayClub(slug))}</small></span>
              <span class="cl-rival-badges">
                <em class="cl-tier-pill cl-t${tier}">${escapeHtml(t.tiers[tier])}</em>
                ${beaten ? `<i class="cl-beaten-pip">✓</i>` : ""}
              </span>
            </button>
          `;
        })
        .join("");

      const deckCards = save.deck.map((id) => instantiateCard(id, save.collection[id]?.finish ?? "base"));
      const synergies = computeDeckSynergies(deckCards);
      const synHtml = synergies.length
        ? `<div class="cl-syn-strip">${synergies.map((s) => `<span class="cl-syn-pill">⚡ ${escapeHtml(t.synergies[s].label)}</span>`).join("")}</div>`
        : "";

      const deckPreview = deckCards
        .map(
          (card) => `
          <div class="cl-mini-card cl-tier-${card.color} cl-finish-${card.finish}">
            <div class="cl-holo-foil" aria-hidden="true"></div>
            <span class="cl-mini-cost">${card.cost}⚡</span>
            <span class="cl-mini-fin cl-fp-${card.finish}">${escapeHtml(t.finishes[card.finish].short)}</span>
            <img src="${artUrl(card.artPath)}" alt="${escapeHtml(cName(card))}" width="54" height="62" />
            <b>${escapeHtml(cName(card))}</b>
            <small>${card.kind === "item" ? gearChip : card.cardType === "spell" ? spellChip : `⚔${card.atk} 🛡${card.hp}`}</small>
          </div>
        `,
        )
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
                      <img src="${artUrl(c.thumbPath)}" alt="" width="34" height="34" loading="lazy" />
                      <span>
                        <b>${escapeHtml(cName(c))}</b>
                        <small>${c.cost}⚡ · ${c.kind === "item" ? gearChip : c.cardType === "spell" ? spellChip : `⚔${c.atk}/🛡${c.hp}`} · ${escapeHtml(t.finishes[c.finish].short)}</small>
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
            <div class="cl-deck-row is-ten">${deckPreview}</div>
            ${synHtml}
            ${deckEditorHtml}

            <div class="cl-rules-strip">
              <strong>⚽ ${escapeHtml(t.setup.tcgRulesTitle)}</strong>
              <ul>${t.setup.tcgRules.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
            </div>

            <div class="cl-kickoff-bar">
              <div class="cl-matchup-preview">
                <img src="${artUrl("leoul-kick.webp")}" alt="" width="44" height="56" />
                <span><strong>${escapeHtml(account?.handle ?? (locale === "ko" ? "서울 이랜드" : "Seoul E-Land"))}</strong> VS <strong>${escapeHtml(oppDisplayName(selectedRival))}</strong> (${escapeHtml(oppDisplayClub(selectedRival))})</span>
                <img src="${artUrl(`h2h/mascot-heads/${selectedRival}.webp`)}" alt="" width="44" height="44" />
              </div>
              <button type="button" class="cl-btn-primary" data-start-duel ${save.deck.length !== DECK_SIZE ? "disabled" : ""}>
                ⚽ ${escapeHtml(t.setup.startDuel)}
              </button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // LIVE 90-MINUTE TCG MATCH BOARD!
    const m = match;
    const minute = TURN_MINUTES[Math.min(TOTAL_ROUNDS - 1, m.round - 1)];

    // Pass-and-Play privacy handoff overlay
    if (passHandoff && !m.finished) {
      const nextSide = getSide(m, passHandoff);
      viewDuel.innerHTML = `
        <div class="cl-handoff">
          <img src="${artUrl(nextSide.avatarPath)}" alt="" width="96" height="112" />
          <h2>${escapeHtml(fmt(t.pvpView.handoffTitle, { name: nextSide.name }))}</h2>
          <p>${escapeHtml(fmt(t.pvpView.handoffSub, { name: nextSide.name, min: minute }))}</p>
          <button type="button" class="cl-btn-primary" data-handoff-ready>
            ▶ ${escapeHtml(fmt(t.pvpView.handoffReadyBtn, { name: nextSide.name }))}
          </button>
        </div>
      `;
      return;
    }

    // Full-Time Match Summary
    if (m.finished) {
      const viewerWon = m.mode === "online-pvp" ? m.winner === myOnlineSide : m.winner === "p1";
      const headline = m.winner === "draw" ? t.arena.fullTimeDraw : viewerWon ? t.arena.fullTimeWin : t.arena.fullTimeLoss;
      const goalItems = m.goalLog.length
        ? m.goalLog
            .map(
              (g) =>
                `<span class="cl-goal-chip is-${g.side}">⚽ ${g.minute}' ${escapeHtml(g.scorer)} (${escapeHtml(getSide(m, g.side).name)})</span>`,
            )
            .join("")
        : `<span class="cl-goal-chip">${escapeHtml(t.arena.noGoalsYet)}</span>`;

      const rewardsHtml: string[] = [];
      if (isNewGoalRecord) rewardsHtml.push(`<span class="cl-reward-chip is-record">${escapeHtml(t.arena.newGoalRecord)}</span>`);
      if (lastReward?.coinsEarned) rewardsHtml.push(`<span class="cl-reward-chip">${escapeHtml(fmt(t.arena.rewardCoins, { n: lastReward.coinsEarned }))}</span>`);
      if (lastReward?.packEarned) rewardsHtml.push(`<span class="cl-reward-chip is-pack">🎁 ${escapeHtml(fmt(t.arena.rewardPack, { pack: t.packNames[lastReward.packEarned] }))}</span>`);
      if (lastReward?.mascotUnlocked) rewardsHtml.push(`<span class="cl-reward-chip">✨ ${escapeHtml(fmt(t.arena.rewardMascot, { name: OPPONENTS[lastReward.mascotUnlocked].name }))}</span>`);

      viewDuel.innerHTML = `
        <div class="cl-ft-card">
          <span class="cl-clock-pill">90' FULL TIME</span>
          <h2>${escapeHtml(headline)}</h2>
          <div class="cl-ft-scoreline">
            <span>${escapeHtml(m.p1.name)}</span>
            <strong>${m.p1.goals} - ${m.p2.goals}</strong>
            <span>${escapeHtml(m.p2.name)}</span>
          </div>
          <div class="cl-goal-list">${goalItems}</div>
          <div class="cl-reward-row">${rewardsHtml.join("")}</div>
          <div class="cl-ft-actions">
            ${totalPacks(save) > 0 ? `<button type="button" class="cl-btn-gold" data-go-packs>✂ ${escapeHtml(t.arena.ripPacksNow)} (${totalPacks(save)})</button>` : ""}
            <button type="button" class="cl-btn-primary" data-rematch>↻ ${escapeHtml(t.arena.rematch)}</button>
            <button type="button" class="cl-btn-ghost" data-back-lobby>${escapeHtml(t.arena.backLobby)}</button>
          </div>
        </div>
      `;
      return;
    }

    // Active board perspective: in local-pvp flip to activeSide; in online-pvp keep myOnlineSide; in ai keep p1
    const viewSideId: SideId = m.mode === "local-pvp" ? m.activeSide : m.mode === "online-pvp" ? myOnlineSide : "p1";
    const oppSideId: SideId = viewSideId === "p1" ? "p2" : "p1";
    const me = getSide(m, viewSideId);
    const opp = getSide(m, oppSideId);
    const isMyTurn = m.activeSide === viewSideId;

    const selectedCard = selectedHandIdx !== null ? me.hand[selectedHandIdx] ?? null : null;
    const canDeploySelected = Boolean(isMyTurn && selectedCard && selectedCard.cardType === "unit" && me.energy >= selectedCard.cost);
    const oppHasWall = opp.lanes.some((u) => Boolean(u?.card.keywords.includes("wall")));
    const nextMin =
      m.activeSide === "p1"
        ? TURN_MINUTES[Math.min(TOTAL_ROUNDS - 1, m.round - 1)]
        : TURN_MINUTES[Math.min(TOTAL_ROUNDS - 1, m.round)];

    const energyPips = Array.from(
      { length: me.maxEnergy },
      (_, i) => `<i class="cl-energy-orb ${i < me.energy ? "is-full" : ""}">⚡</i>`,
    ).join("");

    const recentLogs = m.battleLog
      .slice(-4)
      .reverse()
      .map((l) => `<li class="is-${l.kind}">${escapeHtml(l.text)}</li>`)
      .join("");

    const goalTicker = m.goalLog.length
      ? m.goalLog.map((g) => `<span>⚽ ${g.minute}' ${escapeHtml(g.scorer)}</span>`).join("")
      : `<span>${escapeHtml(t.arena.noGoalsYet)}</span>`;

    const actionBannerText = !isMyTurn
      ? m.mode === "online-pvp"
        ? fmt(t.arena.waitingOnline, { name: opp.name })
        : fmt(t.arena.oppTurn, { name: opp.name })
      : selectedCard
        ? selectedCard.cardType === "spell"
          ? `${t.spells[selectedCard.spellEffect!].name}: ${t.spells[selectedCard.spellEffect!].desc}`
          : fmt(t.arena.selectLaneHint, { name: selectedCard.name, cost: selectedCard.cost })
        : t.arena.attackReadyHint;

    viewDuel.innerHTML = `
      <div class="cl-tcg-board">
        <!-- Stadium Scoreboard & Match Clock -->
        <div class="cl-tcg-scoreboard">
          <div class="cl-sb-team">
            <img src="${artUrl(me.avatarPath)}" alt="" width="40" height="44" />
            <div>
              <strong>${escapeHtml(me.name)}</strong>
              <small>${escapeHtml(t.arena.goalMeterLabel)}: <b>${me.goalPressure}/${GOAL_THRESHOLD}</b>${me.goalShield > 0 ? ` · 🧤+${me.goalShield}` : ""}</small>
            </div>
            <span class="cl-sb-goals">${me.goals}</span>
          </div>

          <div class="cl-sb-clock">
            <span class="cl-clock-pill">${minute}' / 90'</span>
            <small>${escapeHtml(fmt(t.arena.yourTurn, { name: getSide(m, m.activeSide).name }))}</small>
            ${activeRoomCode ? `<span class="cl-room-pill">ROOM ${escapeHtml(activeRoomCode)}</span>` : ""}
          </div>

          <div class="cl-sb-team is-right">
            <span class="cl-sb-goals">${opp.goals}</span>
            <div>
              <strong>${escapeHtml(opp.name)}</strong>
              <small>${escapeHtml(t.arena.goalMeterLabel)}: <b>${opp.goalPressure}/${GOAL_THRESHOLD}</b>${opp.goalShield > 0 ? ` · 🧤+${opp.goalShield}` : ""}</small>
            </div>
            <img src="${artUrl(opp.avatarPath)}" alt="" width="40" height="40" />
          </div>
        </div>

        <div class="cl-goal-ticker">${goalTicker}</div>

        <!-- Goal Pressure Progress Bars -->
        <div class="cl-pressure-bars">
          <div class="cl-pbar-wrap">
            <span>⚽ ${escapeHtml(me.name)} Shot Meter (${me.goalPressure}/${GOAL_THRESHOLD})</span>
            <div class="cl-pbar"><i style="width:${Math.round((me.goalPressure / GOAL_THRESHOLD) * 100)}%"></i></div>
          </div>
          <div class="cl-pbar-wrap is-opp">
            <span>${escapeHtml(opp.name)} (${opp.goalPressure}/${GOAL_THRESHOLD}) ⚽</span>
            <div class="cl-pbar"><i style="width:${Math.round((opp.goalPressure / GOAL_THRESHOLD) * 100)}%"></i></div>
          </div>
        </div>

        <!-- 3-Lane Mokdong Tabletop Pitch Playmat -->
        <div class="cl-tcg-pitch">
          <div class="cl-pitch-row is-opp">
            ${([0, 1, 2] as const)
              .map((l) => renderLaneSlot(m, oppSideId, l, opp.lanes[l], { canDeployHere: false, canAttackHere: false, oppHasWall: false }))
              .join("")}
          </div>

          <div class="cl-pitch-midbar">
            <p>${escapeHtml(actionBannerText)}</p>
            <div class="cl-mid-actions">
              ${
                isMyTurn && selectedCard && selectedCard.cardType === "spell" && me.energy >= selectedCard.cost
                  ? `<button type="button" class="cl-btn-gold" data-cast-selected>${escapeHtml(fmt(t.arena.castSpellBtn, { name: cName(selectedCard), cost: selectedCard.cost }))}</button>`
                  : ""
              }
              <button type="button" class="cl-btn-primary" data-end-turn ${isMyTurn ? "" : "disabled"}>
                ${escapeHtml(fmt(t.arena.endTurnBtn, { next: nextMin }))}
              </button>
            </div>
          </div>

          <div class="cl-pitch-row is-me">
            ${([0, 1, 2] as const)
              .map((l) =>
                renderLaneSlot(m, viewSideId, l, me.lanes[l], {
                  canDeployHere: canDeploySelected && me.lanes[l] === null,
                  canAttackHere: Boolean(isMyTurn && me.lanes[l] && me.lanes[l]!.attacksLeft > 0),
                  oppHasWall,
                }),
              )
              .join("")}
          </div>
        </div>

        <!-- Energy Crystals & Fanned Playable Hand -->
        <div class="cl-hand-tray">
          <div class="cl-hand-tray-head">
            <div class="cl-energy-bar">
              <strong>${escapeHtml(t.arena.energyLabel)}: ${me.energy}/${me.maxEnergy}</strong>
              <span class="cl-energy-orbs">${energyPips}</span>
            </div>
            <div class="cl-hand-meta">
              <span>${escapeHtml(fmt(t.arena.yourHand, { n: me.hand.length }))}</span>
              <span>·</span>
              <span>${escapeHtml(fmt(t.arena.deckLeft, { n: me.deck.length }))}</span>
            </div>
          </div>

          <div class="cl-hand-cards">
            ${me.hand
              .map((card, idx) => {
                const affordable = isMyTurn && me.energy >= card.cost;
                const selected = selectedHandIdx === idx;
                const isSpell = card.cardType === "spell";
                const infoLine = isSpell && card.spellEffect
                  ? t.spells[card.spellEffect].name
                  : card.keywords.map((k) => t.keywords[k].badge).join(" ");
                return `
                  <button
                    type="button"
                    class="cl-hand-card cl-tier-${card.color} cl-finish-${card.finish} ${selected ? "is-selected" : ""} ${affordable ? "is-playable" : "is-locked-cost"}"
                    data-select-hand="${idx}"
                    aria-pressed="${selected}"
                  >
                    <div class="cl-holo-foil" aria-hidden="true"></div>
                    <span class="cl-hc-top">
                      <strong class="cl-hc-cost">${card.cost}⚡</strong>
                      <em class="cl-fp-${card.finish}">${escapeHtml(t.finishes[card.finish].short)}</em>
                    </span>
                    <img src="${artUrl(card.artPath)}" alt="${escapeHtml(cName(card))}" width="72" height="82" />
                    <span class="cl-hc-name">${escapeHtml(cName(card))}</span>
                    ${
                      isSpell
                        ? `<span class="cl-hc-spell-tag">${card.kind === "item" ? gearChip : spellChip}</span>`
                        : `<span class="cl-hc-combat"><b>⚔ ${card.atk}</b><b>🛡 ${card.hp}</b></span>`
                    }
                    <span class="cl-hc-ab">${escapeHtml(infoLine)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="cl-arena-foot">
          <ul class="cl-battle-log">${recentLogs}</ul>
          <button type="button" class="cl-btn-ghost" data-back-lobby>${escapeHtml(t.arena.backLobby)}</button>
        </div>
      </div>
    `;
  }

  /** TAB 3: Player-vs-Player Battles (Local 2P, Deck Challenge Codes, Live Online Rooms) & Goal Leaderboard! */
  function renderPvpView(): void {
    const myCode = encodeDeckCode(account?.handle ?? "Mokdong Fan", save);
    const cloudOn = isCloudConfigured(onlineCfg);
    const canHostOnline = cloudOn && account?.mode === "supabase";

    const rowsHtml = leaderboard.length
      ? leaderboard
          .map(
            (r, idx) => `
          <tr class="${r.isMe ? "is-me" : ""}">
            <td>#${idx + 1}</td>
            <td><strong>${escapeHtml(r.handle)}</strong></td>
            <td><strong>${r.totalGoals} ⚽</strong></td>
            <td>${r.bestMatchGoals}</td>
            <td>${r.wins}</td>
            <td>${r.cardsOwned}/${ALL_TEMPLATES.length}</td>
          </tr>
        `,
          )
          .join("")
      : `<tr><td colspan="6">Play a match to post your goal tally!</td></tr>`;

    viewPvp.innerHTML = `
      <div class="cl-pvp-page">
        <div class="cl-pvp-head">
          <h2>⚔ ${escapeHtml(t.pvpView.heading)}</h2>
          <p>${escapeHtml(t.pvpView.sub)}</p>
        </div>

        ${pvpNotice ? `<p class="cl-pvp-notice">${escapeHtml(pvpNotice)}</p>` : ""}

        <div class="cl-pvp-grid">
          <!-- Mode 1: Local 2-Player Pass-and-Play PvP -->
          <article class="cl-pvp-card">
            <h3>👥 ${escapeHtml(t.pvpView.passPlayTitle)}</h3>
            <p>${escapeHtml(t.pvpView.passPlayDesc)}</p>
            <button type="button" class="cl-btn-primary" data-start-local-pvp>
              ⚽ ${escapeHtml(t.pvpView.passPlayBtn)}
            </button>
          </article>

          <!-- Mode 2: Friend 10-Card Deck Challenge Code -->
          <article class="cl-pvp-card">
            <h3>🔗 ${escapeHtml(t.pvpView.deckCodeTitle)}</h3>
            <p>${escapeHtml(t.pvpView.deckCodeDesc)}</p>
            <label class="cl-code-label">${escapeHtml(t.pvpView.yourDeckCode)}</label>
            <div class="cl-code-row">
              <input type="text" readonly value="${escapeHtml(myCode)}" class="cl-input" />
              <button type="button" class="cl-btn-gold" data-copy-deck-code>
                ${escapeHtml(deckCodeCopied ? t.pvpView.copied : t.pvpView.copyCode)}
              </button>
            </div>
            <div class="cl-code-row">
              <input type="text" class="cl-input" data-friend-code-input placeholder="${escapeHtml(t.pvpView.pastePlaceholder)}" />
              <button type="button" class="cl-btn-primary" data-battle-deck-code>
                ${escapeHtml(t.pvpView.battleDeckBtn)}
              </button>
            </div>
          </article>

          <!-- Mode 3: Live Online PvP Room via Supabase -->
          <article class="cl-pvp-card">
            <h3>🌐 ${escapeHtml(t.pvpView.onlineTitle)}</h3>
            <p>${escapeHtml(t.pvpView.onlineDesc)}</p>
            ${
              waitingRoomCode
                ? `
                  <div class="cl-room-wait">
                    <span class="cl-room-big">${escapeHtml(waitingRoomCode)}</span>
                    <p>${escapeHtml(fmt(t.pvpView.waitingRoom, { code: waitingRoomCode }))}</p>
                    <button type="button" class="cl-btn-ghost" data-cancel-room>Cancel</button>
                  </div>
                `
                : canHostOnline
                  ? `
                    <button type="button" class="cl-btn-primary" data-host-online-room>
                      🌐 ${escapeHtml(t.pvpView.createRoomBtn)}
                    </button>
                    <div class="cl-code-row">
                      <input type="text" maxlength="6" class="cl-input" data-join-room-input placeholder="${escapeHtml(t.pvpView.joinRoomPlaceholder)}" />
                      <button type="button" class="cl-btn-gold" data-join-online-room>${escapeHtml(t.pvpView.joinRoomBtn)}</button>
                    </div>
                  `
                  : `
                    <p class="cl-cloud-note">${escapeHtml(t.pvpView.cloudNeedSignIn)}</p>
                    <button type="button" class="cl-btn-gold" data-cl-account-btn>👤 ${escapeHtml(account ? account.handle : t.hud.accountBtn)}</button>
                  `
            }
          </article>
        </div>

        <!-- Goal Scorers Leaderboard -->
        <div class="cl-lb-card">
          <div class="cl-section-head">
            <h3>🏆 ${escapeHtml(t.account.leaderboardTitle)}</h3>
            <span class="cl-ladder-pill">${cloudOn ? "☁ Cloud Live" : "💾 Local Device"}</span>
          </div>
          <div class="cl-lb-scroll">
            <table class="cl-lb-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Supporter</th>
                  <th>${escapeHtml(t.account.careerGoals)}</th>
                  <th>${escapeHtml(t.account.bestMatchGoals)}</th>
                  <th>W</th>
                  <th>${escapeHtml(t.hud.binder)}</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  /** TAB 4: 112-Card Holographic Binder! */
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
      if (albumFilter === "items") return tpl.kind === "item";
      if (albumFilter === "holo") return Boolean(entry && FINISH_RANK[entry.finish] >= FINISH_RANK.holo);
      if (albumFilter === "squad") return tpl.kind === "player";
      if (albumFilter === "away") return tpl.kind === "away";
      if (albumFilter === "rivals") return tpl.kind === "rival";
      if (albumFilter === "missing") return !entry;
      return true;
    });

    filtered.sort((a, b) => {
      const ta = TEMPLATE_BY_ID[a];
      const tb = TEMPLATE_BY_ID[b];
      const kindOrder = (k: string) => (k === "item" ? 0 : k === "supporter" ? 1 : k === "legend" ? 2 : k === "player" ? 3 : k === "away" ? 4 : 5);
      const oa = Boolean(save.collection[a]);
      const ob = Boolean(save.collection[b]);
      return kindOrder(ta.kind) - kindOrder(tb.kind) || Number(ob) - Number(oa) || tb.baseOvr - ta.baseOvr;
    });

    const ownedTotal = Object.keys(save.collection).length;
    const pct = Math.round((ownedTotal / ids.length) * 100);
    const filters: { id: typeof albumFilter; label: string }[] = [
      { id: "all", label: t.albumView.all },
      { id: "items", label: t.albumView.items },
      { id: "supporters", label: t.albumView.supporters },
      { id: "legends", label: t.albumView.legends },
      { id: "holo", label: `${t.albumView.holoPlus} (${holoCount})` },
      { id: "squad", label: t.albumView.squad },
      { id: "away", label: t.albumView.away },
      { id: "rivals", label: t.albumView.rivals },
      { id: "missing", label: `${t.albumView.missing} (${ids.length - ownedTotal})` },
    ];

    const gridHtml = filtered
      .map((id) => {
        const entry = save.collection[id];
        const tpl = TEMPLATE_BY_ID[id];
        if (!entry) {
          const lockedEra = cEra(tpl);
          return `
            <button type="button" class="cl-binder-slot is-locked ${tpl.kind === "legend" ? "is-legend-locked" : ""}" data-inspect-locked="${id}">
              <span class="cl-slot-fin">${tpl.kind === "legend" ? "HYPER" : tpl.kind === "item" ? (locale === "ko" ? "아이템" : "GEAR") : tpl.cardType === "spell" ? (locale === "ko" ? "스펠" : "SPELL") : tpl.kind === "away" ? (locale === "ko" ? "원정" : "AWAY") : "?"}</span>
              <img src="${artUrl(tpl.artPath)}" alt="" width="86" height="96" loading="lazy" />
              <b>${tpl.kind === "legend" || tpl.kind === "supporter" || tpl.kind === "item" ? escapeHtml(lockedEra?.split("·")[0]?.trim() ?? "???") : "???"}</b>
              <small>${escapeHtml(cSub(tpl))}</small>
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
            <span class="cl-slot-ovr">${card.cost}⚡</span>
            <img src="${artUrl(card.artPath)}" alt="${escapeHtml(cName(card))}" width="86" height="96" loading="lazy" />
            <b>${escapeHtml(cName(card))}</b>
            <small>${card.kind === "item" ? gearChip : card.cardType === "spell" ? spellChip : `${card.kind === "away" ? "✈ " : ""}⚔${card.atk} · 🛡${card.hp}`}</small>
          </button>
        `;
      })
      .join("");

    viewAlbum.innerHTML = `
      <div class="cl-album">
        <div class="cl-album-head">
          <h2>${escapeHtml(t.albumView.heading)}</h2>
          <p>${escapeHtml(fmt(t.albumView.progress, { owned: ownedTotal, total: ids.length }))} · <strong>${escapeHtml(fmt(t.albumView.holoProgress, { holo: holoCount, hyper: hyperCount }))}</strong></p>
          <div class="cl-album-bar"><i style="width:${pct}%"></i></div>
        </div>
        <div class="cl-filter-row">
          ${filters.map((f) => `<button type="button" class="cl-filter-btn ${albumFilter === f.id ? "is-active" : ""}" data-album-filter="${f.id}">${escapeHtml(f.label)}</button>`).join("")}
        </div>
        <div class="cl-album-grid">${gridHtml}</div>
      </div>
    `;
  }

  /** Inspect Card Modal OR Supporter Sign-Up / Sign-In Modal! */
  function renderModal(): void {
    if (!showAccountModal && !modalCard && !modalLockedId) {
      modalEl.hidden = true;
      return;
    }

    if (showAccountModal) {
      const cloudOn = isCloudConfigured(onlineCfg);
      const privacyHref = locale === "ko" ? "/ko/privacy" : locale === "pt" ? "/pt/privacy" : "/privacy";
      const termsHref = locale === "ko" ? "/ko/terms" : locale === "pt" ? "/pt/terms" : "/terms";
      const defaultCountry = locale === "ko" ? "KR" : locale === "pt" ? "BR" : "US";
      const renderCountryOpts = (sel: string) =>
        COUNTRY_OPTIONS.map(
          (c) => `<option value="${c.code}" ${c.code === sel ? "selected" : ""}>${escapeHtml(locale === "pt" ? c.labelPt : c.labelEn)}</option>`,
        ).join("");
      const renderLangOpts = (sel: string) =>
        [
          { v: "en", l: "English" },
          { v: "ko", l: "한국어 (Korean)" },
          { v: "pt", l: "Português (Portuguese)" },
        ]
          .map((o) => `<option value="${o.v}" ${o.v === sel ? "selected" : ""}>${o.l}</option>`)
          .join("");

      if (account) {
        const curCountry = account.countryCode ?? defaultCountry;
        const curLang = account.preferredLang ?? defaultLangForCountry(curCountry);
        modalBody.innerHTML = `
          <div class="cl-auth-box">
            <h3>👤 ${escapeHtml(t.account.title)}</h3>
            <p class="cl-auth-status">${escapeHtml(cloudOn ? t.account.cloudReady : t.account.localMode)}</p>
            <div class="cl-profile-hero">
              <strong>🦁 ${escapeHtml(account.handle)}</strong>
              <small>${escapeHtml(account.email)}</small>
            </div>
            <div class="cl-profile-stats">
              <span><small>${escapeHtml(t.account.careerGoals)}</small><b>${save.totalGoals} ⚽</b></span>
              <span><small>${escapeHtml(t.account.bestMatchGoals)}</small><b>${save.bestMatchGoals}</b></span>
              <span><small>${escapeHtml(t.account.packsRipped)}</small><b>${save.packsOpened}</b></span>
            </div>
            ${authError ? `<p class="cl-auth-err">${escapeHtml(authError)}</p>` : ""}
            ${authNotice ? `<p class="cl-auth-ok">${escapeHtml(authNotice)}</p>` : ""}
            <form class="cl-auth-form" data-prefs-form>
              <label><span>${escapeHtml(t.account.countryLabel)}</span><select name="country" class="cl-input" data-country-select>${renderCountryOpts(curCountry)}</select></label>
              <label><span>${escapeHtml(t.account.langLabel)}</span><select name="preferredLang" class="cl-input" data-lang-select>${renderLangOpts(curLang)}</select></label>
              <label class="cl-age-row"><input type="checkbox" name="emailOptIn" ${account.emailOptIn ? "checked" : ""} /><span>${escapeHtml(t.account.emailOptInLabel)}</span></label>
              <button type="submit" class="cl-btn-primary">${escapeHtml(t.account.savePrefsBtn)}</button>
            </form>
            <div style="display:grid;gap:0.45rem;margin-top:0.35rem;">
              <button type="button" class="cl-btn-ghost" data-auth-signout>${escapeHtml(t.account.signOutBtn)}</button>
              <button type="button" class="cl-btn-ghost" data-auth-export>⬇ ${escapeHtml(t.account.exportDataBtn)}</button>
              <button type="button" class="cl-btn-ghost" style="border-color:#eb003b;color:#fecaca;" data-auth-delete>🗑 ${escapeHtml(confirmingDelete ? t.account.deleteConfirmBtn : t.account.deleteAccountBtn)}</button>
            </div>
            <p class="cl-cloud-note">${escapeHtml(t.account.privacyTermsNote)} <a href="${privacyHref}" style="color:#ffe38a;">${locale === "ko" ? "개인정보 처리방침" : "Privacy"}</a> · <a href="${termsHref}" style="color:#ffe38a;">${locale === "ko" ? "이용약관" : "Terms"}</a></p>
          </div>
        `;
      } else {
        const initLang = locale === "ko" ? "ko" : locale === "pt" ? "pt" : "en";
        modalBody.innerHTML = `
          <div class="cl-auth-box">
            <h3>👤 ${escapeHtml(t.account.title)}</h3>
            <p class="cl-auth-status">${escapeHtml(cloudOn ? t.account.cloudReady : t.account.localMode)}</p>
            <div class="cl-auth-tabs">
              <button type="button" class="cl-filter-btn ${authMode === "signup" ? "is-active" : ""}" data-auth-mode="signup">${escapeHtml(t.account.signUpTab)}</button>
              <button type="button" class="cl-filter-btn ${authMode === "signin" ? "is-active" : ""}" data-auth-mode="signin">${escapeHtml(t.account.signInTab)}</button>
            </div>
            ${authError ? `<p class="cl-auth-err">${escapeHtml(authError)}</p>` : ""}
            ${authNotice ? `<p class="cl-auth-ok">${escapeHtml(authNotice)}</p>` : ""}
            <form class="cl-auth-form" data-auth-form>
              ${
                authMode === "signup"
                  ? `<label><span>${escapeHtml(t.account.nicknameLabel)}</span><input type="text" name="handle" required minlength="2" maxlength="20" class="cl-input" placeholder="MokdongLeopard" /></label>`
                  : ""
              }
              <label><span>${escapeHtml(t.account.emailLabel)}</span><input type="email" name="email" required class="cl-input" placeholder="fan@example.com" /></label>
              <label><span>${escapeHtml(t.account.passwordLabel)}</span><input type="password" name="password" required minlength="8" class="cl-input" placeholder="••••••••" /></label>
              ${
                authMode === "signup"
                  ? `
                    <label><span>${escapeHtml(t.account.countryLabel)}</span><select name="country" class="cl-input" data-country-select>${renderCountryOpts(defaultCountry)}</select></label>
                    <label><span>${escapeHtml(t.account.langLabel)}</span><select name="preferredLang" class="cl-input" data-lang-select>${renderLangOpts(initLang)}</select></label>
                    <label class="cl-age-row"><input type="checkbox" name="emailOptIn" /><span>${escapeHtml(t.account.emailOptInLabel)}</span></label>
                    <label class="cl-age-row"><input type="checkbox" name="age14" required /><span>${escapeHtml(t.account.ageCheck)} (<a href="${privacyHref}" target="_blank" rel="noopener" style="color:#ffe38a;">Privacy</a> · <a href="${termsHref}" target="_blank" rel="noopener" style="color:#ffe38a;">Terms</a>)</span></label>
                  `
                  : ""
              }
              <button type="submit" class="cl-btn-primary">${escapeHtml(authMode === "signup" ? t.account.signUpBtn : t.account.signInBtn)}</button>
            </form>
            <p class="cl-cloud-note">${escapeHtml(t.account.privacyTermsNote)}</p>
          </div>
        `;
      }
      modalEl.hidden = false;
      return;
    }

    if (modalCard) {
      const entry = save.collection[modalCard.templateId];
      const bio =
        cBio(modalCard) ||
        (modalCard.kind === "rival" && modalCard.slug ? OPPONENTS[modalCard.slug].fact[locale === "pt" ? "pt" : "en"] : "");
      modalBody.innerHTML = `
        <p class="cl-modal-tip">✨ ${escapeHtml(t.packsView.tiltTip)}</p>
        ${renderCollectibleCard(modalCard)}
        <div class="cl-modal-meta">
          <p class="cl-modal-perk"><strong>${escapeHtml(t.finishes[modalCard.finish].label)}:</strong> ${escapeHtml(t.finishes[modalCard.finish].perk)}</p>
          ${bio ? `<p class="cl-modal-lore">${escapeHtml(bio)}</p>` : ""}
          ${entry ? `<p class="cl-modal-copies">${escapeHtml(fmt(t.albumView.copiesLabel, { n: entry.copies }))}</p>` : ""}
        </div>
      `;
    } else if (modalLockedId) {
      const tpl = TEMPLATE_BY_ID[modalLockedId];
      const hint = tpl.kind === "legend" ? t.albumView.legendUnlockHint : tpl.kind === "rival" ? t.albumView.rivalUnlockHint : t.albumView.lockedCard;
      modalBody.innerHTML = `
        <div class="cl-modal-locked">
          <img src="${artUrl(tpl.artPath)}" alt="" width="136" height="150" />
          <h3>${tpl.kind === "legend" || tpl.kind === "supporter" || tpl.kind === "item" ? escapeHtml(cEra(tpl) ?? "???") : "???"}</h3>
          <p>${escapeHtml(cSub(tpl))}</p>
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
    else if (activeTab === "pvp") renderPvpView();
    else renderAlbumView();
    renderModal();
  }

  // Pack Rip Handlers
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
      syncAndPushProfile();
      revealedCount = 0;
      packPhase = "reveal";
      ripProgress = 0;
      renderAll();
      if (activePulls.length > 0) flipNextCard();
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

  // TCG Match Lifecycle
  function getMyDeckCards(): ClashCard[] {
    const ids = save.deck.length === DECK_SIZE ? save.deck : bestOwnedDeck(save.collection);
    return ids.map((id) => instantiateCard(id, save.collection[id]?.finish ?? "base"));
  }

  function finalizeIfEnded(): void {
    if (!match || !match.finished) return;
    if (match.mode !== "local-pvp") {
      const prevBest = save.bestMatchGoals;
      lastReward = applyMatchOutcome(save, match);
      isNewGoalRecord = match.p1.goals > prevBest && match.p1.goals > 0;
      syncAndPushProfile();
      void refreshLeaderboard();
    }
    if (match.winner === "p1") {
      audio.goal();
      burstConfetti("goal");
    } else if (match.winner === "p2") audio.miss();
    else audio.whistle();
  }

  function kickoffSoloMatch(): void {
    unlockAudio();
    audio.whistle();
    const opp = OPPONENTS[selectedRival];
    const seed = Date.now();
    activeRoomCode = null;
    passHandoff = null;
    selectedHandIdx = null;
    lastReward = null;
    isNewGoalRecord = false;
    match = startTcgMatch({
      mode: "ai",
      p1Name: account?.handle ?? (locale === "ko" ? "서울 이랜드" : "Seoul E-Land"),
      p1Deck: getMyDeckCards(),
      p2Name: oppDisplayName(selectedRival),
      p2AvatarPath: `h2h/mascot-heads/${selectedRival}.webp`,
      p2Accent: opp.color,
      p2Deck: buildRivalTcgDeck(selectedRival, seed),
      rivalSlug: selectedRival,
      aiTier: AI_TIER[selectedRival],
      seed,
    });
    activeTab = "duel";
    renderAll();
  }

  function kickoffLocalPvp(): void {
    unlockAudio();
    audio.whistle();
    activeRoomCode = null;
    selectedHandIdx = null;
    lastReward = null;
    isNewGoalRecord = false;
    match = startTcgMatch({
      mode: "local-pvp",
      p1Name: account?.handle ?? "Player 1 (Home)",
      p1Deck: getMyDeckCards(),
      p2Name: "Player 2 (Away)",
      p2AvatarPath: "lenyang-ready.webp",
      p2Accent: "#113eae",
      p2Deck: getMyDeckCards(),
      seed: Date.now(),
    });
    passHandoff = null;
    activeTab = "duel";
    renderAll();
  }

  function kickoffDeckChallenge(code: string): void {
    const decoded = decodeDeckCode(code);
    if (!decoded) {
      pvpNotice = t.pvpView.invalidCode;
      renderPvpView();
      return;
    }
    pvpNotice = "";
    unlockAudio();
    audio.whistle();
    activeRoomCode = null;
    passHandoff = null;
    selectedHandIdx = null;
    lastReward = null;
    isNewGoalRecord = false;
    match = startTcgMatch({
      mode: "challenge-deck",
      p1Name: account?.handle ?? "Seoul E-Land",
      p1Deck: getMyDeckCards(),
      p2Name: decoded.handle,
      p2AvatarPath: "leoul-celebrate.webp",
      p2Accent: "#113eae",
      p2Deck: decoded.cards,
      aiTier: 3,
      seed: Date.now(),
    });
    activeTab = "duel";
    renderAll();
  }

  function stopPvpPolling(): void {
    if (pvpPollTimer !== null) {
      window.clearInterval(pvpPollTimer);
      pvpPollTimer = null;
    }
  }

  function startOnlineRoomPolling(code: string): void {
    stopPvpPolling();
    pvpPollTimer = window.setInterval(async () => {
      const room = await fetchOnlineRoom(onlineCfg, code);
      if (!room) return;
      if (waitingRoomCode && room.status === "active" && room.guestDeckCode && room.guestHandle) {
        waitingRoomCode = null;
        activeRoomCode = room.roomCode;
        myOnlineSide = "p1";
        const guest = decodeDeckCode(room.guestDeckCode);
        match = startTcgMatch({
          mode: "online-pvp",
          p1Name: room.hostHandle,
          p1Deck: getMyDeckCards(),
          p2Name: room.guestHandle,
          p2AvatarPath: "lenyang-ready.webp",
          p2Accent: "#113eae",
          p2Deck: guest?.cards ?? getMyDeckCards(),
          seed: Date.now(),
        });
        if (account) void syncOnlineRoomState(onlineCfg, account, room.roomCode, match);
        activeTab = "duel";
        renderAll();
        return;
      }
      if (activeRoomCode && room.stateJson) {
        if (!match || (match.activeSide !== myOnlineSide && (room.stateJson.activeSide === myOnlineSide || room.stateJson.finished))) {
          match = room.stateJson;
          if (match.finished) {
            finalizeIfEnded();
            stopPvpPolling();
          }
          renderAll();
        }
      }
    }, 2200);
  }

  function handleEndTurn(): void {
    if (!match || match.finished) return;
    audio.cardFlip();
    selectedHandIdx = null;
    endTurn(match);

    if (match.finished) {
      if (activeRoomCode && account) void syncOnlineRoomState(onlineCfg, account, activeRoomCode, match);
      finalizeIfEnded();
      renderAll();
      return;
    }

    if (match.mode === "ai" || match.mode === "challenge-deck") {
      renderDuelView();
      window.setTimeout(() => {
        if (!match || match.finished || match.activeSide !== "p2") return;
        const aiRes = runAiTurn(match);
        if (aiRes.goalsScored > 0) audio.miss();
        else audio.cardPlay();
        if (match.finished) finalizeIfEnded();
        renderAll();
      }, 480);
      return;
    }

    if (match.mode === "local-pvp") {
      passHandoff = match.activeSide;
      renderDuelView();
      return;
    }

    if (match.mode === "online-pvp" && activeRoomCode && account) {
      void syncOnlineRoomState(onlineCfg, account, activeRoomCode, match);
      renderDuelView();
    }
  }

  // 3D Holographic Card Pointer Tilt + Foil Tear Drag
  root.addEventListener("pointermove", (ev) => {
    const card = (ev.target as HTMLElement | null)?.closest<HTMLElement>("[data-holo-card]");
    if (card) {
      const r = card.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
      const py = Math.max(0, Math.min(1, (ev.clientY - r.top) / Math.max(1, r.height)));
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.setProperty("--rx", `${((0.5 - py) * 18).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((px - 0.5) * 22).toFixed(2)}deg`);
      card.classList.add("is-tilting");
    }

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
    if (packPhase === "sealed") completePackRip();
  });

  // Form submit for Supporter Account Sign Up / Sign In
  // Auto-suggest preferred language when Country of Residence changes
  root.addEventListener("change", (ev) => {
    const sel = (ev.target as HTMLElement | null)?.closest<HTMLSelectElement>("[data-country-select]");
    if (!sel) return;
    const langSel = sel.form?.querySelector<HTMLSelectElement>("[data-lang-select]");
    if (langSel) langSel.value = defaultLangForCountry(sel.value);
  });

  root.addEventListener("submit", async (ev) => {
    const prefsForm = (ev.target as HTMLElement | null)?.closest<HTMLFormElement>("[data-prefs-form]");
    if (prefsForm && account) {
      ev.preventDefault();
      const fd = new FormData(prefsForm);
      const countryCode = String(fd.get("country") ?? "US");
      const preferredLang = String(fd.get("preferredLang") ?? "en") as PreferredLang;
      const emailOptIn = fd.get("emailOptIn") === "on";
      account = await updateAccountPreferences(onlineCfg, account, { countryCode, preferredLang, emailOptIn }, save);
      authError = "";
      authNotice = emailOptIn
        ? `Saved! New article alerts enabled (${preferredLang.toUpperCase()}).`
        : "Saved! Email article updates are off.";
      renderModal();
      return;
    }

    const form = (ev.target as HTMLElement | null)?.closest<HTMLFormElement>("[data-auth-form]");
    if (!form) return;
    ev.preventDefault();
    const fd = new FormData(form);
    const email = String(fd.get("email") ?? "");
    const password = String(fd.get("password") ?? "");
    const handle = String(fd.get("handle") ?? "");
    const countryCode = String(fd.get("country") ?? "US");
    const preferredLang = String(fd.get("preferredLang") ?? defaultLangForCountry(countryCode)) as PreferredLang;
    const emailOptIn = fd.get("emailOptIn") === "on";
    authError = "";
    authNotice = "";

    if (authMode === "signup") {
      const res = await signUpAccount(onlineCfg, { email, password, handle, countryCode, preferredLang, emailOptIn, save });
      if (!res.ok) {
        authError = res.error ?? "Sign up failed.";
      } else {
        account = res.account ?? null;
        authNotice = res.notice ?? "";
        audio.card();
        showToast(`🦁 Welcome, ${account?.handle}!`);
        void refreshLeaderboard();
      }
    } else {
      const res = await signInAccount(onlineCfg, { email, password });
      if (!res.ok) {
        authError = res.error ?? "Sign in failed.";
      } else {
        account = res.account ?? null;
        if (res.cloudSave) {
          save = sanitizeSave(res.cloudSave);
          persistSave(save);
        }
        audio.card();
        showToast(`🦁 Signed in as ${account?.handle}!`);
        void refreshLeaderboard();
      }
    }
    renderAll();
  });

  // Main Click Delegation
  root.addEventListener("click", async (ev) => {
    const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-cl-tab],[data-cl-account-btn],[data-cl-music],[data-cl-mute],[data-stage-pack],[data-buy-pack],[data-instant-rip],[data-exit-rip],[data-flip-next],[data-reveal-all],[data-claim-daily],[data-select-rival],[data-deck-best],[data-deck-random],[data-deck-toggle],[data-toggle-card],[data-start-duel],[data-select-hand],[data-deploy-lane],[data-cast-selected],[data-attack-lane],[data-end-turn],[data-handoff-ready],[data-rematch],[data-back-lobby],[data-go-packs],[data-start-local-pvp],[data-copy-deck-code],[data-battle-deck-code],[data-host-online-room],[data-join-online-room],[data-cancel-room],[data-album-filter],[data-inspect-card],[data-inspect-locked],[data-auth-mode],[data-auth-signout],[data-auth-export],[data-auth-delete],[data-cl-modal-close]",
    );
    if (!target) return;
    unlockAudio();

    if (target.dataset.clTab) {
      audio.click();
      activeTab = target.dataset.clTab as TabId;
      if (activeTab === "packs" && packPhase === "reveal") packPhase = "shop";
      if (activeTab === "pvp") void refreshLeaderboard();
      renderAll();
      return;
    }
    if (target.hasAttribute("data-cl-account-btn")) {
      audio.click();
      showAccountModal = true;
      modalCard = null;
      modalLockedId = null;
      authError = "";
      authNotice = "";
      renderModal();
      return;
    }
    if (target.dataset.authMode) {
      authMode = target.dataset.authMode as "signup" | "signin";
      authError = "";
      authNotice = "";
      renderModal();
      return;
    }
    if (target.hasAttribute("data-auth-signout")) {
      account = null;
      confirmingDelete = false;
      saveAccountLocal(null);
      showAccountModal = false;
      renderAll();
      return;
    }
    if (target.hasAttribute("data-auth-export") && account) {
      const json = buildUserDataExport(account, save);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `seoul-eland-digest-data-${account.handle.replace(/[^a-zA-Z0-9_-]/g, "") || "supporter"}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      authNotice = "Downloaded your JSON data export.";
      renderModal();
      return;
    }
    if (target.hasAttribute("data-auth-delete") && account) {
      if (!confirmingDelete) {
        confirmingDelete = true;
        authError = "Click again to permanently delete your supporter account, cloud collection, PvP rooms and comments. This cannot be undone.";
        renderModal();
        return;
      }
      const res = await deleteMyAccount(onlineCfg, account);
      if (!res.ok) {
        confirmingDelete = false;
        authError = res.error ?? "Could not delete account.";
        renderModal();
        return;
      }
      account = null;
      confirmingDelete = false;
      authError = "";
      authNotice = "";
      showAccountModal = false;
      showToast("Your supporter account and cloud data have been permanently deleted.");
      void refreshLeaderboard();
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
        syncAndPushProfile();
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
        syncAndPushProfile();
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
      syncAndPushProfile();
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
      syncAndPushProfile();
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
      if (save.deck.includes(id)) save.deck = save.deck.filter((x) => x !== id);
      else if (save.deck.length < DECK_SIZE) save.deck = [...save.deck, id];
      else save.deck = [...save.deck.slice(1), id];
      audio.click();
      syncAndPushProfile();
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-start-duel")) {
      kickoffSoloMatch();
      return;
    }
    if (target.hasAttribute("data-rematch")) {
      if (match?.mode === "local-pvp") kickoffLocalPvp();
      else kickoffSoloMatch();
      return;
    }
    if (target.dataset.selectHand !== undefined && match && !match.finished) {
      const idx = Number(target.dataset.selectHand);
      const side = getSide(match, match.activeSide);
      const card = side.hand[idx];
      if (!card) return;
      // Clicking an already-selected Spell casts it immediately for snappy flow!
      if (selectedHandIdx === idx && card.cardType === "spell" && side.energy >= card.cost) {
        const res = castSpellFromHand(match, idx);
        if (res.ok) {
          selectedHandIdx = null;
          if (res.goalsScored > 0) {
            audio.goal();
            burstConfetti("goal");
          } else audio.roarBoost();
          renderDuelView();
        }
        return;
      }
      audio.cardFlip();
      selectedHandIdx = selectedHandIdx === idx ? null : idx;
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-cast-selected") && match && selectedHandIdx !== null) {
      const res = castSpellFromHand(match, selectedHandIdx);
      if (res.ok) {
        selectedHandIdx = null;
        if (res.goalsScored > 0) {
          audio.goal();
          burstConfetti("goal");
        } else audio.roarBoost();
        renderDuelView();
      }
      return;
    }
    if (target.dataset.deployLane !== undefined && match && selectedHandIdx !== null) {
      const lane = Number(target.dataset.deployLane) as 0 | 1 | 2;
      const res = deployUnitFromHand(match, selectedHandIdx, lane);
      if (res.ok) {
        selectedHandIdx = null;
        if (res.goalsScored > 0) {
          audio.goal();
          burstConfetti("goal");
        } else audio.cardPlay();
        renderDuelView();
      }
      return;
    }
    if (target.dataset.attackLane !== undefined && match) {
      const lane = Number(target.dataset.attackLane) as 0 | 1 | 2;
      const res = attackWithLane(match, lane);
      if (res.ok) {
        if (res.goalsScored > 0) {
          audio.goal();
          burstConfetti("goal");
          showToast("⚽ GOOOAAAL!!");
        } else if (res.kind === "shot") {
          audio.clashWin();
        } else {
          audio.statLock();
        }
        renderDuelView();
      }
      return;
    }
    if (target.hasAttribute("data-end-turn")) {
      handleEndTurn();
      return;
    }
    if (target.hasAttribute("data-handoff-ready")) {
      audio.cardFlip();
      passHandoff = null;
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-back-lobby")) {
      stopPvpPolling();
      audio.click();
      match = null;
      activeRoomCode = null;
      passHandoff = null;
      selectedHandIdx = null;
      renderAll();
      return;
    }
    if (target.hasAttribute("data-go-packs")) {
      audio.click();
      match = null;
      const nextTier = PACK_TIERS.find((pt) => save.packs[pt] > 0) ?? null;
      stagedPackTier = nextTier;
      packPhase = nextTier ? "sealed" : "shop";
      ripProgress = 0;
      activeTab = "packs";
      renderAll();
      return;
    }
    if (target.hasAttribute("data-start-local-pvp")) {
      kickoffLocalPvp();
      return;
    }
    if (target.hasAttribute("data-copy-deck-code")) {
      const code = encodeDeckCode(account?.handle ?? "Mokdong Fan", save);
      if (navigator.clipboard?.writeText) void navigator.clipboard.writeText(code).catch(() => {});
      deckCodeCopied = true;
      audio.card();
      renderPvpView();
      return;
    }
    if (target.hasAttribute("data-battle-deck-code")) {
      const inp = root.querySelector<HTMLInputElement>("[data-friend-code-input]");
      kickoffDeckChallenge(inp?.value ?? "");
      return;
    }
    if (target.hasAttribute("data-host-online-room") && account) {
      const res = await createOnlineRoom(onlineCfg, account, encodeDeckCode(account.handle, save));
      if (!res.ok || !res.room) {
        pvpNotice = res.error ?? "Failed to host room.";
      } else {
        waitingRoomCode = res.room.roomCode;
        pvpNotice = "";
        startOnlineRoomPolling(res.room.roomCode);
      }
      renderPvpView();
      return;
    }
    if (target.hasAttribute("data-join-online-room") && account) {
      const inp = root.querySelector<HTMLInputElement>("[data-join-room-input]");
      const res = await joinOnlineRoom(onlineCfg, account, inp?.value ?? "", encodeDeckCode(account.handle, save));
      if (!res.ok || !res.room) {
        pvpNotice = res.error ?? "Could not join room.";
        renderPvpView();
        return;
      }
      activeRoomCode = res.room.roomCode;
      myOnlineSide = "p2";
      const host = decodeDeckCode(res.room.hostDeckCode);
      match =
        res.room.stateJson ??
        startTcgMatch({
          mode: "online-pvp",
          p1Name: res.room.hostHandle,
          p1Deck: host?.cards ?? getMyDeckCards(),
          p2Name: account.handle,
          p2AvatarPath: "lenyang-ready.webp",
          p2Accent: "#113eae",
          p2Deck: getMyDeckCards(),
          seed: Date.now(),
        });
      startOnlineRoomPolling(res.room.roomCode);
      activeTab = "duel";
      renderAll();
      return;
    }
    if (target.hasAttribute("data-cancel-room")) {
      stopPvpPolling();
      waitingRoomCode = null;
      renderPvpView();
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
      showAccountModal = false;
      modalCard = instantiateCard(id, fin);
      modalLockedId = null;
      renderModal();
      return;
    }
    if (target.dataset.inspectLocked) {
      audio.click();
      showAccountModal = false;
      modalCard = null;
      modalLockedId = target.dataset.inspectLocked;
      renderModal();
      return;
    }
    if (target.hasAttribute("data-cl-modal-close")) {
      showAccountModal = false;
      modalCard = null;
      modalLockedId = null;
      renderModal();
    }
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
    if (ev.key === "Escape" && (showAccountModal || modalCard || modalLockedId)) {
      showAccountModal = false;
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
      } else if (packPhase === "reveal" && revealedCount < activePulls.length) {
        ev.preventDefault();
        unlockAudio();
        flipNextCard();
      }
    }
  });

  document.addEventListener("visibilitychange", () => audio.suspend(document.hidden));

  syncAudioButtons();
  void refreshLeaderboard();
  renderAll();
  if (autoClaimed.length) showToast(`+${autoClaimed.length} ${t.packsView.arcadeTitle}`);
}

for (const el of document.querySelectorAll<HTMLElement>("[data-clash-root]")) {
  mountClash(el);
}
