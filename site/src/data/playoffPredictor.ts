// The Playoff Predictor: the 2026 K League 2 playoffs, match by match.
//
// The probabilities come from the Run-In Predictor engine (scripts/run_in_predictor.py,
// run with --playoffs once the regular season ended) and are exported to
// playoffPredictor.generated.json by scripts/export_playoff_predictor.py. Nothing in that
// file is edited by hand.
//
// What IS edited by hand, here:
//   * PLAYOFF_RESULTS: the real scores as each match is played. Once a semi-final has a
//     score, the page stops using the model for it and the bracket narrows.
//   * K1_TIE: the promotion-relegation tie against K League 1's 12th-placed club. The
//     engine rates K League 2 clubs only, so it has no view of that tie. The page uses a
//     historical base rate instead and says so; it is not dressed up as a model output.
//
// The bracket arithmetic (bracketOdds) is shared by the build and the browser.

import generated from "./playoffPredictor.generated.json";

export type Club = string;

export interface MatchOdds {
  home: Club;
  away: Club;
  homeWin: number;
  draw: number;
  awayWin: number;
  xg: [number, number];
  topScores?: [string, number][];
}

export interface PlayoffResult {
  /** Home side first, e.g. "1-0". */
  score: string;
}

export const MODEL = generated as unknown as {
  generated: string;
  sims: number;
  halfLifeDays: number;
  seeds: Record<string, Club>;
  semis: MatchOdds[];
  finals: MatchOdds[];
  clubs: { name: Club; seed: number; final: number; promoted: number; k1Tie: number; semiOut: number }[];
  pendingBans: { team: string; name: string; why: string }[];
  playoffAbsences: { team: string; name: string; why: string; tracked: boolean }[];
};

export const SEEDS: Record<number, Club> = Object.fromEntries(
  Object.entries(MODEL.seeds).map(([k, v]) => [Number(k), v]),
);
export const seedOf = (club: Club) => Number(Object.entries(SEEDS).find(([, v]) => v === club)?.[0] ?? 99);

export const SEMI_DATE = "2026-12-02";
export const SEMI_KICKOFF = "19:00";
export const FINAL_DATE = "2026-12-05";
export const FINAL_KICKOFF = "16:30";

/**
 * Real results, entered by hand as the matches are played. Keys: "semi1" (third v
 * sixth), "semi2" (fourth v fifth), "final".
 */
export const PLAYOFF_RESULTS: Partial<Record<"semi1" | "semi2" | "final", PlayoffResult>> = {};

/**
 * The promotion-relegation tie for the final's loser. Gwangju FC are 12th in K League 1
 * and cannot leave it; Gimcheon Sangmu cannot finish 12th, so the tie is played. Format and
 * dates are not yet confirmed by a league notice.
 *
 * The default chance for the K League 2 side is the plain historical rate: K League 2 clubs
 * have won 7 of the 16 promotion-relegation ties since 2013. Those K League 1 opponents
 * finished 10th or 11th; Gwangju have been far weaker, so the reader can move it.
 */
export const K1_TIE = {
  opponent: "Gwangju FC",
  historicalK2Wins: 7,
  historicalTies: 16,
  recentK2Wins: 2,
  recentTies: 8,
  defaultK2Chance: 7 / 16,
};

/** Who goes through a playoff match given its result, home side first. A draw sends the home (higher-placed) club through. */
export function throughFromScore(home: Club, away: Club, score: string): Club {
  const [h, a] = score.split("-").map((x) => Number(x.trim()));
  return h >= a ? home : away;
}

export interface BracketOdds {
  /** Chance each club wins its semi-final (1 or 0 once played). */
  semiThrough: Record<Club, number>;
  /** Chance of each possible final, keyed "Host v Guest". */
  finals: { host: Club; guest: Club; p: number; hostThrough: number }[];
  clubs: Record<Club, { final: number; promoted: number; k1Tie: number; semiOut: number; promotedTotal: number }>;
}

/**
 * Bracket chances from the match probabilities. Semi-finals and the final are independent
 * given the ratings (the engine carries no suspensions into the final), so this is exact
 * arithmetic on the engine's numbers, not a second simulation.
 *
 * `semiOverride` lets the page fix a semi-final ("home" or "away" goes through) for a
 * what-if; real results in PLAYOFF_RESULTS always win over it.
 */
export function bracketOdds(
  semis: MatchOdds[] = MODEL.semis,
  finals: MatchOdds[] = MODEL.finals,
  results: typeof PLAYOFF_RESULTS = PLAYOFF_RESULTS,
  k2TieChance: number = K1_TIE.defaultK2Chance,
  semiOverride: Partial<Record<"semi1" | "semi2", "home" | "away">> = {},
): BracketOdds {
  const keys = ["semi1", "semi2"] as const;
  const through: Record<Club, number> = {};
  semis.forEach((m, i) => {
    const key = keys[i];
    const res = results[key];
    const over = semiOverride[key];
    let pHome = m.homeWin + m.draw;
    if (res) pHome = throughFromScore(m.home, m.away, res.score) === m.home ? 1 : 0;
    else if (over) pHome = over === "home" ? 1 : 0;
    through[m.home] = pHome;
    through[m.away] = 1 - pHome;
  });

  const [s1, s2] = semis;
  const finalOdds = (a: Club, b: Club) => {
    const [host, guest] = seedOf(a) < seedOf(b) ? [a, b] : [b, a];
    const m = finals.find((f) => f.home === host && f.away === guest);
    return { host, guest, hostThrough: m ? m.homeWin + m.draw : 0.5 };
  };
  const pairings: BracketOdds["finals"] = [];
  for (const a of [s1.home, s1.away]) {
    for (const b of [s2.home, s2.away]) {
      const p = through[a] * through[b];
      if (p <= 0) continue;
      const f = finalOdds(a, b);
      let hostThrough = f.hostThrough;
      if (results.final) hostThrough = throughFromScore(f.host, f.guest, results.final.score) === f.host ? 1 : 0;
      pairings.push({ host: f.host, guest: f.guest, p, hostThrough });
    }
  }
  pairings.sort((x, y) => y.p - x.p);

  const clubs: BracketOdds["clubs"] = {};
  for (const c of [s1.home, s1.away, s2.home, s2.away]) {
    let promoted = 0;
    let lose = 0;
    for (const f of pairings) {
      if (f.host === c) {
        promoted += f.p * f.hostThrough;
        lose += f.p * (1 - f.hostThrough);
      } else if (f.guest === c) {
        promoted += f.p * (1 - f.hostThrough);
        lose += f.p * f.hostThrough;
      }
    }
    clubs[c] = {
      final: through[c],
      promoted,
      k1Tie: lose,
      semiOut: 1 - through[c],
      promotedTotal: promoted + lose * k2TieChance,
    };
  }
  return { semiThrough: through, finals: pairings, clubs };
}
