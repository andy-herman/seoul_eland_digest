import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { getPreMatchPreviews } from "../lib/prematchPreviews";
import { safeGetCollection } from "../lib/safeContent";
import { getOfficialRosterWithPhotos } from "../lib/officialRoster";
import { getTeamProfiles } from "../lib/teamProfiles";
import { games as crewGames } from "../crew/rounds";

// Hand-rolled sitemap (no @astrojs/sitemap; see rss.xml.ts for why). Covers
// every content-driven route plus the section pages, team pages and player
// pages. URLs have no trailing slash, matching the canonical tags. Player pages
// come from the same roster fetch that builds them; if that fetch fails the
// sitemap simply leaves them out rather than failing the build.

const STATIC_PATHS = [
  ...["", "/ko", "/pt"].flatMap(prefix => crewGames.map(game => `${prefix}/play/${game}`)),
  "/",
  "/rounds",
  "/pt/rounds",
  "/ko/rounds",
  "/matches",
  "/previews",
  "/tracker",
  "/forecasts",
  "/transfers",
  "/playoffs",
  "/korean-cup",
  "/guides",
  "/articles",
  "/articles/season-review",
  "/players",
  "/play",
  "/play/penalty-party",
  "/play/dribble-dash",
  "/play/balloon-battle",
  "/play/head-to-head",
  "/play/mascot-kart",
  "/play/seoul-song",
  "/play/take-five",
  "/play/paw-hunt",
  "/play/clap-for-seoul",
  "/play/yut-nori",
  "/play/tifo-master",
  "/play/k-league-clash",
  "/play/bank-shot",
  "/play/squad-drop",
  "/play/defend-mokdong",
  "/play/quiz-night",
  "/play/keepy-uppy",
  "/support",
  "/pt/support",
  "/ko/support",
  "/about",
  "/pt/about",
  "/ko/about",
  "/privacy",
  "/pt/privacy",
  "/ko/privacy",
  "/terms",
  "/pt/terms",
  "/ko/terms",
  "/credits",
  "/pt/credits",
  "/ko/credits",
  "/pt",
  "/pt/matches",
  "/pt/previews",
  "/pt/tracker",
  "/pt/forecasts",
  "/pt/transfers",
  "/pt/playoffs",
  "/pt/korean-cup",
  "/pt/guides",
  "/pt/articles",
  "/pt/articles/season-review",
  "/pt/players",
  "/pt/play",
  "/pt/play/penalty-party",
  "/pt/play/dribble-dash",
  "/pt/play/balloon-battle",
  "/pt/play/head-to-head",
  "/pt/play/mascot-kart",
  "/pt/play/seoul-song",
  "/pt/play/take-five",
  "/pt/play/paw-hunt",
  "/pt/play/clap-for-seoul",
  "/pt/play/yut-nori",
  "/pt/play/tifo-master",
  "/pt/play/k-league-clash",
  "/pt/play/bank-shot",
  "/pt/play/squad-drop",
  "/pt/play/defend-mokdong",
  "/pt/play/quiz-night",
  "/pt/play/keepy-uppy",
  "/ko",
  "/ko/matches",
  "/ko/previews",
  "/ko/tracker",
  "/ko/forecasts",
  "/ko/transfers",
  "/ko/playoffs",
  "/ko/korean-cup",
  "/ko/guides",
  "/ko/articles",
  "/ko/articles/season-review",
  "/ko/players",
  "/ko/play",
  "/ko/play/k-league-clash",
  "/ko/play/bank-shot",
  "/ko/play/squad-drop",
  "/ja",
  "/ja/rounds",
  "/ja/matches",
  "/ja/previews",
  "/ja/tracker",
  "/ja/forecasts",
  "/ja/transfers",
  "/ja/playoffs",
  "/ja/korean-cup",
  "/ja/guides",
  "/ja/articles",
  "/ja/articles/season-review",
  "/ja/players",
  "/ja/support",
  "/ja/about",
  "/ja/privacy",
  "/ja/terms",
  "/ja/credits",
];

