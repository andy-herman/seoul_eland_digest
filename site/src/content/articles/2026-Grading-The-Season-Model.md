---
title: "Grading the Season Model: What We Called, What Happened, and Why"
description: "Seoul E-Land finished third on 61 points. Our July call said 60 points and third or fourth. That looks like a bullseye, and on the totals it nearly was, but match by match the sheet was right 9 times in 16, no better than calling a Seoul win every week. Every forecast we published this season, graded with the same measures, plus the new Playoff Predictor."
date: 2026-11-29
series: "Promotion Race"
order: 11
tags: [seoul-eland, feature, promotion-race, predictions, model-accuracy, playoffs]
art: "/assets/articles/art/2026-grading-the-season-model.webp"
artAlt: "Watercolour of a desk at night with an open laptop showing a line chart, a report card marked with red ticks and crosses, a magnifying glass, a crystal ball and a football."
---

<figure>
  <img src="/assets/articles/art/2026-grading-the-season-model.webp" alt="Watercolour of a desk at night with an open laptop showing a line chart, a report card marked with red ticks and crosses, a magnifying glass, a crystal ball and a football." width="1600" height="1073" loading="eager" />
  <figcaption>Sixty points called, 61 delivered. Match by match it was messier. <span class="fig-credit">Illustration: Seoul E-Land Digest</span></figcaption>
</figure>

Seoul E-Land won 2-0 at Gyeongnam on Sunday. Daegu drew 1-1 at Cheonan, so Seoul finished the regular season **third, on 61 points**, one ahead of Daegu: 18 wins, 7 draws and 7 losses, 60 goals scored and 39 conceded. Suwon Samsung are champions on 70 and Suwon FC go up second on 64. Hwaseong won 1-0 at Gimpo to finish fifth on 51, and Busan drew 0-0 at Chungnam Asan to finish sixth on 50.

That settles the bracket. On Wednesday December 2 Seoul host Busan at Mokdong, and a draw is enough.

It also settles the question this blog has been asking since July: how good were our predictions? We published five different forecasts of Seoul's season, each one frozen on the day it went out. This piece grades all of them against the final table, with the same measures for each, and says plainly where they were wrong.

## The Final Table

| Pos | Club | P | W-D-L | GF-GA | Pts |
|---|---|---|---|---|---|
| 1 | Suwon Samsung | 32 | 21-7-4 | 57-28 | 70 |
| 2 | Suwon FC | 32 | 18-10-4 | 61-34 | 64 |
| **3** | **Seoul E-Land** | **32** | **18-7-7** | **60-39** | **61** |
| 4 | Daegu FC | 32 | 17-9-6 | 62-41 | 60 |
| 5 | Hwaseong FC | 32 | 14-9-9 | 46-33 | 51 |
| 6 | Busan IPark | 32 | 14-8-10 | 47-38 | 50 |

## How We Score a Forecast

Three measures, used the same way for every forecast:

- **Hit rate:** how many match results a forecast called correctly. Easy to read, but it rewards boldness and punishes honesty about uncertainty.
- **Points error:** the gap between the points a forecast expected and the points Seoul actually took.
- **Brier score:** for forecasts that gave probabilities, the squared distance between the probabilities and what happened, summed over win, draw and loss. Zero is perfect. Putting a third on each outcome scores 0.67 every time, so a forecast has to beat that to be worth anything. We also show log loss, which punishes confident misses harder.

A score means little alone, so each forecast is set against a baseline a reader could have used for free.

## 1. The July Sheet: Right on the Total, Wrong on the Way There

On July 12, after Round 16, we published a call for every match of the second round robin: 9 wins, 4 draws and 3 losses, 31 points, a final total of 60, and "third or fourth at the line."

Seoul went 9-5-2 for 32 points, finished on 61, and came third. On the totals, the sheet was within a point.

Match by match it was much weaker. It called **9 of the 16 results correctly, 56 percent**. Calling a Seoul win in every match would also have got 9 right. The sheet's nine win calls were good, seven of them correct. Its four draw calls produced two hits. Its three loss calls, at Busan, at Hwaseong and at Chungbuk Cheongju, produced none: Seoul won two of those matches and drew the third, taking 7 points where the sheet expected 0. And neither of the two matches Seoul actually lost, at home to Suwon Samsung and away at Yongin, was called as a defeat.

The total came out right because two large errors cancelled:

| | Called | Actual |
|---|---|---|
| Home points (8 matches) | 22 | 17 |
| Away points (8 matches) | 9 | 15 |
| Total | 31 | 32 |

