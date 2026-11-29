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

export const STANDINGS_AS_OF = "Round 34 (2026-11-29), final table";

/**
 * Final, after Round 34: Suwon Samsung champions, Suwon FC promoted, Seoul E-Land
 * third, Daegu fourth, Hwaseong fifth and Busan sixth into the playoffs.
 */
export const RACE_STATUS: Record<string, RaceStatus> = {
  "suwon-samsung": "champions",
  "suwon-fc": "promoted",
  daegu: "playoffs",
  "seoul-e-land": "playoffs",
  "busan-ipark": "playoffs",
  hwaseong: "playoffs",
};

// Final 2026 table. Round 34: Gyeongnam 0-2 Seoul E-Land, Cheonan 1-1 Daegu,
// Gimpo 0-1 Hwaseong, Chungnam Asan 0-0 Busan, Jeonnam 2-2 Suwon Samsung,
// Suwon FC 3-3 Chungbuk Cheongju, Yongin 1-2 Paju, Gimhae 0-2 Seongnam (Ansan bye).
// Cross-checked: every club 32 played, total goals for = total goals against = 744.
export const CLUB_RECORDS: ClubRecord[] = [
  // Promotion contenders, shown in the race table.
  { slug: "suwon-samsung", name: "Suwon Samsung Bluewings", played: 32, won: 21, drawn: 7, lost: 4, goalsFor: 57, goalsAgainst: 28, tracked: true },
  { slug: "seoul-e-land", name: "Seoul E-Land", played: 32, won: 18, drawn: 7, lost: 7, goalsFor: 60, goalsAgainst: 39, tracked: true },
  { slug: "suwon-fc", name: "Suwon FC", played: 32, won: 18, drawn: 10, lost: 4, goalsFor: 61, goalsAgainst: 34, tracked: true },
  { slug: "daegu", name: "Daegu FC", played: 32, won: 17, drawn: 9, lost: 6, goalsFor: 62, goalsAgainst: 41, tracked: true },
  { slug: "hwaseong", name: "Hwaseong FC", played: 32, won: 14, drawn: 9, lost: 9, goalsFor: 46, goalsAgainst: 33, tracked: true },
  { slug: "busan-ipark", name: "Busan IPark", played: 32, won: 14, drawn: 8, lost: 10, goalsFor: 47, goalsAgainst: 38, tracked: true },

  // Rest of the division. Ratings only; not shown in the race table.
  { slug: "chungnam-asan", name: "Chungnam Asan", played: 32, won: 11, drawn: 12, lost: 9, goalsFor: 43, goalsAgainst: 35 },
  { slug: "gimpo", name: "Gimpo FC", played: 32, won: 9, drawn: 12, lost: 11, goalsFor: 39, goalsAgainst: 43 },
  { slug: "gyeongnam", name: "Gyeongnam FC", played: 32, won: 9, drawn: 11, lost: 12, goalsFor: 34, goalsAgainst: 42 },
  { slug: "seongnam", name: "Seongnam FC", played: 32, won: 9, drawn: 11, lost: 12, goalsFor: 39, goalsAgainst: 40 },
  { slug: "yongin", name: "Yongin FC", played: 32, won: 7, drawn: 12, lost: 13, goalsFor: 39, goalsAgainst: 52 },
  { slug: "paju", name: "Paju Frontier", played: 32, won: 10, drawn: 8, lost: 14, goalsFor: 33, goalsAgainst: 39 },
  { slug: "cheongju", name: "Chungbuk Cheongju", played: 32, won: 6, drawn: 16, lost: 10, goalsFor: 39, goalsAgainst: 52 },
  { slug: "cheonan", name: "Cheonan City", played: 32, won: 8, drawn: 13, lost: 11, goalsFor: 41, goalsAgainst: 43 },
  { slug: "ansan", name: "Ansan Greeners", played: 32, won: 8, drawn: 5, lost: 19, goalsFor: 37, goalsAgainst: 60 },
  { slug: "jeonnam", name: "Jeonnam Dragons", played: 32, won: 5, drawn: 11, lost: 16, goalsFor: 40, goalsAgainst: 59 },
  { slug: "gimhae", name: "Gimhae FC", played: 32, won: 3, drawn: 9, lost: 20, goalsFor: 27, goalsAgainst: 66 },
];

/** The regular season is over: nothing left to project. */
export const RIVAL_FIXTURES: RivalFixture[] = [];
