// Supporter Accounts, Cloud Collection Sync, Leaderboard, and Live PvP Room Client.
// Built on pure browser fetch + WebSockets against Supabase Auth/REST/Realtime when
// PUBLIC_SUPABASE_URL & PUBLIC_SUPABASE_ANON_KEY are configured, and falls back gracefully
// to Local Supporter Accounts + Deck Challenge Code / Pass-and-Play PvP right out of the box!

import type { ClashSave, TcgMatchState } from "./engine";

export type PreferredLang = "en" | "ko" | "pt";

export interface CountryOption {
  code: string;
  labelEn: string;
  labelPt: string;
  defaultLang: PreferredLang;
}

export const COUNTRY_OPTIONS: readonly CountryOption[] = [
  { code: "KR", labelEn: "South Korea (대한민국)", labelPt: "Coreia do Sul (대한민국)", defaultLang: "ko" },
  { code: "US", labelEn: "United States", labelPt: "Estados Unidos", defaultLang: "en" },
  { code: "BR", labelEn: "Brazil (Brasil)", labelPt: "Brasil", defaultLang: "pt" },
  { code: "PT", labelEn: "Portugal", labelPt: "Portugal", defaultLang: "pt" },
  { code: "GB", labelEn: "United Kingdom", labelPt: "Reino Unido", defaultLang: "en" },
  { code: "CA", labelEn: "Canada", labelPt: "Canadá", defaultLang: "en" },
  { code: "AU", labelEn: "Australia", labelPt: "Austrália", defaultLang: "en" },
  { code: "JP", labelEn: "Japan", labelPt: "Japão", defaultLang: "en" },
  { code: "DE", labelEn: "Germany", labelPt: "Alemanha", defaultLang: "en" },
  { code: "FR", labelEn: "France", labelPt: "França", defaultLang: "en" },
  { code: "AO", labelEn: "Angola", labelPt: "Angola", defaultLang: "pt" },
  { code: "MZ", labelEn: "Mozambique", labelPt: "Moçambique", defaultLang: "pt" },
  { code: "ZZ", labelEn: "Other country", labelPt: "Outro país", defaultLang: "en" },
];

export function defaultLangForCountry(code: string): PreferredLang {
  return COUNTRY_OPTIONS.find((c) => c.code === code.toUpperCase())?.defaultLang ?? "en";
}

export interface SupporterAccount {
  id: string;
  handle: string;
  email: string;
  mode: "supabase" | "local";
  countryCode?: string;
  preferredLang?: PreferredLang;
  emailOptIn?: boolean;
  accessToken?: string;
  refreshToken?: string;
  createdAt: string;
}

export interface LeaderboardRow {
  handle: string;
  totalGoals: number;
  bestMatchGoals: number;
  wins: number;
  cardsOwned: number;
  isMe?: boolean;
}

export interface OnlineConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export interface PvpRoomInfo {
  roomCode: string;
  hostHandle: string;
  guestHandle?: string;
  hostDeckCode: string;
  guestDeckCode?: string;
  status: "waiting" | "active" | "finished";
  stateJson?: TcgMatchState;
}

const ACCOUNT_KEY = "sed-tcg-account-v1";
const LOCAL_USERS_KEY = "sed-tcg-local-users-v1";

export function isCloudConfigured(cfg: OnlineConfig): boolean {
  return Boolean(cfg.supabaseUrl?.startsWith("http") && cfg.supabaseAnonKey?.length > 16);
}

export function loadSavedAccount(): SupporterAccount | null {
  try {
    const raw = JSON.parse(localStorage.getItem(ACCOUNT_KEY) ?? "null") as SupporterAccount | null;
    if (!raw || typeof raw.handle !== "string" || typeof raw.id !== "string") return null;
    return raw;
  } catch {
    return null;
  }
}

