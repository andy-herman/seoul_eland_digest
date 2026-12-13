// The forecast ledger: every match forecast the site has published, next to
// what happened and a Brier score for it.
//
// Forecasts come from the `forecast_probabilities` frontmatter of the English
// match previews (the Portuguese and Korean previews carry the same numbers).
// Those values are frozen once a preview is published, so this file only ever
// reads them. Results come from the same fixture file that drives the rest of
// the site (src/data/matches.ts), so a result entered there grades the
// forecast on the next build with no other step.
//
// Brier score for a three-way forecast: the sum over win, draw and loss of
// (forecast probability - what happened)^2, where what happened is 1 for the
// outcome that occurred and 0 for the other two. 0 is perfect, 2 is the worst
// possible, and saying 1/3 for everything scores 0.667 whatever happens. A
// forecast only earns its keep if its average stays below that line.

import { allFixtures, type MatchFixture } from "../data/matches";
import { getPreMatchPreviews } from "./prematchPreviews";

export type Outcome = "W" | "D" | "L";

export interface LedgerRow {
  round: number;
  stage?: string;
  date: string;
  time: string;
  venue: MatchFixture["venue"];
  opponent: string;
  previewSlug: string;
  /** Seoul win, draw, Seoul loss, summing to 1. */
  probs: Record<Outcome, number>;
  /** The outcome the forecast rated most likely. */
  favourite: Outcome;
  result?: Outcome;
  /** Seoul-first score, "1-1". */
  score?: string;
  brier?: number;
  /** True when the match went to extra time and is graded on the 90-minute score. */
  afterNinety?: boolean;
}

export interface LedgerSummary {
  graded: number;
  meanBrier?: number;
  baseline: number;
  /** Matches where the most likely outcome happened. */
  favouriteHits: number;
  pending?: LedgerRow;
}

export const BRIER_BASELINE = 2 / 3;

function toNumber(value: unknown) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function parseProbs(raw: string | undefined): Record<Outcome, number> | undefined {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const w = toNumber(parsed.seoul_eland_win);
    const d = toNumber(parsed.draw);
    const l = toNumber(parsed.opponent_win);
    if (w === undefined || d === undefined || l === undefined) return undefined;
    // Some files write percentages, some fractions; normalise both to sum to 1.
    const total = w + d + l;
    if (total <= 0) return undefined;
    return { W: w / total, D: d / total, L: l / total };
  } catch {
    return undefined;
  }
}

export function brierScore(probs: Record<Outcome, number>, result: Outcome) {
  return (["W", "D", "L"] as Outcome[]).reduce((sum, key) => sum + (probs[key] - (key === result ? 1 : 0)) ** 2, 0);
}

function outcomeOf(result: string): Outcome | undefined {
  const letter = result.trim().charAt(0).toUpperCase();
  return letter === "W" || letter === "D" || letter === "L" ? letter : undefined;
}

let cache: LedgerRow[] | undefined;

/** Every published forecast, oldest first. */
export function getForecastLedger(): LedgerRow[] {
  if (cache) return cache;
  const rows: LedgerRow[] = [];
  for (const preview of getPreMatchPreviews("en")) {
    const probs = parseProbs(preview.data.forecast_probabilities);
    const round = Number(preview.data.round);
    if (!probs || !Number.isFinite(round)) continue;
    const fixture = allFixtures.find((f) => f.round === round);
    if (!fixture) continue;
    const favourite = (["W", "D", "L"] as Outcome[]).reduce((best, key) => (probs[key] > probs[best] ? key : best), "W" as Outcome);
    // Forecasts are for 90 minutes, so a match decided in extra time is graded on its 90-minute result.
    const graded = fixture.resultAfter90 ?? fixture.result;
    const result = fixture.result === "TBD" ? undefined : outcomeOf(graded);
    rows.push({
      round,
      stage: fixture.stage,
      date: fixture.date,
      time: fixture.time,
      venue: fixture.venue,
      opponent: fixture.opponent,
      previewSlug: preview.slug,
      probs,
      favourite,
      result,
      score: result ? graded.split(" ")[1] : undefined,
      afterNinety: Boolean(fixture.resultAfter90),
      brier: result ? brierScore(probs, result) : undefined,
    });
  }
  rows.sort((a, b) => a.date.localeCompare(b.date));
  cache = rows;
  return rows;
}

export function summarizeLedger(rows = getForecastLedger()): LedgerSummary {
  const graded = rows.filter((row) => row.brier !== undefined);
  const meanBrier = graded.length ? graded.reduce((sum, row) => sum + (row.brier ?? 0), 0) / graded.length : undefined;
  return {
    graded: graded.length,
    meanBrier,
    baseline: BRIER_BASELINE,
    favouriteHits: graded.filter((row) => row.result === row.favourite).length,
    pending: rows.find((row) => row.result === undefined),
  };
}

export function ledgerRowForRound(round: number) {
  return getForecastLedger().find((row) => row.round === round);
}

/** Whole percentages that still add up to 100 (largest remainder). */
export function wholePercents(probs: Record<Outcome, number>): Record<Outcome, number> {
  const keys: Outcome[] = ["W", "D", "L"];
  const raw = keys.map((key) => probs[key] * 100);
  const floors = raw.map(Math.floor);
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((value, i) => ({ i, rem: value - floors[i] })).sort((a, b) => b.rem - a.rem);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i] += 1;
    left -= 1;
  }
  return { W: floors[0], D: floors[1], L: floors[2] };
}
