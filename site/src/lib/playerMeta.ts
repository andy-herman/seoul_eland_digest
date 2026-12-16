// Search title and description for a player page. People search player names
// on their own ("손혁찬", "오스마르", "bae jun seo height"), so the snippet
// carries the facts they are after: club, position, number, height, age and
// the season's numbers.
import type { OfficialPlayerStats } from "./officialRoster";

type PlayerLike = {
  korName: string;
  englishName?: string;
  backNumber: string | number | null;
  height: string | number | null;
  birthday: string | null;
  stats?: OfficialPlayerStats;
};

export function playerMeta(player: PlayerLike, position: string, locale: "en" | "pt" | "ko") {
  const name = locale === "ko" ? player.korName : player.englishName ?? player.korName;
  const number = player.backNumber != null && String(player.backNumber).trim() !== "" ? String(player.backNumber).trim() : undefined;
  const height = player.height != null && String(player.height).trim() !== "" ? String(player.height).trim() : undefined;
  const born = player.birthday ? new Date(player.birthday).getUTCFullYear() : undefined;
  const stats = player.stats ?? {};
  const season = stats.season ?? 2026;
  const hasStats = stats.appearances != null;
  const count = (n: number | undefined, one: string, many: string) => `${n ?? 0} ${(n ?? 0) === 1 ? one : many}`;

  if (locale === "ko") {
    const facts = [number && `등번호 ${number}번`, height && `키 ${height}cm`, born && `${born}년생`].filter(Boolean).join(", ");
    const line = hasStats
      ? ` ${season} 시즌 K리그2 ${stats.appearances}경기 ${stats.goals ?? 0}골 ${stats.assists ?? 0}도움${stats.minutes ? `, ${stats.minutes.toLocaleString("ko-KR")}분 출전` : ""}.`
      : "";
    return {
      // Search Console showed player-name searches with impressions but no
      // clicks. Putting the season line in the title gives the snippet a reason
      // to be picked over the club and wiki profiles.
      title: hasStats
        ? `${name} ${season} 기록 ${stats.appearances}경기 ${stats.goals ?? 0}골 ${stats.assists ?? 0}도움 | 서울 이랜드 FC ${position}`
        : `${name} | 서울 이랜드 FC ${position} 프로필·기록`,
      description: `서울 이랜드 FC ${position} ${name}${facts ? `(${facts})` : ""}.${line} 시즌 기록, 경력, 출전 경기 리뷰를 모았다.`,
    };
  }

  if (locale === "pt") {
    const facts = [number && `camisa ${number}`, height && `${height} cm`, born && `nascido em ${born}`].filter(Boolean).join(", ");
    const line = hasStats
      ? ` Na K League 2 de ${season}: ${count(stats.appearances, "jogo", "jogos")}, ${count(stats.goals, "gol", "gols")} e ${count(stats.assists, "assistência", "assistências")}.`
      : "";
    return {
      title: `${name} | ${position} do Seoul E-Land FC: perfil e números`,
      description: `${name}${facts ? ` (${facts})` : ""}, ${position.toLowerCase()} do Seoul E-Land FC.${line} Perfil, carreira e jogos comentados.`,
    };
  }

  const facts = [number && `No. ${number}`, height && `${height} cm`, born && `born ${born}`].filter(Boolean).join(", ");
  const line = hasStats
    ? ` ${season} K League 2: ${count(stats.appearances, "appearance", "appearances")}, ${count(stats.goals, "goal", "goals")}, ${count(stats.assists, "assist", "assists")}.`
    : "";
  return {
    title: `${name} | Seoul E-Land FC ${position}: Profile and Stats`,
    description: `${name}${facts ? ` (${facts})` : ""}, Seoul E-Land FC ${position.toLowerCase()}.${line} Profile, career and match reports.`,
  };
}