The central idea of the July preview, "home fortress, away scraps," turned out backwards. Seoul dropped points at Mokdong to Paju, Suwon Samsung and Chungnam Asan, and won at Busan, Chungbuk Cheongju, Gimpo and Gyeongnam. Over eight matches a five- or six-point miss is not unusual, because one match can swing three points, so we would not read a lasting home weakness into it. What it does show is that the sheet was right about the total for reasons it did not foresee.

There is a deeper problem. The July calls came without probabilities, so the only honest way to score them is as forecasts made with certainty. On that basis the Brier score is 0.88, worse than the 0.67 of a uniform guess. That is not a quirk of the measure. A forecast that names one result per match with full confidence can be graded on hits only, and it cannot be checked for calibration at all. That is why we moved to published probabilities in September.

## 2. The August Tracker Model: Seoul Right, the Rest Wrong

The first [Tracker](/tracker) model, on August 2, rated each club by its points per game so far. It projected Suwon Samsung 61, Seoul 60, Busan 60, Suwon FC 59, Hwaseong 54 and Daegu 54.

It got Seoul within a point, and that was luck. Across the top six it missed by **5.7 points per club on average**. It had Suwon Samsung nine short, Busan ten too high and Daegu six too low, and its order of the six correlated only weakly with the real one (0.49). Points per game after about twenty matches is a noisy rating: it took Busan's hot start at face value, and Busan went 3-5-8 over the rest of the season. This failure is the reason the October model rates teams from two and a half seasons of results instead.

## 3. The September Revised Sheet: Probabilities, and Better

On September 7, after Round 25, we published eight new calls built from a simulation, each with win, draw and loss probabilities. They called 4 of 8. More usefully, the probabilities scored a **Brier of 0.48**, against 0.54 for simply using Seoul's first-half record (9-2-5) as the probability every week, and 0.67 for a uniform guess. The sheet expected 15.1 points from the eight matches; Seoul took 16. Its final-total estimate was 60.1, against 61.

Its weak spot was the same as July's: home matches against strong or stubborn sides. It gave the home defeat to Suwon Samsung a 31 percent chance and the home draw with Chungnam Asan 26 percent; both happened.

## 4. The October Run-In Predictor: the Best of the Five

The [Run-In Predictor](/articles/2026-run-in-predictor), published on October 18 with four rounds to go, is the forecast that held up best.

- **Final totals.** It projected Suwon Samsung 68.0, Suwon FC 63.6, Seoul 61.1 and Daegu 57.9. The real totals were 70, 64, 61 and 60. That is an average error of 1.2 points, with the order exactly right.
- **Seoul's position.** Its most likely finish for Seoul was third, at 55 percent. That is what happened.
- **Seoul's four matches.** It favored Seoul in all four and called two outright. Its Brier score of 0.60 beat the first-half-record baseline (0.65), though four matches prove little either way.

The better test is the one it could not have rigged. Its own backtest, published in October, used Rounds 10 to 29 to choose its settings. Rounds 30 to 34, all 40 matches, came after. We reran the model one round at a time, each round fitted only on what was known before it, and scored every match:

| Model, Rounds 30 to 34 (40 matches) | Log loss | Brier |
|---|---|---|
| Guessing from 2024 and 2025 home, draw and away rates | 1.095 | 0.664 |
| Our old model (season goals blended with the last five) | 1.045 | 0.627 |
| Run-In Predictor | **1.036** | **0.623** |

It beat the base rate. Its edge over the old model is real in the October backtest but too small to show up in 40 matches: 0.010 in log loss, with a standard error of 0.041. Its probabilities were well calibrated. It expected draws in 30 percent of these matches and 30 percent were drawn, and when it gave an outcome a 20 to 35 percent chance, those outcomes happened 28 percent of the time. Its one lean reversed: in the backtest it slightly underrated home wins, but in the run-in home sides won 33 percent of matches against the 38 percent it expected.

## 5. The November Final-Round Call: a One-in-Four Shot That Came In

On November 26 [The Playoff Picture](/articles/2026-the-playoff-picture) gave Seoul a **25 percent chance of finishing third**. It needed two things: a Seoul win at Gyeongnam and Daegu dropping points at Cheonan. Each was close to an even chance, and together they made the least likely of the four possible brackets, at 6 percent, because Busan also finished below Hwaseong. All of it happened.

A 25 percent event coming in is not, by itself, evidence that the model was wrong. Over many such forecasts it should happen about one time in four. The fair criticism is of how we presented it. We called the match 1-1, the single likeliest score, although the model's likeliest result was a Seoul win (46 percent). A draw is spread over few scores and a win over many, so the likeliest score will often be a draw even when a win is the likeliest result. Calling scores rather than results built that bias into every call. The better convention is to headline the likeliest result and treat the score as a footnote.

