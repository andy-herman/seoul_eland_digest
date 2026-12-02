// Season tracker data and projection model.
//
// Two separate things live here and they must not be confused:
//
//  1. PREDICTIONS  - the round-by-round calls we published in the second
//     round robin preview on 2026-07-12, before any of those matches were
//     played. These never change. They are the thing being graded.
//
//  2. THE MODEL    - a transparent expected-points calculation used to
//     project the rest of the season for every promotion contender. This
//     is recomputed from current form every time results are added, so it
//     moves during the season. It is a projection, not a prediction.
//
// Seoul E-Land's actual results always come from `matches.ts`, which is the
// single source of truth in this repo and mirrors data/fixtures.yaml.

import { fixtures, type MatchFixture } from "./matches";

export type Outcome = "W" | "D" | "L";

/** A published, pre-season-half call from the R18-R34 preview. */
export interface PublishedPrediction {
  round: number;
  opponent: string;
  venue: "home" | "away";
  predicted: Outcome;
  /** Simulation probabilities behind a revised call (September set only). */
  probabilities?: { W: number; D: number; L: number };
  /** Expected points from the simulation, used for the revised running line. */
  expectedPoints?: number;
}

/**
 * Our published calls for the second round robin, verbatim from
 * "Second Round Robin Preview: The Playoff Run-In" (2026-07-12).
 * Summed: 9 wins, 4 draws, 3 losses = 31 points.
 */
export const SEOUL_PREDICTIONS: PublishedPrediction[] = [
  { round: 18, opponent: "Suwon FC", venue: "away", predicted: "D" },
  { round: 19, opponent: "Cheonan", venue: "home", predicted: "W" },
  { round: 20, opponent: "Busan IPark", venue: "away", predicted: "L" },
  { round: 21, opponent: "Hwaseong FC", venue: "away", predicted: "L" },
  { round: 22, opponent: "Ansan Greeners", venue: "home", predicted: "W" },
  { round: 23, opponent: "Paju Frontier", venue: "home", predicted: "W" },
  { round: 24, opponent: "Seongnam FC", venue: "away", predicted: "D" },
  { round: 25, opponent: "Chungbuk Cheongju", venue: "away", predicted: "L" },
  { round: 26, opponent: "Suwon Bluewings", venue: "home", predicted: "D" },
  { round: 27, opponent: "Daegu", venue: "home", predicted: "W" },
  { round: 28, opponent: "Gimpo Citizen", venue: "away", predicted: "W" },
  { round: 29, opponent: "Gimhae FC", venue: "home", predicted: "W" },
  { round: 31, opponent: "Yongin", venue: "away", predicted: "D" },
  { round: 32, opponent: "Jeonnam Dragons", venue: "home", predicted: "W" },
  { round: 33, opponent: "Chungnam Asan", venue: "home", predicted: "W" },
  { round: 34, opponent: "Gyeongnam", venue: "away", predicted: "W" },
];

/**
 * Seoul E-Land's record at the moment the preview was written, after
 * Round 16 and before the Round 17 bye. The preview projected a final
 * total of 60 points by adding its predicted 31 to this 29.
 */
export const PREVIEW_BASELINE = {
  round: 16,
  played: 16,
  points: 29,
  goalsFor: 28,
  goalsAgainst: 19,
} as const;

/**
 * REVISED PREDICTIONS. A second, separate set of calls published on
 * 2026-09-07 in "Final Stretch Revisited: New Predictions Based on AI
 * Simulations", after Round 25. Built from a Monte Carlo model fed with
 * form, home/away splits, head-to-head, availability and card counts.
 * Like the July set, these are frozen the moment they are published and
 * graded on their own line. They never overwrite the July calls.
 *
 * The calls form a coherent predicted record (4W 3D 1L = 15 points), built
 * like the July sheet: the model's expected record first, then each result
 * placed where it is most likely. Eight independent "most likely" results
 * would all be wins and would read 69 points against an expected 60, which
 * is not a prediction anyone believes. Each entry also carries the model's
 * W/D/L probabilities and expected points for that round.
 */
export const REVISED_PUBLISHED_ON = "2026-09-07";

/** Seoul E-Land's record when the revised calls were published (after R25). */
export const REVISED_BASELINE = {
  round: 25,
  played: 24,
  points: 45,
} as const;