export async function GET(context: APIContext) {
  const site = (context.site ?? new URL("https://seoulelanddigest.com")).href.replace(/\/$/, "");

  const lastmods = new Map<string, string>();
  const paths: string[] = [...STATIC_PATHS];
  // lastmod only where we know it: the date in a piece's frontmatter (articles
  // move it forward when they are refreshed). Never later than the build, since
  // previews are dated by their match day.
  const today = new Date().toISOString().slice(0, 10);
  const add = (path: string, date?: Date | string) => {
    paths.push(path);
    if (!date) return;
    const day = (date instanceof Date ? date.toISOString() : String(date)).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) lastmods.set(path, day > today ? today : day);
  };

  const digests = await getCollection("digests");
  for (const digest of digests) {
    add(`/rounds/${digest.id.replace(/\.md$/, "")}`, digest.data.date);
  }
  const digestsPt = await getCollection("digestsPt");
  for (const digest of digestsPt) {
    add(`/pt/rounds/${digest.id.replace(/\.md$/, "")}`, digest.data.date);
  }
  const digestsKo = await safeGetCollection("digestsKo");
  for (const digest of digestsKo) {
    add(`/ko/rounds/${digest.id.replace(/\.md$/, "")}`, digest.data.date);
  }
  const digestsJa = await safeGetCollection("digestsJa");
  for (const digest of digestsJa) {
    add(`/ja/rounds/${digest.id.replace(/\.md$/, "")}`, digest.data.date);
  }

  for (const preview of getPreMatchPreviews("en")) {
    add(`/previews/${preview.slug}`, preview.data.date);
  }
  for (const preview of getPreMatchPreviews("pt")) {
    add(`/pt/previews/${preview.slug}`, preview.data.date);
  }
  for (const preview of getPreMatchPreviews("ko")) {
    add(`/ko/previews/${preview.slug}`, preview.data.date);
  }
  for (const preview of getPreMatchPreviews("ja")) {
    add(`/ja/previews/${preview.slug}`, preview.data.date);
  }

  const guides = await getCollection("guides");
  for (const guide of guides) {
    add(`/guides/${guide.id.replace(/\.md$/, "")}`, guide.data.updated ?? guide.data.date);
  }
  const guidesPt = await getCollection("guidesPt");
  for (const guide of guidesPt) {
    add(`/pt/guides/${guide.id.replace(/\.md$/, "")}`, guide.data.updated ?? guide.data.date);
  }
  const guidesKo = await safeGetCollection("guidesKo");
  for (const guide of guidesKo) {
    add(`/ko/guides/${guide.id.replace(/\.md$/, "")}`, guide.data.updated ?? guide.data.date);
  }
  const guidesJa = await safeGetCollection("guidesJa");
  for (const guide of guidesJa) {
    add(`/ja/guides/${guide.id.replace(/\.md$/, "")}`, guide.data.updated ?? guide.data.date);
  }
  const articles = await getCollection("articles");
  for (const article of articles) {
    add(`/articles/${article.id.replace(/\.md$/, "")}`, article.data.updated ?? article.data.date);
  }
  const articlesPt = await getCollection("articlesPt");
  for (const article of articlesPt) {
    add(`/pt/articles/${article.id.replace(/\.md$/, "")}`, article.data.updated ?? article.data.date);
  }
  const articlesKo = await safeGetCollection("articlesKo");
  for (const article of articlesKo) {
    add(`/ko/articles/${article.id.replace(/\.md$/, "")}`, article.data.updated ?? article.data.date);
  }
  const articlesJa = await safeGetCollection("articlesJa");
  for (const article of articlesJa) {
    add(`/ja/articles/${article.id.replace(/\.md$/, "")}`, article.data.updated ?? article.data.date);
  }

  const koreanCup = await getCollection("koreanCup");
  for (const article of koreanCup) {
    add(`/korean-cup/${article.id.replace(/\.md$/, "")}`, article.data.date);
  }
  const koreanCupPt = await getCollection("koreanCupPt");
  for (const article of koreanCupPt) {
    add(`/pt/korean-cup/${article.id.replace(/\.md$/, "")}`, article.data.date);
  }
  const koreanCupKo = await safeGetCollection("koreanCupKo");
  for (const article of koreanCupKo) {
    add(`/ko/korean-cup/${article.id.replace(/\.md$/, "")}`, article.data.date);
  }
  const koreanCupJa = await safeGetCollection("koreanCupJa");
  for (const article of koreanCupJa) {
    add(`/ja/korean-cup/${article.id.replace(/\.md$/, "")}`, article.data.date);
  }

  const places = await getCollection("places");
  for (const place of places) {
    paths.push(`/places/${place.id.replace(/\.md$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);
  }

  for (const team of getTeamProfiles()) {
    paths.push(`/teams/${team.slug}`);
  }

  try {
    const roster = await getOfficialRosterWithPhotos();
    for (const prefix of ["", "/pt", "/ko", "/ja"]) {
      // A player with no English name mapping slugifies to "", which would
      // emit the squad index with a trailing slash. Skip those.
      for (const player of roster) if (player.slug) paths.push(`${prefix}/players/${player.slug}`);
    }
  } catch {
    // Roster unavailable: crawlers still reach player pages through /players.
  }

  const urls = [...new Set(paths)]
    .map((path) => {
      const lastmod = lastmods.get(path);
      return `  <url><loc>${site}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
