// Site-wide Supporter Engagement & Pack Reward Ledger.
// Rewards readers with Matchday Coins (points) and FREE Mystery Packs in K League Clash TCG
// when they read articles/digests/previews/guides and post supporter comments across the site.

import { createDefaultSave, sanitizeSave } from "../clash/engine";
import { isCloudConfigured, loadSavedAccount, type OnlineConfig } from "../clash/online";

export const ENGAGEMENT_KEY = "sed-engagement-v1";
export const COMMENTS_LOCAL_KEY = "sed-comments-v1";
const CLASH_SAVE_KEY = "clash-save-v1";

export const POINTS_PER_READ = 15;
export const READS_PER_PACK = 3;
export const POINTS_PER_COMMENT = 25;
export const COMMENTS_PER_PACK = 2;

export interface EngagementLedger {
  articlesRead: string[];
  commentedPages: string[];
  totalComments: number;
  pointsEarned: number;
  packsEarned: number;
}

export interface SiteComment {
  id: string;
  pageSlug: string;
  userId?: string;
  author: string;
  body: string;
  createdAt: string;
  isCloud?: boolean;
}

export interface RewardGrant {
  points: number;
  packs: number;
  alreadyClaimed: boolean;
  readsTowardPack: number;
  commentsTowardPack: number;
}

export function loadEngagement(): EngagementLedger {
  try {
    const raw = JSON.parse(localStorage.getItem(ENGAGEMENT_KEY) ?? "{}") as Partial<EngagementLedger>;
    return {
      articlesRead: Array.isArray(raw.articlesRead) ? [...new Set(raw.articlesRead.filter((x): x is string => typeof x === "string"))] : [],
      commentedPages: Array.isArray(raw.commentedPages) ? [...new Set(raw.commentedPages.filter((x): x is string => typeof x === "string"))] : [],
      totalComments: Math.max(0, Number(raw.totalComments) || 0),
      pointsEarned: Math.max(0, Number(raw.pointsEarned) || 0),
      packsEarned: Math.max(0, Number(raw.packsEarned) || 0),
    };
  } catch {
    return { articlesRead: [], commentedPages: [], totalComments: 0, pointsEarned: 0, packsEarned: 0 };
  }
}

function saveEngagement(ledger: EngagementLedger): void {
  try {
    localStorage.setItem(ENGAGEMENT_KEY, JSON.stringify(ledger));
  } catch {}
}

/** Credit Matchday Coins & Sealed Mystery Packs directly into the player's K League Clash TCG save! */
function creditClashWallet(coinsDelta: number, mysteryPacksDelta: number): void {
  if (coinsDelta <= 0 && mysteryPacksDelta <= 0) return;
  try {
    const raw = JSON.parse(localStorage.getItem(CLASH_SAVE_KEY) ?? "null") as Record<string, unknown> | null;
    const save = raw ? sanitizeSave(raw) : createDefaultSave();
    save.coins += coinsDelta;
    save.packs.mystery += mysteryPacksDelta;
    localStorage.setItem(CLASH_SAVE_KEY, JSON.stringify(save));
  } catch {}
}

/** Normalize page path across locales so reading EN + PT of the same article doesn't double-farm. */
export function canonicalPageKey(path: string): string {
  const clean = path.replace(/^\/(pt|ko)(?=\/)/, "").replace(/\/+$/, "") || "/";
  return clean.toLowerCase();
}

/** Record an article/digest/preview/guide read and grant points + milestone Mystery Packs! */
export function recordArticleRead(pagePath: string): RewardGrant {
  const key = canonicalPageKey(pagePath);
  const ledger = loadEngagement();
  if (ledger.articlesRead.includes(key)) {
    return {
      points: 0,
      packs: 0,
      alreadyClaimed: true,
      readsTowardPack: ledger.articlesRead.length % READS_PER_PACK,
      commentsTowardPack: ledger.totalComments % COMMENTS_PER_PACK,
    };
  }
  ledger.articlesRead.push(key);
  const earnedPack = ledger.articlesRead.length % READS_PER_PACK === 0 ? 1 : 0;
  ledger.pointsEarned += POINTS_PER_READ;
  ledger.packsEarned += earnedPack;
  saveEngagement(ledger);
  creditClashWallet(POINTS_PER_READ, earnedPack);

  return {
    points: POINTS_PER_READ,
    packs: earnedPack,
    alreadyClaimed: false,
    readsTowardPack: ledger.articlesRead.length % READS_PER_PACK,
    commentsTowardPack: ledger.totalComments % COMMENTS_PER_PACK,
  };
}