export const SEOUL_REVISED_PREDICTIONS: PublishedPrediction[] = [
  { round: 26, opponent: "Suwon Bluewings", venue: "home", predicted: "D", probabilities: { W: 0.38, D: 0.32, L: 0.31 }, expectedPoints: 1.45 },
  { round: 27, opponent: "Daegu", venue: "home", predicted: "D", probabilities: { W: 0.47, D: 0.30, L: 0.23 }, expectedPoints: 1.71 },
  { round: 28, opponent: "Gimpo Citizen", venue: "away", predicted: "W", probabilities: { W: 0.54, D: 0.28, L: 0.19 }, expectedPoints: 1.89 },
  { round: 29, opponent: "Gimhae FC", venue: "home", predicted: "W", probabilities: { W: 0.83, D: 0.13, L: 0.04 }, expectedPoints: 2.61 },
  { round: 31, opponent: "Yongin", venue: "away", predicted: "L", probabilities: { W: 0.43, D: 0.28, L: 0.28 }, expectedPoints: 1.59 },
  { round: 32, opponent: "Jeonnam Dragons", venue: "home", predicted: "W", probabilities: { W: 0.68, D: 0.21, L: 0.11 }, expectedPoints: 2.25 },
  { round: 33, opponent: "Chungnam Asan", venue: "home", predicted: "W", probabilities: { W: 0.59, D: 0.26, L: 0.15 }, expectedPoints: 2.03 },
  { round: 34, opponent: "Gyeongnam", venue: "away", predicted: "D", probabilities: { W: 0.43, D: 0.32, L: 0.25 }, expectedPoints: 1.61 },
];

/** The simulation's expected final total (mean of 20000 runs). The sheet above sums to the same number: 45 + 15. */
export const REVISED_PROJECTED_FINAL = 60.1;
export const REVISED_P_TOP2 = 0.37;

export const POINTS_FOR: Record<Outcome, number> = { W: 3, D: 1, L: 0 };

/** Derive the actual outcome of a played Seoul fixture. */
export function outcomeOf(match: MatchFixture): Outcome | undefined {
  const letter = match.result?.trim().charAt(0).toUpperCase();
  return letter === "W" || letter === "D" || letter === "L" ? letter : undefined;
}

export interface TrackedRound {
  round: number;
  date: string;
  opponent: string;
  venue: "home" | "away";
  predicted: Outcome;
  actual?: Outcome;
  score?: string;
  /** Cumulative points if every prediction had come true. */
  predictedCumulative: number;
  /** Cumulative points actually banked, only defined once played. */
  actualCumulative?: number;
  hit?: boolean;
  /** The September revised call, only for rounds after REVISED_BASELINE. */
  revised?: Outcome;
  /** Cumulative points if every revised call came true, from the R25 baseline. */
  revisedCumulative?: number;
  revisedHit?: boolean;
  /** Simulation probability of the revised call itself (0..1). */
  revisedConfidence?: number;
}

/**
 * Join our published predictions to the real results in matches.ts.
 * Both cumulative lines start from the preview baseline of 29 points so
 * the chart compares like with like. The revised line starts from the
 * actual 45 points Seoul had after Round 25.
 */
export function buildTrackedRounds(): TrackedRound[] {
  const byRound = new Map(fixtures.map((f) => [f.round, f]));
  const revisedByRound = new Map(SEOUL_REVISED_PREDICTIONS.map((p) => [p.round, p]));
  let predictedTotal = PREVIEW_BASELINE.points;
  let actualTotal = PREVIEW_BASELINE.points;
  let revisedTotal = REVISED_BASELINE.points;
  let stillPlayed = true;

  return SEOUL_PREDICTIONS.map((prediction) => {
    const fixture = byRound.get(prediction.round);
    const actual = fixture ? outcomeOf(fixture) : undefined;
    const revisedCall = revisedByRound.get(prediction.round);

    predictedTotal += POINTS_FOR[prediction.predicted];
    if (actual && stillPlayed) {
      actualTotal += POINTS_FOR[actual];
    } else {
      stillPlayed = false;
    }
    if (revisedCall) {
      revisedTotal += POINTS_FOR[revisedCall.predicted];
    }

    return {
      round: prediction.round,
      date: fixture?.date ?? "",
      opponent: prediction.opponent,
      venue: prediction.venue,
      predicted: prediction.predicted,
      actual,
      score: actual ? fixture?.result : undefined,
      predictedCumulative: predictedTotal,
      actualCumulative: actual ? actualTotal : undefined,
      hit: actual ? actual === prediction.predicted : undefined,
      revised: revisedCall?.predicted,
      revisedCumulative: revisedCall ? revisedTotal : undefined,
      revisedHit: revisedCall && actual ? actual === revisedCall.predicted : undefined,
      revisedConfidence: revisedCall?.probabilities?.[revisedCall.predicted],
    };
  });
}