## What the Grades Add Up To

| Forecast | Published | Seoul points | Calls right | Brier (baseline) | Chance of 3rd |
|---|---|---|---|---|---|
| July round-by-round sheet | Jul 12 | 60 | 9/16 | n/a | "3rd or 4th" |
| August tracker model | Aug 2 | 60 | n/a | n/a | n/a |
| September revised sheet | Sep 7 | 60.1 | 4/8 | 0.48 (0.54) | n/a |
| October Run-In Predictor | Oct 18 | 61.1 | 2/4 | 0.60 (0.65) | 55% |
| November final-round call | Nov 26 | n/a | 0/1 | 0.44 | 25% |

Seoul finished on 61, third.

Three conclusions, in order of confidence.

**First, the season total was much easier to forecast than the matches.** Every forecast that gave a total put Seoul between 60 and 61 points. Match by match, none of them did much better than calling a Seoul win every week. That is normal in football, where one match carries a lot of noise, and it is why a forecast should be judged on its probabilities, not on how many results it called.

**Second, the models got better as they got more humble.** The August model trusted current form and missed by six points a club. The October model trusted two and a half seasons of results, expected more draws, and missed by about one point a club on the four it projected. The two things that mattered most in its backtest, a long memory and an honest draw rate, both work by making forecasts less confident.

**Third, one season cannot settle calibration.** Seoul's final position is a single outcome. The model put 55 percent on third in October and 25 percent in November, and it happened. That fits a reasonable model, and it would also fit a lucky one. The 40-match holdout is the better evidence, and it is still a small sample.

## The Playoff Predictor

The playoffs need a different kind of forecast, so they now have their own page: the [Playoff Predictor](/playoffs).

We have not built a new model for it, and that was a deliberate choice. The Run-In Predictor already plays the semi-finals and the final under the 2026 rules, and it has just had the best season of anything we published. A second model would bring a second set of ratings, and we have seen what that does: in October our two models disagreed by three points on Seoul's top-two chance, and readers rightly asked which to believe. So the engine stays the same, refitted on all 34 rounds. What is new is the page. It is not an article frozen on the day it went out, and it is not the Tracker, which is a ledger of past calls. It is a working bracket: set a semi-final result and the final and promotion chances update. The page also keeps the one tie the model cannot rate apart from the rest.

The rules, from the competition regulations: one 90-minute match in each round, at the higher-placed club's ground, and **a draw sends the higher-placed club through**. There is no extra time and no penalty shootout. The final's winner is promoted, and its loser plays K League 1's 12th-placed club, Gwangju FC.

After Round 34 the model gives Seoul:

| | Chance |
|---|---|
| Beat or draw with Busan, December 2 | 77% (win 47, draw 30, lose 23) |
| Promoted by winning the playoff final, December 5 | 55% |
| Lose the final, then face Gwangju | 22% |
| Out in the semi-final | 23% |

Third place is worth a lot. Before Round 34 the model gave Seoul a 33 percent chance of promotion through the playoffs if they finished fourth and 53 percent if they finished third. Refitted after Sunday, it is 55, because the final, if Seoul reach it, is now at Mokdong whoever they meet. The most likely final is Seoul against Daegu (56 percent of runs), where a draw sends Seoul up and the model gives them 70 percent. Against Hwaseong it is 74 percent.

The model rates K League 2 clubs only, so it has no view of the Gwangju tie, and we have not invented one. The page starts from history, with K League 2 clubs winning 7 of 16 promotion-relegation ties since 2013, and lets the reader move it. Third place carries no automatic promotion, so the 55 percent is the direct route, and the overall figure adds the second route through Gwangju: 55 percent, plus the 22 percent chance of losing the final multiplied by 44 percent, makes about 65 percent at that rate.

Two caveats. Round 34's bookings are not in the data yet: Baek Ji-woong was one caution from a ban, and if he was booked at Gyeongnam the model's semi-final number drops from 77 to 76 percent. And single knockout matches are where any model is least reliable.

## Bottom Line

Across five forecasts, the blog called Seoul's season total to within a point every time it gave one, and Seoul's matches only a little better than chance. That is not a contradiction. It is what a decent football forecast looks like. The useful lessons are about method: publish probabilities, not certainties; rate teams on long evidence, not on a hot month; call the likeliest result, not the likeliest score; and do not take a single season, good or bad, as proof.

The next forecast will be graded within three days. Seoul play Busan at Mokdong on Wednesday at 19:00, with a draw enough. The model makes that 77 percent. The [Tracker](/tracker) will record whether it was right.
