---
title: "The Season Closes: Grading Every Call We Made in 2026"
description: "Seoul E-Land finished third, produced the K League 2 MVP, reached the promotion-relegation tie, and stayed down after conceding in stoppage time and extra time in Gwangju. Every forecast this blog published, from the July sheet to the second leg, graded with the same measures. The regular season was forecast well. The playoff match forecasts were not, and the biggest number we published, 84 percent, was printed with more confidence than it deserved."
date: 2026-12-12
series: "Promotion Race"
order: 13
tags: [seoul-eland, feature, promotion-race, predictions, model-accuracy, playoffs, season-review]
art: "/assets/articles/art/2026-the-season-closes.webp"
artAlt: "Watercolour of a desk under a lamp: a '2026 Forecasts' sheet covered in ticks and crosses, reading glasses, a calculator, a coffee mug and a navy-and-white scarf."
---

<figure>
  <img src="/assets/articles/art/2026-the-season-closes.webp" alt="Watercolour of a desk under a lamp: a '2026 Forecasts' sheet covered in ticks and crosses, reading glasses, a calculator, a coffee mug and a navy-and-white scarf." width="1600" height="1073" loading="eager" />
  <figcaption>Grading our own homework. <span class="fig-credit">Illustration: Seoul E-Land Digest</span></figcaption>
</figure>

Seoul E-Land's 2026 season ended on Saturday afternoon in Gwangju, three minutes into extra time, when Min Sung-jun's kick went to Bah Loua and John Iredale scored against the club that sold him in the summer. Seoul had led the second leg from the 61st minute until the second minute of stoppage time. Gwangju FC won 2-1 after extra time and 3-2 on aggregate, and Seoul stay in K League 2. The [leg-2 digest](/rounds/2026-pr-l2_seoul_e-land_digest) has the match.

This piece is about us. Since July this blog has published a forecast for almost everything Seoul did: the season total, each match, the playoff bracket, the promotion-relegation tie, the awards. Each was frozen on the day it went out. Two weeks ago, [Grading the Season Model](/articles/2026-grading-the-season-model) scored the regular season. Here we finish the job, with the same measures and the same rule: a number is graded as it was published, and we say plainly where it was wrong.

## The season in four lines

- **Regular season:** third on 61 points (18-7-7, 60 goals for, 39 against), one point ahead of Daegu.
- **Awards:** Euller K League 2 MVP, the club's first; Euller and Park Jae-yong in the Best XI.
- **Playoffs:** 1-1 with Busan (through on the higher seed), 0-2 with Daegu in the final, 1-1 with Gwangju at Mokdong, 1-2 after extra time in Gwangju. Four matches, no wins, three goals, all from set pieces.
- **Result:** K League 2 in 2027, after a third straight season in which Kim Do-gyun's Seoul reached the playoffs and did not go up.

## How we score a forecast

The same three measures as in November. **Hit rate** counts calls that came off; it rewards boldness. **Brier score** measures the distance between the probabilities and what happened: 0 is perfect, and saying one third for each of win, draw and loss scores 0.67 every time, so a three-way forecast has to beat 0.67 to be worth anything. For yes-or-no forecasts (will Seoul go up?) the Brier score runs from 0 to 1, and saying 50 percent scores 0.25. Where we compare a forecast with a baseline a reader could have used for free, we say which.

## 1. The regular season: forecast well

This part was graded in November and the numbers have not changed. Every forecast that gave a season total put Seoul on 60 or 61 points; they finished on 61. Match by match the forecasts were only a little better than chance, which is normal in football. The best of them, the October Run-In Predictor, gave Seoul a 55 percent chance of third place, and it came in.

The [forecast ledger](/forecasts), which grades every match preview with probabilities, now holds 22 matches. Across the 18 league matches the mean Brier score is 0.62, against 0.67 for a uniform guess. That is a small edge, and across all 22, playoffs included, it shrinks to 0.65.

## 2. The playoffs: forecast badly

The ledger's last four rows are the playoffs, and they are the worst four-match run in it.