// ---------------------------------------------------------------------------
// Rivals and the projection model
// ---------------------------------------------------------------------------

export interface ClubRecord {
  slug: string;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  /** Show this club in the race table. Untracked clubs still supply a rating. */
  tracked?: boolean;
}

export interface RivalFixture {
  round: number;
  /** Club slug of the home side. */
  home: string;
  /** Club slug of the away side. */
  away: string;
}

export function pointsOf(club: ClubRecord) {
  return club.won * 3 + club.drawn;
}

export function goalDifference(club: ClubRecord) {
  return club.goalsFor - club.goalsAgainst;
}

/**
 * Home advantage expressed in points per game. Derived from the league's
 * own home and away splits rather than assumed, then applied as a rating
 * bump to whichever side is at home.
 */
export const HOME_ADVANTAGE = 0.35;

/**
 * Expected-points model.
 *
 * Each club's rating is simply its points per game so far. The home side
 * gets HOME_ADVANTAGE added. The gap between ratings is mapped to
 * win/draw/loss probabilities with a logistic curve, and the draw share
 * shrinks as the gap widens, which is what actually happens in football.
 *
 * It is deliberately simple so the output can be explained on the page.
 */
export function forecastFixture(homeRating: number, awayRating: number) {
  const gap = homeRating + HOME_ADVANTAGE - awayRating;
  const drawShare = Math.max(0.16, 0.3 - Math.abs(gap) * 0.09);
  const decisive = 1 - drawShare;
  const homeShare = 1 / (1 + Math.exp(-gap * 1.35));
  const homeWin = decisive * homeShare;
  const awayWin = decisive * (1 - homeShare);
  return {
    homeWin,
    draw: drawShare,
    awayWin,
    homeExpectedPoints: homeWin * 3 + drawShare,
    awayExpectedPoints: awayWin * 3 + drawShare,
  };
}

export interface ProjectedClub {
  slug: string;
  name: string;
  played: number;
  points: number;
  goalDifference: number;
  remaining: number;
  /** Points expected from remaining fixtures under the model. */
  expectedRemaining: number;
  /** Points now plus expected remaining. */
  projectedFinal: number;
}

/**
 * Project clubs to the end of the season by running the model over their
 * remaining fixtures.
 *
 * `records` should contain every club in the division so that opponent
 * ratings are real rather than assumed. Only clubs flagged `tracked` are
 * returned, which is how the race table stays to the promotion contenders
 * while still modelling their matches against the rest of the league.
 */
export function projectSeason(
  records: ClubRecord[],
  rivalFixtures: RivalFixture[],
  overrides: Record<string, number> = {},
): ProjectedClub[] {
  const bySlug = new Map(records.map((r) => [r.slug, r]));
  const leagueAverage =
    records.length > 0
      ? records.reduce((sum, r) => sum + pointsOf(r) / Math.max(1, r.played), 0) / records.length
      : 1.3;

  const ratingOf = (slug: string) => {
    if (overrides[slug] !== undefined) return overrides[slug];
    const club = bySlug.get(slug);
    if (!club) return leagueAverage;
    return pointsOf(club) / Math.max(1, club.played);
  };

  const expected = new Map<string, number>();
  const remaining = new Map<string, number>();

  for (const fixture of rivalFixtures) {
    const forecast = forecastFixture(ratingOf(fixture.home), ratingOf(fixture.away));
    expected.set(fixture.home, (expected.get(fixture.home) ?? 0) + forecast.homeExpectedPoints);
    remaining.set(fixture.home, (remaining.get(fixture.home) ?? 0) + 1);
    expected.set(fixture.away, (expected.get(fixture.away) ?? 0) + forecast.awayExpectedPoints);
    remaining.set(fixture.away, (remaining.get(fixture.away) ?? 0) + 1);
  }

  return records
    .filter((club) => club.tracked)
    .map((club) => {
      const expectedRemaining = expected.get(club.slug) ?? 0;
      return {
        slug: club.slug,
        name: club.name,
        played: club.played,
        points: pointsOf(club),
        goalDifference: goalDifference(club),
        remaining: remaining.get(club.slug) ?? 0,
        expectedRemaining,
        projectedFinal: pointsOf(club) + expectedRemaining,
      };
    })
    .sort((a, b) => b.projectedFinal - a.projectedFinal || b.goalDifference - a.goalDifference);
}

// ---------------------------------------------------------------------------
// The playoffs (December 2 and 5, then K League 1's 12th-placed club)
// ---------------------------------------------------------------------------

