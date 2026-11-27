// K League 2 records and remaining fixtures for the promotion projection.
//
// ---------------------------------------------------------------------------
// HOW TO UPDATE AFTER EACH ROUND
//   1. Update the played/won/drawn/lost/goalsFor/goalsAgainst numbers in
//      CLUB_RECORDS from the league table.
//   2. Delete the fixtures that have now been played from REMAINING_FIXTURES.
//   3. Bump STANDINGS_AS_OF.
// Seoul E-Land's own row must match data/fixtures.yaml. Everything else comes
// from the published table.
// ---------------------------------------------------------------------------
//
// All 17 clubs are listed so that opponent strength in the model is a real
// rating rather than an assumption. Only clubs flagged `tracked: true` appear
// in the race table.
//
// REMAINING_FIXTURES holds every remaining fixture involving a tracked club,
// listed exactly once. Matches between two tracked clubs appear a single time.
// Bye rounds are simply absent: Suwon Samsung R27, Daegu R28, Seoul E-Land R30,
// Busan R31, Hwaseong R33. Suwon FC have used both byes and play every round.
//
// Sources: TheFishy K League 2 table and Transfermarkt club schedules,
// cross-checked against data/fixtures.yaml for every Seoul E-Land fixture.

import type { ClubRecord, RaceStatus, RivalFixture } from "./seasonTracker";

export const STANDINGS_AS_OF = "Round 33 (2026-11-22)";

/** Settled as of Round 33: Suwon Samsung champions, Suwon FC promoted, third to sixth fixed. */
export const RACE_STATUS: Record<string, RaceStatus> = {
  "suwon-samsung": "champions",
  "suwon-fc": "promoted",
  daegu: "playoffs",
  "seoul-e-land": "playoffs",
  "busan-ipark": "playoffs",
  hwaseong: "playoffs",
};

export const CLUB_RECORDS: ClubRecord[] = [
  // Promotion contenders, shown in the race table.
  { slug: "suwon-samsung", name: "Suwon Samsung Bluewings", played: 31, won: 21, drawn: 6, lost: 4, goalsFor: 55, goalsAgainst: 26, tracked: true },
  { slug: "seoul-e-land", name: "Seoul E-Land", played: 31, won: 17, drawn: 7, lost: 7, goalsFor: 58, goalsAgainst: 39, tracked: true },
  { slug: "suwon-fc", name: "Suwon FC", played: 31, won: 18, drawn: 9, lost: 4, goalsFor: 58, goalsAgainst: 31, tracked: true },
  { slug: "daegu", name: "Daegu FC", played: 31, won: 17, drawn: 8, lost: 6, goalsFor: 61, goalsAgainst: 40, tracked: true },
  { slug: "hwaseong", name: "Hwaseong FC", played: 31, won: 13, drawn: 9, lost: 9, goalsFor: 45, goalsAgainst: 33, tracked: true },
  { slug: "busan-ipark", name: "Busan IPark", played: 31, won: 14, drawn: 7, lost: 10, goalsFor: 47, goalsAgainst: 38, tracked: true },

  // Rest of the division. Ratings only; not shown in the race table.
  { slug: "chungnam-asan", name: "Chungnam Asan", played: 31, won: 11, drawn: 11, lost: 9, goalsFor: 43, goalsAgainst: 35 },
  { slug: "gimpo", name: "Gimpo FC", played: 31, won: 9, drawn: 12, lost: 10, goalsFor: 39, goalsAgainst: 42 },
  { slug: "gyeongnam", name: "Gyeongnam FC", played: 31, won: 9, drawn: 11, lost: 11, goalsFor: 34, goalsAgainst: 40 },
  { slug: "seongnam", name: "Seongnam FC", played: 31, won: 8, drawn: 11, lost: 12, goalsFor: 37, goalsAgainst: 40 },
  { slug: "yongin", name: "Yongin FC", played: 31, won: 7, drawn: 12, lost: 12, goalsFor: 38, goalsAgainst: 50 },
  { slug: "paju", name: "Paju Frontier", played: 31, won: 9, drawn: 8, lost: 14, goalsFor: 31, goalsAgainst: 38 },
  { slug: "cheongju", name: "Chungbuk Cheongju", played: 31, won: 6, drawn: 15, lost: 10, goalsFor: 36, goalsAgainst: 49 },
  { slug: "cheonan", name: "Cheonan City", played: 31, won: 8, drawn: 12, lost: 11, goalsFor: 40, goalsAgainst: 42 },
  { slug: "ansan", name: "Ansan Greeners", played: 32, won: 8, drawn: 5, lost: 19, goalsFor: 37, goalsAgainst: 60 },
  { slug: "jeonnam", name: "Jeonnam Dragons", played: 31, won: 5, drawn: 10, lost: 16, goalsFor: 38, goalsAgainst: 57 },
  { slug: "gimhae", name: "Gimhae FC", played: 31, won: 3, drawn: 9, lost: 19, goalsFor: 27, goalsAgainst: 64 },
];

export const RIVAL_FIXTURES: RivalFixture[] = [
  // --- Round 34 ---
  { round: 34, home: "gyeongnam", away: "seoul-e-land" },
  { round: 34, home: "jeonnam", away: "suwon-samsung" },
  { round: 34, home: "chungnam-asan", away: "busan-ipark" },
  { round: 34, home: "gimpo", away: "hwaseong" },
  { round: 34, home: "suwon-fc", away: "cheongju" },
  { round: 34, home: "cheonan", away: "daegu" },
];