export function saveAccountLocal(acct: SupporterAccount | null): void {
  try {
    if (!acct) localStorage.removeItem(ACCOUNT_KEY);
    else localStorage.setItem(ACCOUNT_KEY, JSON.stringify(acct));
  } catch {
    // Private browsing or blocked storage.
  }
}

interface LocalUserRecord {
  id: string;
  email: string;
  handle: string;
  passHash: string;
  createdAt: string;
  totalGoals: number;
  bestMatchGoals: number;
  wins: number;
  cardsOwned: number;
}

function quickHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function readLocalUsers(): LocalUserRecord[] {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) ?? "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: LocalUserRecord[]): void {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {}
}

/** Sign up a new Supporter Account (Supabase Auth when configured, or Local Supporter Profile in PoC mode). */
export async function signUpAccount(
  cfg: OnlineConfig,
  opts: {
    email: string;
    password: string;
    handle: string;
    countryCode?: string;
    preferredLang?: PreferredLang;
    emailOptIn?: boolean;
    save: ClashSave;
  },
): Promise<{ ok: boolean; account?: SupporterAccount; error?: string; notice?: string }> {
  const email = opts.email.trim().toLowerCase();
  const handle = opts.handle.replace(/[<>]/g, "").trim().slice(0, 20);
  const countryCode = /^[A-Z]{2}$/.test((opts.countryCode ?? "US").toUpperCase()) ? (opts.countryCode ?? "US").toUpperCase() : "US";
  const preferredLang: PreferredLang =
    opts.preferredLang === "ko" || opts.preferredLang === "pt" || opts.preferredLang === "en"
      ? opts.preferredLang
      : defaultLangForCountry(countryCode);
  const emailOptIn = Boolean(opts.emailOptIn);

  if (!email.includes("@") || !email.includes(".")) return { ok: false, error: "Please enter a valid email address." };
  if (opts.password.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
  if (handle.length < 2) return { ok: false, error: "Supporter nickname must be at least 2 characters." };

  if (isCloudConfigured(cfg)) {
    try {
      const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/auth/v1/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabaseAnonKey,
        },
        body: JSON.stringify({
          email,
          password: opts.password,
          data: { handle, age_confirmed_14: true, country_code: countryCode, preferred_lang: preferredLang, email_opt_in: emailOptIn },
        }),
      });
      const data = (await res.json()) as {
        access_token?: string;
        refresh_token?: string;
        user?: { id: string; email?: string };
        id?: string;
        msg?: string;
        error_description?: string;
      };
      if (!res.ok) {
        return { ok: false, error: data.error_description || data.msg || "Sign up failed." };
      }
      const userId = data.user?.id ?? data.id ?? `sb-${Date.now()}`;
      const acct: SupporterAccount = {
        id: userId,
        handle,
        email,
        mode: "supabase",
        countryCode,
        preferredLang,
        emailOptIn,
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        createdAt: new Date().toISOString(),
      };
      saveAccountLocal(acct);
      if (acct.accessToken) {
        await pushCloudProfile(cfg, acct, opts.save);
      }
      return {
        ok: true,
        account: acct,
        notice: acct.accessToken ? undefined : "Check your email to confirm your supporter account!",
      };
    } catch {
      return { ok: false, error: "Could not reach supporter auth service. Check your connection." };
    }
  }

  // Local PoC account mode (persists cleanly in browser & ready to claim when Supabase keys are added)
  const users = readLocalUsers();
  if (users.some((u) => u.email === email)) {
    return { ok: false, error: "An account with this email already exists on this device. Try Sign In!" };
  }
  const rec: LocalUserRecord = {
    id: `local-${Date.now().toString(36)}`,
    email,
    handle,
    passHash: quickHash(opts.password),
    createdAt: new Date().toISOString(),
    totalGoals: opts.save.totalGoals,
    bestMatchGoals: opts.save.bestMatchGoals,
    wins: opts.save.wins,
    cardsOwned: Object.keys(opts.save.collection).length,
  };
  users.push(rec);
  writeLocalUsers(users);
  const acct: SupporterAccount = {
    id: rec.id,
    handle: rec.handle,
    email: rec.email,
    mode: "local",
    countryCode,
    preferredLang,
    emailOptIn,
    createdAt: rec.createdAt,
  };
  saveAccountLocal(acct);
  return { ok: true, account: acct };
}

