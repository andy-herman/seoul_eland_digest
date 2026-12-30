// Search titles, descriptions and related-match links for round reviews and
// previews, in all three editions. Searchers type both clubs ("용인fc 대 서울e",
// "gimpo fc vs sefc"), so every match page title names both clubs in home-away
// order, with the score once there is one, and the round.
import { koTeam } from "./teamNamesKo";
import { jaTeam } from "./teamNamesJa";

export type MatchLocale = "en" | "pt" | "ko" | "ja";

// Full English club names as K League 2 lists them; digests and previews use a
// mix of short and long forms in their frontmatter.
const EN_TEAM: Record<string, string> = {
  Yongin: "Yongin FC",
  Daegu: "Daegu FC",
  Gyeongnam: "Gyeongnam FC",
  Cheonan: "Cheonan City FC",
  "Cheonan City": "Cheonan City FC",
  "Gimpo Citizen": "Gimpo FC",
  "Gimhae FC": "Gimhae FC 2008",
  "Chungnam Asan": "Chungnam Asan FC",
  "Chungbuk Cheongju": "Chungbuk Cheongju FC",
  "Paju Frontier": "Paju Frontier FC",
  "Suwon Bluewings": "Suwon Samsung Bluewings",
  "Suwon Samsung": "Suwon Samsung Bluewings",
  "Seoul E-Land FC": "Seoul E-Land",
};

export function enTeam(name: string) {
  const trimmed = name.trim();
  return EN_TEAM[trimmed] ?? trimmed;
}

/** One key per club, whichever spelling the frontmatter used. */
export function teamKey(name: string) {
  return enTeam(name).toLowerCase();
}

function teamName(name: string, locale: MatchLocale) {
  if (locale === "ko") return name.startsWith("Seoul E-Land") ? "서울 이랜드" : koTeam(name, "full");
  if (locale === "ja") return name.startsWith("Seoul E-Land") ? "ソウルイーランド" : jaTeam(name, "full");
  return enTeam(name);
}

/** Seoul-first result ("L 2-4") to the home-first score line ("Yongin FC 4-2 Seoul E-Land"). */
export function scoreLine(opponent: string, venue: string | undefined, result: string | undefined, locale: MatchLocale) {
  const seoul = teamName("Seoul E-Land", locale);
  const other = teamName(opponent, locale);
  const away = venue === "away";
  const [home, visitor] = away ? [other, seoul] : [seoul, other];
  const score = String(result ?? "").split(" ")[1] ?? "";
  const [seoulGoals, otherGoals] = score.split("-");
  if (!seoulGoals || !otherGoals) {
    const joiner = locale === "ko" ? "대" : locale === "pt" ? "x" : "vs";
    return `${home} ${joiner} ${visitor}`;
  }
  const homeFirst = away ? `${otherGoals}-${seoulGoals}` : `${seoulGoals}-${otherGoals}`;
  // "L 1-2 aet": a playoff match decided in extra time.
  const aet = /\baet\b/i.test(String(result ?? "").split(" ").slice(2).join(" "));
  const suffix = aet ? (locale === "ko" ? " (연장)" : locale === "ja" ? "（延長戦）" : locale === "pt" ? " (na prorrogação)" : " (a.e.t.)") : "";
  return `${home} ${homeFirst} ${visitor}${suffix}`;
}

export function fixtureLine(opponent: string, venue: string | undefined, locale: MatchLocale) {
  return scoreLine(opponent, venue, undefined, locale);
}

export function reviewTitle(round: number, opponent: string, venue: string | undefined, result: string | undefined, locale: MatchLocale, stage?: string) {
  const line = scoreLine(opponent, venue, result, locale);
  const label = stageLabel(stage, locale);
  if (label) {
    if (locale === "ko") return `${line} | ${leagueOf(stage, "ko")} ${label} 리뷰`;
    if (locale === "ja") return `${line}｜${leagueOf(stage, "ja")}${label}レビュー`;
    if (locale === "pt") return `${line}: ${label} da ${leagueOf(stage, "en")}`;
    return `${line}: ${leagueOf(stage, "en")} ${label} Report`;
  }
  if (locale === "ko") return `${line} | K리그2 ${round}라운드 리뷰`;
  if (locale === "ja") return `${line}｜Kリーグ2第${round}節レビュー`;
  if (locale === "pt") return `${line}: rodada ${round} da K League 2`;
  return `${line}: K League 2 Round ${round} Report`;
}

