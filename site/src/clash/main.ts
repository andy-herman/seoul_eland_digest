import { AI_TIER, OPPONENT_SLUGS, OPPONENTS, SQUAD, type OpponentSlug } from "../h2h/data";
import { ClashAudio } from "./audio";
import {
  CROSS_GAMES,
  PLAYER_CLASH_CARDS,
  STARS_FOR_NEW_PACK,
  STAT_KEYS,
  allStickerIds,
  applyMatchOutcome,
  bestOwnedDeck,
  buildRivalAlbumCard,
  claimDailyPack,
  craftNewPack,
  effectiveStat,
  localDateYmd,
  matchingStyle,
  openPack,
  playRound,
  playerStickerId,
  sanitizeSave,
  startMatch,
  syncCrossGameRewards,
  totalPacks,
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
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null");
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
  const stickersBase = root.dataset.stickers ?? "/play/h2h/stickers/";
  const headsBase = root.dataset.heads ?? "/play/h2h/heads/";
  const mascotHeadsBase = root.dataset.mascotHeads ?? "/play/h2h/mascot-heads/";
  const playBase = root.dataset.playBase ?? "/play/";
  const audio = new ClashAudio(root.dataset.song ?? "");

  const save = loadSave();
  // Automatically reward cross-game bonus packs from other Seoul E-Land Digest games played in this browser
  const autoClaimed = syncCrossGameRewards(save, (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  });
  if (autoClaimed.length) persistSave(save);

  type TabId = "duel" | "packs" | "album";
  let activeTab: TabId = "duel";
  let selectedRival: OpponentSlug =
    OPPONENT_SLUGS.find((s) => !save.beaten.includes(s)) ?? "busan-ipark";
  let editingDeck = false;
  let match: MatchState | null = null;
  let lastRound: RoundRecord | null = null;
  let lastReward: MatchReward | null = null;
  let roarArmed = false;
  let rivalTimer: number | null = null;
  let latestPulls: PackPull[] = [];
  let albumFilter: "all" | "squad" | "rivals" | "missing" = "all";
  let modalStickerId: string | null = null;
  let audioStarted = false;

  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const hudRecord = q<HTMLElement>("[data-cl-record]");
  const hudStreak = q<HTMLElement>("[data-cl-streak]");
  const hudAlbum = q<HTMLElement>("[data-cl-album]");
  const hudStars = q<HTMLElement>("[data-cl-stars]");
  const packsBadge = q<HTMLElement>("[data-cl-packs-badge]");
  const musicBtn = q<HTMLButtonElement>("[data-cl-music]");
  const muteBtn = q<HTMLButtonElement>("[data-cl-mute]");
  const toastEl = q<HTMLElement>("[data-cl-toast]");
  const viewDuel = q<HTMLElement>('[data-cl-view="duel"]');
  const viewPacks = q<HTMLElement>('[data-cl-view="packs"]');
  const viewAlbum = q<HTMLElement>('[data-cl-view="album"]');
  const modalEl = q<HTMLElement>("[data-cl-modal]");
  const modalBody = q<HTMLElement>("[data-cl-modal-body]");

  let toastTimer: number | null = null;
  function showToast(msg: string): void {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 3200);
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

  function stickerArt(card: ClashCard): string {
    if (card.kind === "player" && card.num !== undefined) {
      return `${stickersBase}${card.num}-home.webp`;
    }
    if (card.slug) {
      return `${mascotHeadsBase}${card.slug}.webp`;
    }
    return `${playBase}leoul-ready.webp`;
  }

  function cardByStickerId(id: string): ClashCard {
    if (id.startsWith("p-")) {
      const num = Number(id.slice(2));
      return PLAYER_CLASH_CARDS[num];
    }
    const slug = id.slice(2) as OpponentSlug;
    return buildRivalAlbumCard(slug);
  }

  function syncHud(): void {
    hudRecord.textContent = `${save.wins}-${save.draws}-${save.losses}`;
    hudStreak.textContent = String(save.streak);
    hudAlbum.textContent = `${save.owned.length}/51`;
    hudStars.textContent = `${save.stars} ★`;
    const count = totalPacks(save);
    packsBadge.textContent = count > 0 ? String(count) : "";
    packsBadge.hidden = count === 0;
  }

  function renderTabs(): void {
    for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-cl-tab]")) {
      const tab = btn.dataset.clTab as TabId;
      btn.setAttribute("aria-selected", String(tab === activeTab));
      btn.classList.toggle("is-active", tab === activeTab);
    }
    viewDuel.hidden = activeTab !== "duel";
    viewPacks.hidden = activeTab !== "packs";
    viewAlbum.hidden = activeTab !== "album";
  }

  function renderStatRows(
    card: ClashCard,
    opts: {
      interactive: boolean;
      highlightStat?: StatKey;
      roarActive?: boolean;
      side?: "seoul" | "rival";
      roundOutcome?: RoundRecord | null;
    },
  ): string {
    return STAT_KEYS.map((k, idx) => {
      const eff = effectiveStat(card, k, Boolean(opts.roarActive));
      const styleHit = matchingStyle(card, k);
      const isPicked = opts.highlightStat === k;
      let stateCls = "";
      if (isPicked && opts.roundOutcome) {
        if (opts.roundOutcome.winner === "draw") stateCls = "is-draw";
        else if (opts.roundOutcome.winner === opts.side) stateCls = "is-win";
        else stateCls = "is-lose";
      }
      const bonusChip = styleHit
        ? `<span class="cl-style-pill">+3</span>`
        : "";
      const roarChip = opts.roarActive && isPicked ? `<span class="cl-roar-pill">+4</span>` : "";
      const barPct = Math.min(100, Math.round((eff.total / 99) * 100));
      const tag = opts.interactive ? "button" : "div";
      const attrs = opts.interactive ? `type="button" data-pick-stat="${k}"` : "";
      return `
        <${tag} class="cl-stat-row ${opts.interactive ? "is-clickable" : ""} ${styleHit ? "has-style" : ""} ${isPicked ? "is-picked" : ""} ${stateCls}" ${attrs}>
          <span class="cl-stat-key">${opts.interactive ? `<kbd>${idx + 1}</kbd>` : ""}${escapeHtml(t.stats[k].short)}</span>
          <span class="cl-stat-bar"><i style="width:${barPct}%"></i></span>
          <span class="cl-stat-val">
            <strong>${isPicked ? eff.total : eff.base}</strong>
            ${bonusChip}${roarChip}
          </span>
        </${tag}>
      `;
    }).join("");
  }

  function renderClashCard(
    card: ClashCard,
    opts: {
      side: "seoul" | "rival";
      hidden?: boolean;
      interactive?: boolean;
      highlightStat?: StatKey;
      roarActive?: boolean;
      roundOutcome?: RoundRecord | null;
    },
  ): string {
    if (opts.hidden) {
      return `
        <article class="cl-fc-card cl-fc-hidden" style="--card-accent:${card.accent}">
          <div class="cl-fc-back-crest">
            <img src="${mascotHeadsBase}${card.slug}.webp" alt="" width="110" height="110" />
            <strong>${escapeHtml(card.name)}</strong>
            <span>${escapeHtml(t.arena.hiddenCard)}</span>
          </div>
        </article>
      `;
    }
    const roleLabel = card.kind === "rival" && card.archetype ? t.archetypes[card.archetype] : card.sublabel;
    const stylesHtml = card.styles.length
      ? `<div class="cl-fc-styles">${card.styles.map((s) => `<span>${escapeHtml(s)}</span>`).join("")}</div>`
      : "";
    return `
      <article class="cl-fc-card cl-tier-${card.color} ${opts.side === "rival" ? "cl-side-rival" : "cl-side-seoul"}" style="--card-accent:${card.accent}">
        <div class="cl-fc-top">
          <div class="cl-fc-ovr">
            <b>${card.ovr}</b>
            <span>${escapeHtml(card.pos)}</span>
          </div>
          <div class="cl-fc-art">
            <img src="${stickerArt(card)}" alt="${escapeHtml(card.name)}" width="150" height="150" />
          </div>
        </div>
        <div class="cl-fc-nameplate">
          <h3>${escapeHtml(card.name)}</h3>
          <p>${escapeHtml(card.korean)} · ${escapeHtml(roleLabel)}</p>
        </div>
        ${stylesHtml}
        <div class="cl-fc-stats">
          ${renderStatRows(card, {
            interactive: Boolean(opts.interactive),
            highlightStat: opts.highlightStat,
            roarActive: opts.roarActive,
            side: opts.side,
            roundOutcome: opts.roundOutcome,
          })}
        </div>
      </article>
    `;
  }

  function renderDuelView(): void {
    if (!match) {
      // Lobby: rival picker + hand builder
      const rivalsSorted = [...OPPONENT_SLUGS].sort((a, b) => AI_TIER[a] - AI_TIER[b] || OPPONENTS[a].club.localeCompare(OPPONENTS[b].club));
      const rivalButtons = rivalsSorted
        .map((slug) => {
          const opp = OPPONENTS[slug];
          const tier = AI_TIER[slug];
          const beaten = save.beaten.includes(slug);
          const selected = slug === selectedRival;
          return `
            <button type="button" class="cl-rival-btn ${selected ? "is-selected" : ""} ${beaten ? "is-beaten" : ""}" data-select-rival="${slug}" style="--rival-color:${opp.color}" aria-pressed="${selected}">
              <img src="${mascotHeadsBase}${slug}.webp" alt="" width="44" height="44" loading="lazy" />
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

      const handPreview = save.deck
        .map((num, idx) => {
          const c = PLAYER_CLASH_CARDS[num];
          return `
            <div class="cl-mini-card cl-tier-${c.color}">
              <span class="cl-mini-order">R${idx + 1}</span>
              <span class="cl-mini-ovr">${c.ovr}</span>
              <img src="${headsBase}${num}.webp" alt="${escapeHtml(c.name)}" width="54" height="54" />
              <b>${escapeHtml(c.name)}</b>
              <small>#${num} ${escapeHtml(c.pos)}</small>
            </div>
          `;
        })
        .join("");

      let deckEditorHtml = "";
      if (editingDeck) {
        const ownedPlayers = SQUAD.filter((p) => save.owned.includes(playerStickerId(p.num))).sort(
          (a, b) => PLAYER_CLASH_CARDS[b.num].ovr - PLAYER_CLASH_CARDS[a.num].ovr,
        );
        deckEditorHtml = `
          <div class="cl-deck-picker">
            <p class="cl-deck-hint">${escapeHtml(t.setup.deckHint)} (${save.deck.length}/5)</p>
            <div class="cl-deck-grid">
              ${ownedPlayers
                .map((p) => {
                  const c = PLAYER_CLASH_CARDS[p.num];
                  const inDeck = save.deck.includes(p.num);
                  return `
                    <button type="button" class="cl-pick-chip ${inDeck ? "is-picked" : ""}" data-toggle-player="${p.num}" aria-pressed="${inDeck}">
                      <img src="${headsBase}${p.num}.webp" alt="" width="34" height="34" loading="lazy" />
                      <span><b>${escapeHtml(p.en)}</b><small>#${p.num} · ${escapeHtml(c.pos)} · ${c.ovr}</small></span>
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
              <h2>${escapeHtml(t.setup.yourHand)}</h2>
              <div class="cl-hand-actions">
                <button type="button" class="cl-btn-ghost" data-deck-best>${escapeHtml(t.setup.autoBest)}</button>
                <button type="button" class="cl-btn-ghost" data-deck-random>${escapeHtml(t.setup.shuffleHand)}</button>
                <button type="button" class="cl-btn-ghost" data-deck-toggle>${escapeHtml(editingDeck ? t.setup.hideCustomize : t.setup.customizeDeck)}</button>
              </div>
            </div>
            <div class="cl-hand-row">${handPreview}</div>
            ${deckEditorHtml}
            <div class="cl-kickoff-bar">
              <div class="cl-matchup-preview">
                <img src="${playBase}leoul-kick.webp" alt="" width="46" height="58" />
                <span><strong>Seoul E-Land</strong> ${escapeHtml(t.arena.vs)} <strong>${escapeHtml(opp.name)}</strong> (${escapeHtml(opp.club)})</span>
                <img src="${mascotHeadsBase}${selectedRival}.webp" alt="" width="46" height="46" />
              </div>
              <button type="button" class="cl-btn-primary cl-kickoff-btn" data-start-duel ${save.deck.length !== 5 ? "disabled" : ""}>
                ▶ ${escapeHtml(t.setup.startDuel)}
              </button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // Active or finished match view
    const m = match;
    const opp = OPPONENTS[m.rival];
    const pips = Array.from({ length: 5 }, (_, i) => {
      const rec = m.history[i];
      if (!rec) return `<span class="cl-pip ${i + 1 === m.round ? "is-current" : ""}">${i + 1}</span>`;
      const cls = rec.winner === "seoul" ? "is-seoul" : rec.winner === "rival" ? "is-rival" : "is-draw";
      return `<span class="cl-pip ${cls}">${rec.winner === "seoul" ? "S" : rec.winner === "rival" ? "R" : "="}</span>`;
    }).join("");

    // Full-time summary screen
    if (m.finished && !lastRound) {
      const outcomeTitle = m.winner === "seoul" ? t.arena.matchWin : m.winner === "rival" ? t.arena.matchLoss : t.arena.matchDraw;
      const outcomeCls = m.winner === "seoul" ? "is-win" : m.winner === "rival" ? "is-loss" : "is-draw";
      const tieNote =
        m.seoulScore === m.rivalScore && m.seoulMargin !== 0
          ? `<p class="cl-tiebreak">${escapeHtml(fmt(t.arena.tiebreakNote, { m: `${m.seoulMargin > 0 ? "+" : ""}${m.seoulMargin}` }))}</p>`
          : "";
      const rewardsList: string[] = [];
      if (lastReward?.packEarned) {
        rewardsList.push(`<span class="cl-reward-chip is-pack">🎁 ${escapeHtml(fmt(t.arena.rewardPack, { pack: t.packNames[lastReward.packEarned] }))}</span>`);
      }
      if (lastReward?.mascotUnlocked) {
        rewardsList.push(`<span class="cl-reward-chip is-mascot">✨ ${escapeHtml(fmt(t.arena.rewardMascot, { name: OPPONENTS[lastReward.mascotUnlocked].name }))}</span>`);
      }
      if (lastReward?.starsEarned) {
        rewardsList.push(`<span class="cl-reward-chip is-stars">★ ${escapeHtml(fmt(t.arena.rewardStars, { n: lastReward.starsEarned }))}</span>`);
      }
      const logRows = m.history
        .map((r) => {
          const badge = r.winner === "seoul" ? "W" : r.winner === "rival" ? "L" : "D";
          return `
            <div class="cl-log-row is-${r.winner}">
              <span>R${r.round}</span>
              <span>${escapeHtml(r.seoulCard.name)}</span>
              <strong>${escapeHtml(t.stats[r.stat].short)}: ${r.seoulTotal} - ${r.rivalTotal}</strong>
              <span>${escapeHtml(r.rivalCard.name)} (${escapeHtml(r.rivalCard.pos)})</span>
              <em>${badge}</em>
            </div>
          `;
        })
        .join("");

      viewDuel.innerHTML = `
        <div class="cl-arena cl-fulltime ${outcomeCls}">
          <div class="cl-scoreboard">
            <div class="cl-sb-side">
              <img src="${playBase}leoul-celebrate.webp" alt="" width="56" height="68" />
              <span>Seoul E-Land</span>
              <strong>${m.seoulScore}</strong>
            </div>
            <div class="cl-sb-mid">
              <div class="cl-pips">${pips}</div>
            </div>
            <div class="cl-sb-side is-right">
              <strong>${m.rivalScore}</strong>
              <span>${escapeHtml(opp.name)}</span>
              <img src="${mascotHeadsBase}${m.rival}.webp" alt="" width="52" height="52" />
            </div>
          </div>

          <div class="cl-ft-card">
            <h2>${escapeHtml(outcomeTitle)}</h2>
            ${tieNote}
            <div class="cl-reward-row">${rewardsList.join("")}</div>
            <div class="cl-log-table">${logRows}</div>
            <div class="cl-ft-actions">
              ${totalPacks(save) > 0 ? `<button type="button" class="cl-btn-gold" data-go-packs>🎁 ${escapeHtml(t.arena.openPacksNow)} (${totalPacks(save)})</button>` : ""}
              <button type="button" class="cl-btn-primary" data-rematch>↻ ${escapeHtml(t.arena.rematch)}</button>
              <button type="button" class="cl-btn-ghost" data-back-lobby>${escapeHtml(t.arena.newRival)}</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // Either showing resolved round OR waiting for stat pick
    const showingRec = lastRound;
    const roundIdx = showingRec ? showingRec.round - 1 : m.round - 1;
    const sCard = showingRec ? showingRec.seoulCard : m.seoulHand[roundIdx];
    const rCard = showingRec ? showingRec.rivalCard : m.rivalHand[roundIdx];
    const isPlayerTurn = !showingRec && m.initiative === "seoul";

    let bannerHtml = "";
    if (showingRec) {
      const verdict =
        showingRec.winner === "seoul"
          ? t.arena.roundWin
          : showingRec.winner === "rival"
            ? t.arena.roundLoss
            : t.arena.roundDraw;
      const bonusNotes: string[] = [];
      if (showingRec.seoulStyleName) bonusNotes.push(`Seoul ${fmt(t.arena.styleBonus, { style: showingRec.seoulStyleName })}`);
      if (showingRec.roarUsed) bonusNotes.push(`Leoul Roar +4`);
      if (showingRec.rivalStyleName) bonusNotes.push(`${opp.name} ${fmt(t.arena.styleBonus, { style: showingRec.rivalStyleName })}`);
      bannerHtml = `
        <div class="cl-clash-banner is-${showingRec.winner}">
          <div class="cl-clash-stat">${escapeHtml(t.stats[showingRec.stat].full)} (${escapeHtml(t.stats[showingRec.stat].short)})</div>
          <div class="cl-clash-nums">
            <span class="${showingRec.winner === "seoul" ? "is-hi" : ""}">${showingRec.seoulTotal}</span>
            <em>${escapeHtml(t.arena.vs)}</em>
            <span class="${showingRec.winner === "rival" ? "is-hi" : ""}">${showingRec.rivalTotal}</span>
          </div>
          <p class="cl-clash-verdict">${escapeHtml(verdict)}</p>
          ${bonusNotes.length ? `<p class="cl-clash-bonuses">${escapeHtml(bonusNotes.join(" · "))}</p>` : ""}
          <button type="button" class="cl-btn-primary cl-continue-btn" data-next-round>
            ${escapeHtml(m.finished ? t.arena.seeResult : t.arena.nextRound)} →
          </button>
        </div>
      `;
    } else {
      const prompt = isPlayerTurn
        ? `<strong>${escapeHtml(t.arena.yourPick)}</strong><p>${escapeHtml(t.arena.pickStatHint)}</p>`
        : `<strong>${escapeHtml(t.arena.rivalPick)}</strong><p>${escapeHtml(fmt(t.arena.rivalChoosing, { name: opp.name }))}</p>`;
      const roarLabel = !m.roarAvailable ? t.arena.roarUsed : roarArmed ? t.arena.roarArmed : t.arena.roarBtn;
      bannerHtml = `
        <div class="cl-turn-banner ${isPlayerTurn ? "is-seoul" : "is-rival"}">
          ${prompt}
          <button type="button" class="cl-roar-btn ${roarArmed ? "is-armed" : ""}" data-toggle-roar ${!m.roarAvailable ? "disabled" : ""}>
            🦁 ${escapeHtml(roarLabel)}
          </button>
        </div>
      `;
    }

    viewDuel.innerHTML = `
      <div class="cl-arena">
        <div class="cl-scoreboard">
          <div class="cl-sb-side">
            <img src="${playBase}leoul-ready.webp" alt="" width="48" height="58" />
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
            <img src="${mascotHeadsBase}${m.rival}.webp" alt="" width="48" height="48" />
          </div>
        </div>

        ${bannerHtml}

        <div class="cl-duel-stage">
          ${renderClashCard(sCard, {
            side: "seoul",
            interactive: isPlayerTurn,
            highlightStat: showingRec?.stat,
            roarActive: showingRec ? showingRec.roarUsed : roarArmed,
            roundOutcome: showingRec,
          })}
          <div class="cl-vs-badge">${escapeHtml(t.arena.vs)}</div>
          ${renderClashCard(rCard, {
            side: "rival",
            hidden: !showingRec,
            interactive: false,
            highlightStat: showingRec?.stat,
            roundOutcome: showingRec,
          })}
        </div>

        <div class="cl-arena-foot">
          <span>${escapeHtml(t.arena.keysHint)}</span>
          <button type="button" class="cl-btn-ghost cl-btn-sm" data-back-lobby>${escapeHtml(t.arena.quitDuel)}</button>
        </div>
      </div>
    `;
  }

  function renderPacksView(): void {
    const today = localDateYmd();
    const dailyReady = save.lastDaily !== today;
    const canForge = save.stars >= STARS_FOR_NEW_PACK;
    const tiers: PackTier[] = ["bronze", "silver", "gold", "new-gold"];

    const packCards = tiers
      .map((tier) => {
        const count = save.packs[tier];
        return `
          <div class="cl-pack-card cl-pack-${tier} ${count > 0 ? "is-ready" : ""}">
            <div class="cl-pack-foil">
              <img src="${playBase}leoul-wave.webp" alt="" width="68" height="90" />
              <span class="cl-pack-count">${count}</span>
            </div>
            <h3>${escapeHtml(t.packNames[tier])}</h3>
            <p>${escapeHtml(t.packDesc[tier])}</p>
            <button type="button" class="cl-btn-primary" data-open-pack="${tier}" ${count <= 0 ? "disabled" : ""}>
              ${escapeHtml(count > 0 ? t.packsView.openBtn : t.packsView.emptyPack)}
            </button>
          </div>
        `;
      })
      .join("");

    const haulHtml = latestPulls.length
      ? `
        <div class="cl-haul">
          <h3>${escapeHtml(t.packsView.revealHint)}</h3>
          <div class="cl-haul-grid">
            ${latestPulls
              .map((pull, idx) => {
                const card = cardByStickerId(pull.stickerId);
                return `
                  <button type="button" class="cl-haul-card cl-tier-${card.color} ${pull.isNew ? "is-new" : ""}" data-inspect-sticker="${pull.stickerId}" style="animation-delay:${idx * 90}ms">
                    <span class="cl-haul-badge ${pull.isNew ? "is-new" : "is-dupe"}">
                      ${escapeHtml(pull.isNew ? t.packsView.newBadge : fmt(t.packsView.dupeBadge, { n: pull.starsAwarded }))}
                    </span>
                    <img src="${stickerArt(card)}" alt="${escapeHtml(card.name)}" width="110" height="110" />
                    <b>${escapeHtml(card.name)}</b>
                    <small>${escapeHtml(card.sublabel)} · ${card.ovr}</small>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      `
      : "";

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
      <div class="cl-packs">
        <div class="cl-packs-top">
          <div class="cl-bonus-box">
            <h3>📅 ${escapeHtml(t.packsView.dailyTitle)}</h3>
            <p>${escapeHtml(dailyReady ? t.packsView.dailyReady : t.packsView.dailyClaimed)}</p>
            <button type="button" class="cl-btn-gold" data-claim-daily ${!dailyReady ? "disabled" : ""}>
              ${escapeHtml(t.packsView.dailyBtn)}
            </button>
          </div>
          <div class="cl-bonus-box">
            <h3>★ ${escapeHtml(t.packsView.craftTitle)} (${save.stars}/${STARS_FOR_NEW_PACK})</h3>
            <p>${escapeHtml(t.packsView.craftDesc)}</p>
            <button type="button" class="cl-btn-primary" data-forge-pack ${!canForge ? "disabled" : ""}>
              ${escapeHtml(t.packsView.craftBtn)}
            </button>
          </div>
        </div>

        ${haulHtml}

        <div class="cl-pack-grid">${packCards}</div>

        <div class="cl-cross-box">
          <h3>🎮 ${escapeHtml(t.packsView.arcadeTitle)}</h3>
          <p>${escapeHtml(t.packsView.arcadeDesc)}</p>
          <div class="cl-cross-grid">${crossHtml}</div>
        </div>
      </div>
    `;
  }

  function renderAlbumView(): void {
    const ids = allStickerIds();
    const filtered = ids.filter((id) => {
      const owned = save.owned.includes(id);
      if (albumFilter === "squad") return id.startsWith("p-");
      if (albumFilter === "rivals") return id.startsWith("m-");
      if (albumFilter === "missing") return !owned;
      return true;
    });

    const pct = Math.round((save.owned.length / ids.length) * 100);
    const filters: { id: typeof albumFilter; label: string }[] = [
      { id: "all", label: t.albumView.all },
      { id: "squad", label: t.albumView.squad },
      { id: "rivals", label: t.albumView.rivals },
      { id: "missing", label: `${t.albumView.missing} (${ids.length - save.owned.length})` },
    ];

    const gridHtml = filtered
      .map((id) => {
        const owned = save.owned.includes(id);
        const card = cardByStickerId(id);
        return `
          <button type="button" class="cl-album-slot cl-tier-${card.color} ${owned ? "is-owned" : "is-locked"}" data-inspect-sticker="${id}">
            <span class="cl-slot-ovr">${owned ? card.ovr : "?"}</span>
            <img src="${stickerArt(card)}" alt="${owned ? escapeHtml(card.name) : ""}" width="92" height="92" loading="lazy" />
            <b>${escapeHtml(owned ? card.name : "???")}</b>
            <small>${escapeHtml(card.sublabel)}</small>
          </button>
        `;
      })
      .join("");

    viewAlbum.innerHTML = `
      <div class="cl-album">
        <div class="cl-album-head">
          <div>
            <h2>${escapeHtml(t.albumView.heading)}</h2>
            <p>${escapeHtml(fmt(t.albumView.progress, { owned: save.owned.length, total: ids.length }))}</p>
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
    if (!modalStickerId) {
      modalEl.hidden = true;
      return;
    }
    const owned = save.owned.includes(modalStickerId);
    const card = cardByStickerId(modalStickerId);
    const lore =
      card.kind === "rival" && card.slug
        ? `<p class="cl-modal-lore">${escapeHtml(OPPONENTS[card.slug].fact[locale])}</p>`
        : card.isGk
          ? `<p class="cl-modal-lore">${escapeHtml(t.gkNote)}</p>`
          : "";
    modalBody.innerHTML = owned
      ? `
        ${renderClashCard(card, { side: card.kind === "rival" ? "rival" : "seoul" })}
        ${lore}
      `
      : `
        <div class="cl-modal-locked">
          <img src="${stickerArt(card)}" alt="" width="120" height="120" />
          <h3>???</h3>
          <p>${escapeHtml(card.sublabel)}</p>
          <p>${escapeHtml(card.kind === "rival" ? t.albumView.rivalUnlockHint : t.albumView.lockedCard)}</p>
        </div>
      `;
    modalEl.hidden = false;
  }

  function renderAll(): void {
    syncHud();
    renderTabs();
    if (activeTab === "duel") renderDuelView();
    else if (activeTab === "packs") renderPacksView();
    else renderAlbumView();
    renderModal();
  }

  function clearRivalTimer(): void {
    if (rivalTimer !== null) {
      window.clearTimeout(rivalTimer);
      rivalTimer = null;
    }
  }

  function scheduleRivalIfNeeded(): void {
    clearRivalTimer();
    if (!match || match.finished || lastRound || match.initiative !== "rival") return;
    rivalTimer = window.setTimeout(() => {
      if (!match || match.finished || lastRound || match.initiative !== "rival") return;
      resolveRound(null);
    }, 680);
  }

  function resolveRound(stat: StatKey | null): void {
    if (!match || match.finished || lastRound) return;
    const usedRoar = roarArmed && match.roarAvailable;
    roarArmed = false;
    if (usedRoar) audio.roarBoost();
    else audio.statLock();

    const rec = playRound(match, stat, usedRoar);
    lastRound = rec;
    if (rec.winner === "seoul") audio.clashWin();
    else if (rec.winner === "rival") audio.clashLose();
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
    scheduleRivalIfNeeded();
  }

  function kickoffMatch(): void {
    if (save.deck.length !== 5) return;
    unlockAudio();
    audio.whistle();
    clearRivalTimer();
    match = startMatch(save.deck, selectedRival, Date.now());
    lastRound = null;
    lastReward = null;
    roarArmed = false;
    editingDeck = false;
    renderAll();
  }

  // Event delegation on root
  root.addEventListener("click", (ev) => {
    const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-cl-tab],[data-cl-music],[data-cl-mute],[data-select-rival],[data-deck-best],[data-deck-random],[data-deck-toggle],[data-toggle-player],[data-start-duel],[data-pick-stat],[data-toggle-roar],[data-next-round],[data-rematch],[data-back-lobby],[data-go-packs],[data-open-pack],[data-claim-daily],[data-forge-pack],[data-album-filter],[data-inspect-sticker],[data-cl-modal-close]",
    );
    if (!target) return;
    unlockAudio();

    if (target.dataset.clTab) {
      audio.click();
      activeTab = target.dataset.clTab as TabId;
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
    if (target.dataset.selectRival) {
      audio.click();
      selectedRival = target.dataset.selectRival as OpponentSlug;
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-deck-best")) {
      audio.click();
      save.deck = bestOwnedDeck(save.owned);
      persistSave(save);
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-deck-random")) {
      audio.cardFlip();
      const pool = SQUAD.filter((p) => save.owned.includes(playerStickerId(p.num))).map((p) => p.num);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      save.deck = pool.slice(0, 5);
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
    if (target.dataset.togglePlayer) {
      const num = Number(target.dataset.togglePlayer);
      if (save.deck.includes(num)) {
        save.deck = save.deck.filter((n) => n !== num);
      } else if (save.deck.length < 5) {
        save.deck = [...save.deck, num];
      } else {
        save.deck = [...save.deck.slice(1), num];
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
    if (target.dataset.pickStat && match && !match.finished && !lastRound && match.initiative === "seoul") {
      resolveRound(target.dataset.pickStat as StatKey);
      return;
    }
    if (target.hasAttribute("data-toggle-roar") && match && match.roarAvailable) {
      audio.click();
      roarArmed = !roarArmed;
      renderDuelView();
      return;
    }
    if (target.hasAttribute("data-next-round")) {
      advanceRound();
      return;
    }
    if (target.hasAttribute("data-back-lobby")) {
      clearRivalTimer();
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
      activeTab = "packs";
      renderAll();
      return;
    }
    if (target.dataset.openPack) {
      const tier = target.dataset.openPack as PackTier;
      const pulls = openPack(save, tier, Date.now());
      if (pulls.length) {
        latestPulls = pulls;
        persistSave(save);
        audio.packTear();
        window.setTimeout(() => audio.foilReveal(pulls.some((p) => p.isNew)), 200);
        renderAll();
      }
      return;
    }
    if (target.hasAttribute("data-claim-daily")) {
      if (claimDailyPack(save, localDateYmd())) {
        persistSave(save);
        audio.card();
        showToast(fmt(t.arena.rewardPack, { pack: t.packNames.silver }));
        renderAll();
      }
      return;
    }
    if (target.hasAttribute("data-forge-pack")) {
      if (craftNewPack(save)) {
        persistSave(save);
        audio.levelUp();
        showToast(fmt(t.arena.rewardPack, { pack: t.packNames["new-gold"] }));
        renderAll();
      }
      return;
    }
    if (target.dataset.albumFilter) {
      audio.click();
      albumFilter = target.dataset.albumFilter as typeof albumFilter;
      renderAlbumView();
      return;
    }
    if (target.dataset.inspectSticker) {
      audio.cardFlip();
      modalStickerId = target.dataset.inspectSticker;
      renderModal();
      return;
    }
    if (target.hasAttribute("data-cl-modal-close")) {
      modalStickerId = null;
      renderModal();
    }
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
    if (ev.key === "Escape" && modalStickerId) {
      modalStickerId = null;
      renderModal();
      return;
    }
    if (ev.key.toLowerCase() === "m") {
      audio.setMuted(!audio.muted);
      syncAudioButtons();
      return;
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
          resolveRound(STAT_KEYS[digit - 1]);
        }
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