/** Sign in an existing Supporter Account. */
export async function signInAccount(
  cfg: OnlineConfig,
  opts: { email: string; password: string },
): Promise<{ ok: boolean; account?: SupporterAccount; cloudSave?: Record<string, unknown> | null; error?: string }> {
  const email = opts.email.trim().toLowerCase();
  if (isCloudConfigured(cfg)) {
    try {
      const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabaseAnonKey,
        },
        body: JSON.stringify({ email, password: opts.password }),
      });
      const data = (await res.json()) as {
        access_token?: string;
        refresh_token?: string;
        user?: { id: string; email?: string; user_metadata?: { handle?: string; country_code?: string; preferred_lang?: PreferredLang; email_opt_in?: boolean } };
        error_description?: string;
      };
      if (!res.ok || !data.access_token || !data.user) {
        return { ok: false, error: data.error_description || "Invalid email or password." };
      }
      const acct: SupporterAccount = {
        id: data.user.id,
        handle: data.user.user_metadata?.handle || email.split("@")[0],
        email,
        mode: "supabase",
        countryCode: data.user.user_metadata?.country_code || "US",
        preferredLang: data.user.user_metadata?.preferred_lang || "en",
        emailOptIn: Boolean(data.user.user_metadata?.email_opt_in),
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        createdAt: new Date().toISOString(),
      };
      const cloudRow = await pullCloudProfileFull(cfg, acct);
      if (cloudRow) {
        acct.countryCode = cloudRow.country_code ?? acct.countryCode;
        acct.preferredLang = (cloudRow.preferred_lang as PreferredLang) ?? acct.preferredLang;
        acct.emailOptIn = typeof cloudRow.email_opt_in === "boolean" ? cloudRow.email_opt_in : acct.emailOptIn;
      }
      saveAccountLocal(acct);
      return { ok: true, account: acct, cloudSave: cloudRow?.save_json ?? null };
    } catch {
      return { ok: false, error: "Could not reach supporter auth service." };
    }
  }

  const users = readLocalUsers();
  const hit = users.find((u) => u.email === email && u.passHash === quickHash(opts.password));
  if (!hit) return { ok: false, error: "Invalid email or password on this device." };
  const acct: SupporterAccount = {
    id: hit.id,
    handle: hit.handle,
    email: hit.email,
    mode: "local",
    createdAt: hit.createdAt,
  };
  saveAccountLocal(acct);
  return { ok: true, account: acct };
}

/** Refresh an expiring Supabase JWT silently when a refreshToken is present. */
export async function refreshAccountSession(cfg: OnlineConfig, acct: SupporterAccount): Promise<SupporterAccount> {
  if (acct.mode !== "supabase" || !acct.refreshToken || !isCloudConfigured(cfg)) return acct;
  try {
    const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.supabaseAnonKey,
      },
      body: JSON.stringify({ refresh_token: acct.refreshToken }),
    });
    if (!res.ok) return acct;
    const data = (await res.json()) as { access_token?: string; refresh_token?: string };
    if (data.access_token) {
      const updated: SupporterAccount = {
        ...acct,
        accessToken: data.access_token,
        refreshToken: data.refresh_token ?? acct.refreshToken,
      };
      saveAccountLocal(updated);
      return updated;
    }
  } catch {
    // Non-fatal offline tolerance.
  }
  return acct;
}