| Match | Model (Seoul / draw / opp.) | Result after 90 min | Brier |
|---|---|---|---|
| Seoul v Busan, semi-final | 47 / 30 / 23 | Draw, 1-1 | 0.76 |
| Seoul v Daegu, final | 41 / 29 / 30 | Defeat, 0-2 | 0.74 |
| Seoul v Gwangju, leg 1 | 39 / 27 / 34 | Draw, 1-1 | 0.80 |
| Gwangju v Seoul, leg 2 | 32 / 27 / 41 | Draw, 1-1 | 0.80 |

Mean Brier 0.78, worse than saying a third each way in every one of the four. The outcome the model rated likeliest never happened. Three of the four matches were draws at 90 minutes, and the model never gave a draw more than 30 percent.

Four matches is a small sample, and one draw more or less would change the picture. But the pattern was not new to us. The research behind our Gwangju forecasts, written on November 29, found that K League 2 knockout matches from 2014 to 2025 ended level 42 percent of the time, against about 33 percent predicted by the model and 28 percent in the same clubs' league matches. We judged that gap suggestive rather than conclusive (with 24 matches, a 1-in-4 chance of arising by luck) and left the published numbers alone. Across all 22 ledger matches the model's average draw probability was 26 percent, and 8 of the 22 (36 percent) were draws, three of them in the last four matches. Each piece of evidence is weak on its own. Together they say the same thing, and we should have acted on it for knockout matches.

It is worth being precise about what the draw problem did and did not cost. It made our three-way scores look bad. It did not make us too optimistic about Seoul: in the semi-final and the final a draw sent Seoul through, so a higher draw rate would have raised their chances, not lowered them. The final was a plain 0-2 defeat, and no draw adjustment explains it.

## 3. The bracket and the tie, as published

These are the calls on who would go through or go up.

| Published | Call | What happened | Verdict |
|---|---|---|---|
| Nov 26, Playoff Picture | Seoul beat Busan 2-1 (77% through) | 1-1, Seoul through | Right side, wrong score |
| Nov 26, Playoff Picture | Daegu beat Hwaseong 2-1 (73%) | 1-1, Daegu through | Right side, wrong score |
| Nov 26, Playoff Picture | Daegu 2-1 Seoul in the final (68%) | Seoul 0-2 Daegu | Right side, wrong score |
| Nov 26, Playoff Picture | If Seoul face Gwangju: Seoul over two legs (no model) | Gwangju 3-2 on aggregate | Wrong |
| Dec 2, final preview | Seoul 1-1 Daegu, Seoul promoted (70%) | Seoul 0-2 Daegu | Wrong |
| Dec 5, leg-1 preview | Gwangju 2-1 on aggregate: 1-1, then Gwangju 1-0 | 1-1, then Gwangju 2-1 after extra time | Right side; leg 1 exact; leg 2 and aggregate wrong |
| Dec 9, leg-2 preview | Gwangju 1-0, through 2-1 on aggregate | 1-1 at 90 minutes, 2-1 after extra time | Right side, wrong score |

Five of the seven "who goes through" calls were right, and one of seven exact scores (1-1 at Mokdong). The two wrong calls both backed Seoul. The Playoff Picture's tie call had no model behind it at all; the final preview followed the model's 70 percent, and Seoul lost the match cleanly.

There is an uncomfortable pattern in the right calls too. The Playoff Picture called Daegu to win the final, and the final preview, written a week later with the bracket known, reversed it. The earlier call was right and the later one wrong. That is one match, and it proves nothing about method. It is a reminder that more information does not always mean a better call when the extra information is mostly about mood.

## 4. Seoul's chance of going up, from start to finish

The yes-or-no question, as the published numbers moved:

| Date | Source | Seoul promoted | Brier (outcome: no) |
|---|---|---|---|
| Nov 26 | Run-In Predictor, before Round 34 | 38% | 0.15 |
| Nov 29 | After Round 34 (Grading the Season Model) | about 65% | 0.42 |
| Dec 2 | After the semi-final (How Promotion Works) | 84% | 0.71 |
| Dec 5 | Tie model, after the final | 48.6% (our read 44%) | 0.24 (0.19) |
| Dec 9 | Tie model, after leg 1 | 45% (our read 42%) | 0.20 (0.18) |

The 84 percent is the number we would most like back, though not because it was obviously wrong. It was arithmetic: the model's 70 percent for a home final in which a draw was enough, plus 30 percent of a roughly even tie. The 16 percent outcome happened, and one result cannot show that 84 was miscalibrated. The problem is how it was presented. It went into a headline table on its own, as "Promoted by either route: 84%", with no range and no reminder that a single 90-minute match carried most of it. A reader could fairly have taken it as a near certainty. It was a five-in-six chance, and five-in-six chances fail one time in six.