// Playoff previews carry a `stage` key in place of a league round label. Their
// `round` stays numeric (35 for the semi-final, 36 for the final) so sorting and
// related-match links keep working.
const STAGE_LABEL: Record<string, Record<MatchLocale, string>> = {
  "playoff-semi-final": { en: "Playoff Semi-Final", pt: "semifinal dos playoffs", ko: "준플레이오프", ja: "準プレーオフ" },
  "playoff-final": { en: "Playoff Final", pt: "final dos playoffs", ko: "플레이오프", ja: "プレーオフ" },
  "promotion-playoff-leg-1": { en: "Promotion-Relegation Playoff, Leg 1", pt: "partida de ida do playoff de acesso", ko: "승강 플레이오프 1차전", ja: "昇降格プレーオフ第1戦" },
  "promotion-playoff-leg-2": { en: "Promotion-Relegation Playoff, Leg 2", pt: "partida de volta do playoff de acesso", ko: "승강 플레이오프 2차전", ja: "昇降格プレーオフ第2戦" },
};

/** The tie against K League 1's bottom club is a K League match, not a K League 2 one. */
export function leagueOf(stage: string | undefined, locale: MatchLocale) {
  const k1k2 = stage?.startsWith("promotion-playoff");
  if (locale === "ko") return k1k2 ? "K리그" : "K리그2";
  if (locale === "ja") return k1k2 ? "Kリーグ" : "Kリーグ2";
  return k1k2 ? "K League" : "K League 2";
}

export function stageLabel(stage: string | undefined, locale: MatchLocale) {
  return stage ? STAGE_LABEL[stage]?.[locale] : undefined;
}

/** "Round 34" / "Playoff Semi-Final", "Rodada 34" / "Semifinal dos playoffs", "34라운드" / "준플레이오프". */
export function roundText(round: number | string | undefined, stage: string | undefined, locale: MatchLocale) {
  const label = stageLabel(stage, locale);
  if (label) return locale === "pt" ? label.charAt(0).toUpperCase() + label.slice(1) : label;
  if (locale === "ko") return round ? `${round}라운드` : "라운드 미정";
  if (locale === "ja") return round ? `第${round}節` : "節未定";
  if (locale === "pt") return `Rodada ${round || "TBD"}`;
  return `Round ${round || "TBD"}`;
}

export function previewTitle(round: number | string, opponent: string, venue: string | undefined, locale: MatchLocale, stage?: string) {
  const line = fixtureLine(opponent, venue, locale);
  const label = stageLabel(stage, locale);
  if (label) {
    if (locale === "ko") return `${line} 프리뷰·예상 라인업 | ${leagueOf(stage, "ko")} ${label}`;
    if (locale === "ja") return `${line} プレビュー・予想スタメン｜${leagueOf(stage, "ja")}${label}`;
    if (locale === "pt") return `${line}: prévia da ${label} da ${leagueOf(stage, "en")}`;
    return `${line}: ${leagueOf(stage, "en")} ${label} Preview`;
  }
  if (locale === "ko") return `${line} 프리뷰·예상 라인업 | K리그2 ${round}라운드`;
  if (locale === "ja") return `${line} プレビュー・予想スタメン｜Kリーグ2第${round}節`;
  if (locale === "pt") return `${line}: prévia da rodada ${round} da K League 2`;
  return `${line}: K League 2 Round ${round} Preview`;
}

const DATE_LOCALE: Record<MatchLocale, string> = { en: "en-US", pt: "pt-BR", ko: "ko-KR", ja: "ja-JP" };