/** Permanently delete the supporter's account, profile, comments, and PvP rooms (PIPA / GDPR / LGPD). */
export async function deleteMyAccount(
  cfg: OnlineConfig,
  acct: SupporterAccount,
): Promise<{ ok: boolean; error?: string }> {
  if (acct.mode === "supabase" && isCloudConfigured(cfg)) {
    const fresh = await refreshAccountSession(cfg, acct);
    if (!fresh.accessToken) return { ok: false, error: "Please sign in again before deleting your account." };
    try {
      const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/rpc/delete_my_account`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${fresh.accessToken}`,
        },
        body: "{}",
      });
      if (!res.ok) {
        return { ok: false, error: "Could not delete cloud account right now. Please sign in again or email hello@seoulelanddigest.com." };
      }
    } catch {
      return { ok: false, error: "Network error deleting cloud account. Please try again." };
    }
  } else {
    const remaining = readLocalUsers().filter((u) => u.id !== acct.id);
    writeLocalUsers(remaining);
  }
  saveAccountLocal(null);
  return { ok: true };
}

/** Build a portable JSON snapshot of a supporter's own data (GDPR Art. 20 / LGPD / PIPA). */
export function buildUserDataExport(acct: SupporterAccount, save: ClashSave): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      service: "Seoul E-Land Digest — K League Clash TCG",
      account: {
        handle: acct.handle,
        email: acct.email,
        storageMode: acct.mode === "supabase" ? "cloud" : "local-browser",
        createdAt: acct.createdAt,
      },
      tcgProgress: save,
    },
    null,
    2,
  );
}