/** Where each top-six club stands once the automatic places are settled. */
export type RaceStatus = "champions" | "promoted" | "playoffs";

/**
 * The Run-In Predictor's playoff chances, published on 2026-11-26 in "The
 * Playoff Picture" before Round 34: Round 34 simulated 250,000 times, then the
 * semi-finals and the final under the 2026 rules. Frozen once published.
 */
export const PLAYOFF_MODEL_PUBLISHED_ON = "2026-11-26";
export const PLAYOFF_MODEL: { slug: string; name: string; third: number; final: number; promoted: number; k1Tie: number; semiOut: number }[] = [
  { slug: "daegu", name: "Daegu FC", third: 0.75, final: 0.7414, promoted: 0.4613, k1Tie: 0.2801, semiOut: 0.2586 },
  { slug: "seoul-e-land", name: "Seoul E-Land", third: 0.25, final: 0.7607, promoted: 0.3815, k1Tie: 0.3792, semiOut: 0.2393 },
  { slug: "hwaseong", name: "Hwaseong FC", third: 0, final: 0.2631, promoted: 0.0784, k1Tie: 0.1847, semiOut: 0.7369 },
  { slug: "busan-ipark", name: "Busan IPark", third: 0, final: 0.2348, promoted: 0.0788, k1Tie: 0.156, semiOut: 0.7652 },
];

/** One published playoff call. `through` is who we said would go through (or up). */
export interface PlayoffCall {
  stage: "semi" | "final" | "k1";
  date: string;
  home: string;
  away: string;
  /** Our predicted score, home side first: the most likely score for the most likely result. */
  score: string;
  through: string;
  /** Model chance that `through` goes through. */
  confidence: number;
  /** Filled in once played: the real score (home first) and who went through. */
  actualScore?: string;
  actualThrough?: string;
}

/**
 * Our calls for the most likely bracket (Daegu third, Seoul fourth, Busan
 * fifth, Hwaseong sixth). If Round 34 produces a different bracket, the calls
 * stay as published and are graded on whichever clubs actually meet.
 */
export const PLAYOFF_CALLS: PlayoffCall[] = [
  { stage: "semi", date: "2026-12-02", home: "Seoul E-Land", away: "Busan IPark", score: "2-1", through: "Seoul E-Land", confidence: 0.77, actualScore: "1-1", actualThrough: "Seoul E-Land" },
  { stage: "semi", date: "2026-12-02", home: "Daegu FC", away: "Hwaseong FC", score: "2-1", through: "Daegu FC", confidence: 0.73, actualScore: "1-1", actualThrough: "Daegu FC" },
  { stage: "final", date: "2026-12-05", home: "Daegu FC", away: "Seoul E-Land", score: "2-1", through: "Daegu FC", confidence: 0.68 },
];

// ---------------------------------------------------------------------------
// The season graded (after Round 34)
// ---------------------------------------------------------------------------

/**
 * Every published forecast of Seoul E-Land's season, graded once the table was final.
 * Numbers from scripts/grade_season_models.py; the feature "Grading the Season Model"
 * explains each one. Brier is the three-outcome score (0 perfect, 0.67 for a uniform
 * guess); lower is better.
 */
export interface SeasonGrade {
  key: "july" | "august" | "september" | "october" | "november";
  date: string;
  /** Seoul's forecast final points, when the forecast gave one. */
  forecastPoints?: number;
  /** Match calls right, out of `of`. */
  hits?: number;
  of?: number;
  /** Mean Brier score of the match forecasts, and of a naive baseline over the same matches. */
  brier?: number;
  baselineBrier?: number;
  /** Probability the forecast gave to Seoul finishing third. */
  pThird?: number;
}

export const SEASON_FINAL = { points: 61, position: 3, record: "18-7-7", secondHalf: "9-5-2" } as const;

export const SEASON_GRADES: SeasonGrade[] = [
  { key: "july", date: "2026-07-12", forecastPoints: 60, hits: 9, of: 16 },
  { key: "august", date: "2026-08-02", forecastPoints: 60 },
  { key: "september", date: "2026-09-07", forecastPoints: 60.1, hits: 4, of: 8, brier: 0.484, baselineBrier: 0.539 },
  { key: "october", date: "2026-10-18", forecastPoints: 61.1, hits: 2, of: 4, brier: 0.601, baselineBrier: 0.648, pThird: 0.55 },
  { key: "november", date: "2026-11-26", hits: 0, of: 1, brier: 0.436, pThird: 0.25 },
];