export function matchDate(date: Date | string, locale: MatchLocale, withWeekday = false) {
  const value = typeof date === "string" ? new Date(`${date.slice(0, 10)}T12:00:00Z`) : date;
  if (locale === "ko" && withWeekday) {
    // Korean style puts the weekday in brackets: 2026년 11월 29일(일).
    const day = value.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
    const weekday = value.toLocaleDateString("ko-KR", { weekday: "short", timeZone: "UTC" });
    return `${day}(${weekday})`;
  }
  return value.toLocaleDateString(DATE_LOCALE[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
    ...(withWeekday ? { weekday: "short" as const } : {}),
    timeZone: "UTC",
  });
}

/** The italic one-line summary each digest opens with. */
export function digestLede(body?: string) {
  const line = body?.match(/^>\s*\*?(.+?)\*?\s*$/m)?.[1]?.trim();
  return line?.replace(/\*+/g, "").replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g, "$1");
}

/** Cut at a sentence end before `max`, else at a word break with an ellipsis. */
export function clip(text: string, max = 155) {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  // A full stop followed by a space ends a sentence in all three languages
  // (Korean sentences end "다. ").
  const end = head.lastIndexOf(". ");
  if (end > max * 0.55) return head.slice(0, end + 1);
  // Japanese sentences end in "。" with no space after it.
  const jaEnd = head.lastIndexOf("。");
  if (jaEnd > max * 0.55) return head.slice(0, jaEnd + 1);
  if (!head.includes(" ")) return `${head.slice(0, max - 1)}…`;
  const space = head.lastIndexOf(" ");
  return `${head.slice(0, space > max * 0.6 ? space : max - 1).trimEnd()}…`;
}

export function reviewDescription(
  data: { round: number; opponent: string; venue?: string; result?: string; date: Date; stage?: string },
  body: string | undefined,
  locale: MatchLocale,
) {
  const line = scoreLine(data.opponent, data.venue, data.result, locale);
  const when = matchDate(data.date, locale);
  const lede = digestLede(body) ?? "";
  const stage = stageLabel(data.stage, locale);
  const lead =
    locale === "ko"
      ? `${when} ${leagueOf(data.stage, "ko")} ${stage ?? `${data.round}라운드`}, ${line}.`
      : locale === "ja"
        ? `${when}、${leagueOf(data.stage, "ja")}${stage ?? `第${data.round}節`}、${line}。`
      : locale === "pt"
        ? `${line}, ${stage ?? `rodada ${data.round}`} da ${leagueOf(data.stage, "en")}, ${when}.`
        : `${line}, ${leagueOf(data.stage, "en")} ${stage ?? `Round ${data.round}`}, ${when}.`;
  if (locale === "ja") return clip(lede ? `${lead}${lede}` : lead, 120);
  return clip(lede ? `${lead} ${lede}` : lead, locale === "ko" ? 150 : 160);
}

export function previewDescription(
  data: Record<string, string>,
  summary: string,
  locale: MatchLocale,
) {
  if (!data.round || !data.opponent) return summary;
  const when = data.date ? matchDate(data.date, locale, true) : "";
  const line = fixtureLine(data.opponent, data.venue_for_seoul, locale);
  const stage = stageLabel(data.stage, locale);
  const lead =
    locale === "ko"
      ? `${when ? `${when} ` : ""}${leagueOf(data.stage, "ko")} ${stage ?? `${data.round}라운드`} ${line}.`
      : locale === "ja"
        ? `${when ? `${when}、` : ""}${leagueOf(data.stage, "ja")}${stage ?? `第${data.round}節`}、${line}。`
      : locale === "pt"
        ? `${line}, ${stage ?? `rodada ${data.round}`} da ${leagueOf(data.stage, "en")}${when ? `, ${when}` : ""}.`
        : `${line}, ${leagueOf(data.stage, "en")} ${stage ?? `Round ${data.round}`}${when ? `, ${when}` : ""}.`;
  if (locale === "ja") return clip(`${lead}${summary}`, 120);
  return clip(`${lead} ${summary}`, locale === "ko" ? 150 : 160);
}