/** Sync local save stats/collection to Supabase `tcg_profiles` (or local user index). */
export async function pushCloudProfile(cfg: OnlineConfig, acct: SupporterAccount, save: ClashSave): Promise<void> {
  if (acct.mode === "supabase" && acct.accessToken && isCloudConfigured(cfg)) {
    try {
      let token = acct.accessToken;
      const send = (t: string) =>
        fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/tcg_profiles`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: cfg.supabaseAnonKey,
            Authorization: `Bearer ${t}`,
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify({
            id: acct.id,
            handle: acct.handle,
            total_goals: save.totalGoals,
            best_match_goals: save.bestMatchGoals,
            wins: save.wins,
            losses: save.losses,
            draws: save.draws,
            packs_opened: save.packsOpened,
            cards_owned: Object.keys(save.collection).length,
            save_json: save,
            country_code: acct.countryCode ?? "US",
            preferred_lang: acct.preferredLang ?? "en",
            email_opt_in: Boolean(acct.emailOptIn),
            age_confirmed_14: true,
            updated_at: new Date().toISOString(),
          }),
        });
      let res = await send(token);
      if (res.status === 401 && acct.refreshToken) {
        const refreshed = await refreshAccountSession(cfg, acct);
        if (refreshed.accessToken) await send(refreshed.accessToken);
      }
    } catch {
      // Non-fatal offline tolerance.
    }
    return;
  }

  const users = readLocalUsers();
  const hit = users.find((u) => u.id === acct.id);
  if (hit) {
    hit.totalGoals = save.totalGoals;
    hit.bestMatchGoals = save.bestMatchGoals;
    hit.wins = save.wins;
    hit.cardsOwned = Object.keys(save.collection).length;
    writeLocalUsers(users);
  }
}

async function pullCloudProfileFull(
  cfg: OnlineConfig,
  acct: SupporterAccount,
): Promise<{ save_json?: Record<string, unknown>; country_code?: string; preferred_lang?: string; email_opt_in?: boolean } | null> {
  if (acct.mode !== "supabase" || !acct.accessToken || !isCloudConfigured(cfg)) return null;
  try {
    const res = await fetch(
      `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/tcg_profiles?id=eq.${encodeURIComponent(acct.id)}&select=save_json,country_code,preferred_lang,email_opt_in`,
      {
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${acct.accessToken}`,
        },
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as {
      save_json?: Record<string, unknown>;
      country_code?: string;
      preferred_lang?: string;
      email_opt_in?: boolean;
    }[];
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function pullCloudProfile(cfg: OnlineConfig, acct: SupporterAccount): Promise<Record<string, unknown> | null> {
  const row = await pullCloudProfileFull(cfg, acct);
  return row?.save_json ?? null;
}

/** Update country, preferred digest language, and email opt-in preference. */
export async function updateAccountPreferences(
  cfg: OnlineConfig,
  acct: SupporterAccount,
  prefs: { countryCode: string; preferredLang: PreferredLang; emailOptIn: boolean },
  save: ClashSave,
): Promise<SupporterAccount> {
  const updated: SupporterAccount = {
    ...acct,
    countryCode: prefs.countryCode,
    preferredLang: prefs.preferredLang,
    emailOptIn: prefs.emailOptIn,
  };
  saveAccountLocal(updated);
  await pushCloudProfile(cfg, updated, save);
  return updated;
}

/** Fetch top goalscorers leaderboard from the narrow read-only `tcg_leaderboard` table. */
export async function fetchLeaderboard(
  cfg: OnlineConfig,
  me: SupporterAccount | null,
  save: ClashSave,
): Promise<LeaderboardRow[]> {
  if (isCloudConfigured(cfg)) {
    try {
      const res = await fetch(
        `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/tcg_leaderboard?select=handle,total_goals,best_match_goals,wins,cards_owned&order=total_goals.desc,wins.desc&limit=12`,
        { headers: { apikey: cfg.supabaseAnonKey } },
      );
      if (res.ok) {
        const rows = (await res.json()) as {
          handle: string;
          total_goals: number;
          best_match_goals: number;
          wins: number;
          cards_owned: number;
        }[];
        return rows.map((r) => ({
          handle: r.handle,
          totalGoals: r.total_goals,
          bestMatchGoals: r.best_match_goals,
          wins: r.wins,
          cardsOwned: r.cards_owned,
          isMe: Boolean(me && r.handle === me.handle),
        }));
      }
    } catch {
      // Fallback below
    }
  }

  // Local device profiles + live current user row
  const users = readLocalUsers().map<LeaderboardRow>((u) => ({
    handle: u.handle,
    totalGoals: u.id === me?.id ? save.totalGoals : u.totalGoals,
    bestMatchGoals: u.id === me?.id ? save.bestMatchGoals : u.bestMatchGoals,
    wins: u.id === me?.id ? save.wins : u.wins,
    cardsOwned: u.id === me?.id ? Object.keys(save.collection).length : u.cardsOwned,
    isMe: u.id === me?.id,
  }));
  if (!me) {
    users.push({
      handle: "Guest Supporter",
      totalGoals: save.totalGoals,
      bestMatchGoals: save.bestMatchGoals,
      wins: save.wins,
      cardsOwned: Object.keys(save.collection).length,
      isMe: true,
    });
  }
  return users.sort((a, b) => b.totalGoals - a.totalGoals || b.wins - a.wins).slice(0, 10);
}

/** Generate a clean 6-character PvP Room Code (e.g. `LD4K9P`). */
export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

/** Create a live online PvP battle room in Supabase `tcg_battles`. */
export async function createOnlineRoom(
  cfg: OnlineConfig,
  acct: SupporterAccount,
  hostDeckCode: string,
): Promise<{ ok: boolean; room?: PvpRoomInfo; error?: string }> {
  if (!isCloudConfigured(cfg) || acct.mode !== "supabase" || !acct.accessToken) {
    return { ok: false, error: "Sign in with a live Supabase account to host online PvP rooms." };
  }
  const roomCode = generateRoomCode();
  try {
    const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/tcg_battles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${acct.accessToken}`,
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        room_code: roomCode,
        host_id: acct.id,
        host_handle: acct.handle,
        host_deck_code: hostDeckCode,
        status: "waiting",
      }),
    });
    if (!res.ok) return { ok: false, error: "Could not create PvP room." };
    return {
      ok: true,
      room: { roomCode, hostHandle: acct.handle, hostDeckCode, status: "waiting" },
    };
  } catch {
    return { ok: false, error: "Network error creating room." };
  }
}

/** Join an open live PvP battle room by 6-letter Room Code in Supabase `tcg_battles`. */
export async function joinOnlineRoom(
  cfg: OnlineConfig,
  acct: SupporterAccount,
  roomCodeRaw: string,
  guestDeckCode: string,
): Promise<{ ok: boolean; room?: PvpRoomInfo; error?: string }> {
  if (!isCloudConfigured(cfg) || acct.mode !== "supabase" || !acct.accessToken) {
    return { ok: false, error: "Sign in with a live Supabase account to join online PvP rooms." };
  }
  const code = roomCodeRaw.trim().toUpperCase();
  try {
    const res = await fetch(
      `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/tcg_battles?room_code=eq.${encodeURIComponent(code)}&status=eq.waiting`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${acct.accessToken}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          guest_id: acct.id,
          guest_handle: acct.handle,
          guest_deck_code: guestDeckCode,
          status: "active",
        }),
      },
    );
    const rows = (await res.json()) as {
      room_code: string;
      host_handle: string;
      guest_handle?: string;
      host_deck_code: string;
      guest_deck_code?: string;
      status: "waiting" | "active" | "finished";
      state_json?: TcgMatchState;
    }[];
    if (!res.ok || !rows.length) return { ok: false, error: `Room "${code}" not found or already full.` };
    const r = rows[0];
    return {
      ok: true,
      room: {
        roomCode: r.room_code,
        hostHandle: r.host_handle,
        guestHandle: r.guest_handle,
        hostDeckCode: r.host_deck_code,
        guestDeckCode: r.guest_deck_code,
        status: r.status,
        stateJson: r.state_json,
      },
    };
  } catch {
    return { ok: false, error: "Could not join room." };
  }
}

/** Push updated match state after a turn in an active Online PvP room. */
export async function syncOnlineRoomState(
  cfg: OnlineConfig,
  acct: SupporterAccount,
  roomCode: string,
  state: TcgMatchState,
): Promise<void> {
  if (!isCloudConfigured(cfg) || acct.mode !== "supabase" || !acct.accessToken) return;
  try {
    await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/tcg_battles?room_code=eq.${encodeURIComponent(roomCode)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${acct.accessToken}`,
      },
      body: JSON.stringify({
        state_json: state,
        host_goals: state.p1.goals,
        guest_goals: state.p2.goals,
        status: state.finished ? "finished" : "active",
        updated_at: new Date().toISOString(),
      }),
    });
  } catch {
    // Retry on next poll
  }
}