There is a weaker, more speculative point. The model rated Seoul on two and a half seasons of league results, most of them against weaker sides. In ten league matches against the rest of the top six Seoul took 1.4 points a game, against 2.1 from the other 22, and in four playoff matches against the best opposition they met all year they did not win. That fits a rating that was slightly too high against good teams. It also fits ordinary bad luck in a handful of matches, and we cannot separate the two.

The tie forecasts were better. The research brief's central finding, that league tables barely predict who wins these ties, held up: our estimates sat between 42 and 49 percent throughout, close to the historical rate of 7 in 16 (44 percent), and the outcome landed on the side they leaned toward. Our own read beat the model twice, both times by shading toward Gwangju on fatigue and the step up in level, but only by three to five points. Against the plain historical rate (Brier 0.19), neither the model nor our read did meaningfully better. The honest description is that we called a near coin flip near a coin flip.

## 5. The awards

Graded on December 7: mean Brier 0.225 across six categories, against 0.278 for a naive one-in-three guess, with Euller's MVP (25 percent) and two Best XI places among the hits. The lesson then was that we had underrated both winners by leaning on team position and raw totals. It still stands.

## 6. Mokdong's Twin Cannons, after Gwangju

Our feature on Euller and Park Jae-yong made three claims we promised to grade after the tie.

**"Set pieces are the shared route."** Half right. All three of Seoul's playoff goals came from set pieces, which supports the structural point. Only one of them was the shared route the claim described, Euller's free kick onto Park's head against Busan. The other two came from Lee Ju-hyeok after a corner and Seo Jin-seok after a free-kick scramble.

**"Park should start."** Untested. Kim started Park in neither leg. In Gwangju he came on with 20 minutes left, turned and shot once in extra time, and was, in Sports Kyunghyang's words, the only Seoul forward left who looked likely to score. We still think the argument was sound; the tie gives no evidence either way, and we should not pretend it does.

**"Euller is the bigger question."** We wrote that if he did not score against Gwangju, his split against strong sides "will look like a ceiling." He played 45 minutes at Mokdong and about 90 in Gwangju, and did not score or assist. His record against top-six and K League 1 opponents this season is now one goal in fourteen matches. It still rests on small samples, and an MVP season against the rest of the league is real. But the reading the feature called pessimistic is now the better-supported one.

## 7. The predicted elevens

Eight of eleven before the final, eight before leg 1 and nine before leg 2. The misses share a cause: we started from the last eleven, and Kim made selection changes for tactical reasons we did not foresee, most of all the deep 3-4-3 with Euller and Park on the bench at Mokdong. Our leg-1 preview argued for the opposite approach. Kim's plan drew the first leg and very nearly won the tie, and it deserves to be described that way.

## What we would change

1. **Put the knockout draw rate into the numbers.** The evidence was weak, but it pointed one way, and the October model had already improved by expecting more draws. From now on a one-off knockout forecast gets a draw adjustment fitted on past knockout matches, and the adjustment is published with it.
2. **No headline probability without a range.** The 84 percent should have been printed with the uncertainty in the final behind it.
3. **Fewer exact-score calls.** One in seven came off, about what the model's 10 to 13 percent for the likeliest score implies. They are fun and they are mostly noise. We will keep one per match, labelled as the likeliest single score, and stop grading them as if they were the main forecast.
4. **Write down the adjustments.** "Our read" beat the model at the tie stage by a few points each time. That is suggestive and nothing more, but it is only gradeable because we published both numbers. We will keep doing that.

## Bottom line

The blog forecast Seoul's regular season well and their playoff matches badly, partly for a reason we had noticed and chose not to act on, and it published its most confident number of the year in the form least suited to being wrong. The tie forecasts were honest about being close to a coin flip and came down on the right side of it. Seoul themselves were a few minutes from the first promotion in their history and, over four playoff matches, never won one. Both things are true, and neither cancels the other.

The 2027 season starts with a new baseline. Every number in this piece stays as published on the [Tracker](/tracker) and the [forecast ledger](/forecasts).