/** Load supporter comments for a page (Supabase `site_comments` when configured, merged with local browser cache). */
export async function loadPageComments(cfg: OnlineConfig, pagePath: string): Promise<SiteComment[]> {
  const slug = canonicalPageKey(pagePath);
  const merged = new Map<string, SiteComment>();

  try {
    const localMap = JSON.parse(localStorage.getItem(COMMENTS_LOCAL_KEY) ?? "{}") as Record<string, SiteComment[]>;
    for (const c of localMap[slug] ?? []) merged.set(c.id, c);
  } catch {}

  if (isCloudConfigured(cfg)) {
    try {
      const res = await fetch(
        `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/site_comments?page_slug=eq.${encodeURIComponent(slug)}&select=id,page_slug,user_id,author_handle,body,created_at&order=created_at.desc&limit=50`,
        { headers: { apikey: cfg.supabaseAnonKey } },
      );
      if (res.ok) {
        const rows = (await res.json()) as {
          id: string;
          page_slug: string;
          user_id?: string;
          author_handle: string;
          body: string;
          created_at: string;
        }[];
        for (const r of rows) {
          merged.set(r.id, {
            id: r.id,
            pageSlug: r.page_slug,
            userId: r.user_id,
            author: r.author_handle,
            body: r.body,
            createdAt: r.created_at,
            isCloud: true,
          });
        }
      }
    } catch {}
  }

  return [...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const LAST_COMMENT_TS_KEY = "sed-last-comment-ts";

/** Post a supporter comment on an article/digest/preview and award Points + Pack milestones! */
export async function postPageComment(
  cfg: OnlineConfig,
  opts: { pagePath: string; author: string; body: string; honeypot?: string },
): Promise<{ ok: boolean; comment?: SiteComment; reward?: RewardGrant; error?: string; savedToCloud?: boolean }> {
  if (opts.honeypot && opts.honeypot.trim().length > 0) {
    return { ok: false, error: "Submission blocked." };
  }
  const slug = canonicalPageKey(opts.pagePath);
  const acct = loadSavedAccount();
  const author = (opts.author.replace(/[<>]/g, "").trim() || acct?.handle || "Mokdong Fan").slice(0, 24);
  const body = opts.body.replace(/<[^>]+>/g, "").trim().slice(0, 500);
  if (body.length < 3) return { ok: false, error: "Comment must be at least 3 characters." };

  // Anti-spam client cooldown (15s between posts; enforced in Postgres trigger too!)
  try {
    const prev = Number(localStorage.getItem(LAST_COMMENT_TS_KEY) ?? "0");
    if (Date.now() - prev < 15_000) {
      return { ok: false, error: "Please wait a few seconds before posting another comment." };
    }
  } catch {}

  let comment: SiteComment = {
    id: `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    pageSlug: slug,
    userId: acct?.id,
    author,
    body,
    createdAt: new Date().toISOString(),
    isCloud: false,
  };
  let savedToCloud = false;

  // Persist to Supabase when configured & signed in with a verified 14+ Supporter Account
  if (isCloudConfigured(cfg) && acct?.mode === "supabase" && acct.accessToken) {
    try {
      const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/site_comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${acct.accessToken}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          page_slug: slug,
          user_id: acct.id,
          author_handle: author,
          body,
        }),
      });
      if (res.ok) {
        const rows = (await res.json()) as { id: string; created_at: string }[];
        if (rows[0]?.id) {
          comment = { ...comment, id: rows[0].id, createdAt: rows[0].created_at, isCloud: true };
          savedToCloud = true;
        }
      } else {
        const err = (await res.json().catch(() => ({}))) as { message?: string };
        if (err.message?.includes("15 seconds") || err.message?.includes("limit")) {
          return { ok: false, error: err.message };
        }
      }
    } catch {}
  }

  try {
    localStorage.setItem(LAST_COMMENT_TS_KEY, String(Date.now()));
    const localMap = JSON.parse(localStorage.getItem(COMMENTS_LOCAL_KEY) ?? "{}") as Record<string, SiteComment[]>;
    localMap[slug] = [comment, ...(localMap[slug] ?? []).filter((c) => c.id !== comment.id)].slice(0, 50);
    localStorage.setItem(COMMENTS_LOCAL_KEY, JSON.stringify(localMap));
  } catch {}

  const ledger = loadEngagement();
  const firstOnPage = !ledger.commentedPages.includes(slug);
  let points = 0;
  let packs = 0;
  if (firstOnPage) {
    ledger.commentedPages.push(slug);
    ledger.totalComments++;
    points = POINTS_PER_COMMENT;
    packs = ledger.totalComments % COMMENTS_PER_PACK === 0 ? 1 : 0;
    ledger.pointsEarned += points;
    ledger.packsEarned += packs;
    saveEngagement(ledger);
    creditClashWallet(points, packs);
  }

  return {
    ok: true,
    comment,
    savedToCloud,
    reward: {
      points,
      packs,
      alreadyClaimed: !firstOnPage,
      readsTowardPack: ledger.articlesRead.length % READS_PER_PACK,
      commentsTowardPack: ledger.totalComments % COMMENTS_PER_PACK,
    },
  };
}

/** Delete a supporter's own comment (cloud RLS enforces auth.uid() = user_id + removes from local cache). */
export async function deletePageComment(cfg: OnlineConfig, pagePath: string, commentId: string): Promise<boolean> {
  const slug = canonicalPageKey(pagePath);
  const acct = loadSavedAccount();
  if (isCloudConfigured(cfg) && acct?.mode === "supabase" && acct.accessToken && !commentId.startsWith("c-")) {
    try {
      await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/site_comments?id=eq.${encodeURIComponent(commentId)}`, {
        method: "DELETE",
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${acct.accessToken}`,
        },
      });
    } catch {}
  }
  try {
    const localMap = JSON.parse(localStorage.getItem(COMMENTS_LOCAL_KEY) ?? "{}") as Record<string, SiteComment[]>;
    if (localMap[slug]) {
      localMap[slug] = localMap[slug].filter((c) => c.id !== commentId);
      localStorage.setItem(COMMENTS_LOCAL_KEY, JSON.stringify(localMap));
    }
  } catch {}
  return true;
}