/** Poll the latest room state for Online PvP turn sync (authenticated participant). */
export async function fetchOnlineRoom(cfg: OnlineConfig, roomCode: string): Promise<PvpRoomInfo | null> {
  if (!isCloudConfigured(cfg)) return null;
  const acct = loadSavedAccount();
  const headers: Record<string, string> = { apikey: cfg.supabaseAnonKey };
  if (acct?.accessToken) headers.Authorization = `Bearer ${acct.accessToken}`;
  try {
    const res = await fetch(
      `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/tcg_battles?room_code=eq.${encodeURIComponent(roomCode)}&select=room_code,host_handle,guest_handle,host_deck_code,guest_deck_code,status,state_json`,
      { headers },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as {
      room_code: string;
      host_handle: string;
      guest_handle?: string;
      host_deck_code: string;
      guest_deck_code?: string;
      status: "waiting" | "active" | "finished";
      state_json?: TcgMatchState;
    }[];
    const r = rows[0];
    if (!r) return null;
    return {
      roomCode: r.room_code,
      hostHandle: r.host_handle,
      guestHandle: r.guest_handle,
      hostDeckCode: r.host_deck_code,
      guestDeckCode: r.guest_deck_code,
      status: r.status,
      stateJson: r.state_json,
    };
  } catch {
    return null;
  }
}
