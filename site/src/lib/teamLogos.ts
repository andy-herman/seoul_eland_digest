import { withBase } from "./paths";

export function normaliseTeamName(teamName: string) {
  return teamName.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const RAW_TEAM_LOGOS: Record<string, string> = {
  "Ansan Greeners": "/assets/teams/ansan-greeners.svg",
  "Busan IPark": "/assets/teams/busan-ipark.svg",
  Cheonan: "/assets/teams/cheonan.svg",
  "Chungnam Asan": "/assets/teams/chungnam-asan.svg",
  Daegu: "/assets/teams/daegu.svg",
  "Daegu FC": "/assets/teams/daegu.svg",
  "Gimpo Citizen": "/assets/teams/gimpo-citizen.svg",
  Gyeongnam: "/assets/teams/gyeongnam.svg",
  "Hwaseong FC": "/assets/teams/hwaseong-fc.svg",
  "Paju Frontier": "/assets/teams/paju-frontier.png",
  "Seoul E-Land FC": "/assets/crest.png",
  "Seongnam FC": "/assets/teams/seongnam-fc.png",
  Seongnam: "/assets/teams/seongnam-fc.png",
  "Suwon Bluewings": "/assets/teams/suwon-bluewings.svg",
  "Suwon Samsung": "/assets/teams/suwon-bluewings.svg",
  "Suwon Samsung Bluewings": "/assets/teams/suwon-bluewings.svg",
  "Chungnam Asan FC": "/assets/teams/chungnam-asan.svg",
  "Gimpo FC": "/assets/teams/gimpo-citizen.svg",
  "Gyeongnam FC": "/assets/teams/gyeongnam.svg",
  "Cheonan City": "/assets/teams/cheonan.svg",
  "Busan I'Park": "/assets/teams/busan-ipark.svg",
  "Suwon FC": "/assets/teams/suwon-fc.png",
  "Jeonnam Dragons": "/assets/teams/jeonnam-dragons.png",
  Jeonnam: "/assets/teams/jeonnam-dragons.png",
  "Chungbuk Cheongju": "/assets/teams/chungbuk-cheongju.png",
  Cheongju: "/assets/teams/chungbuk-cheongju.png",
  "Gimhae FC": "/assets/teams/gimhae-fc.png",
  Gimhae: "/assets/teams/gimhae-fc.png",
  // K League 1 opponent in the 2026 promotion-relegation tie. Served from the official
  // K League emblem CDN (already allowed in vercel.json's img-src and used by
  // KoreanCupBracket.astro) rather than a local copy.
  "Gwangju FC": "https://www.kleague.com/assets/images/emblem/emblem_K22.png",
  Gwangju: "https://www.kleague.com/assets/images/emblem/emblem_K22.png",
  Yongin: "/assets/teams/yongin-fc.svg",
  "Yongin FC": "/assets/teams/yongin-fc.svg",
};

const TEAM_LOGOS = Object.fromEntries(
  Object.entries(RAW_TEAM_LOGOS).map(([teamName, logo]) => [normaliseTeamName(teamName), logo]),
);

export function getTeamLogo(teamName: string) {
  const logo = TEAM_LOGOS[normaliseTeamName(teamName)];
  return logo ? withBase(logo) : undefined;
}

export function getTeamInitials(teamName: string) {
  return teamName
    .replace(/\b(fc|ipark)\b/gi, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/**
 * Home and away crest paths (site-relative, without the base) for a Seoul
 * E-Land match, for the share card. Undefined when either crest is missing or
 * not served from this site, so the card falls back to the masthead mark.
 */
export function matchCrests(opponent?: string, venue?: string): [string, string] | undefined {
  if (!opponent) return undefined;
  const seoul = RAW_TEAM_LOGOS["Seoul E-Land FC"];
  const other = TEAM_LOGOS[normaliseTeamName(opponent)];
  if (!other || !other.startsWith("/")) return undefined;
  return venue === "away" ? [other, seoul] : [seoul, other];
}
