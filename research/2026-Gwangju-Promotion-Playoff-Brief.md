# Research Brief: Gwangju FC, the Promotion-Relegation Tie, and the K League 2 Knockouts

Prepared 29 November 2026 and revised the same day once a full data pull had been done (version 2). This is an internal research note, not for publication. It informs the K League 1 tie slider on the Playoff Predictor page (`K1_TIE.defaultK2Chance = 7/16`, about 44 percent) and checks the predictor's semi-final and final numbers against K League 2 playoff history. Version 2 also applies the recommendation in section 7.2 to the Playoff Predictor page (the default and copy for the K1 tie). The semi-final and final numbers are unchanged.

Every number in sections 3, 4 and 7 is reproducible from `research/data/` (`k1_2026_results.txt`, `history.py`, `analyse.py`, `step3.py`, `step4.py`). Run them with `uv run --with numpy --with scipy python <script>` from that folder.

## 1. Bottom line

1. **K1 tie: 47 percent for Seoul E-Land (plausible range 44 to 52).** Version 1 of this brief said 50 percent, based on hand-picked weights. Fitting the model to data brings it down slightly. Gwangju's opponent-adjusted rating since the July restart is -0.38 goals per game against an average K1 side, almost exactly the average of the 16 K1 sides who have played these ties (-0.38). Seoul (+0.66) are a little stronger than the average K2 side in those ties (+0.47). That gap is worth about 2 to 6 points above the base rate.
2. **The data do not support anything above about 52 percent.** Values in the high 50s or 60s require believing Gwangju's full-season record, and a change-point fit says their first half (-0.91 under the registration ban) and second half (-0.38) are different teams.
3. **Semi-final and final: the predictor's numbers pass the historical check.** Across the 24 K League 2 playoff matches from 2014 to 2025, the higher seed went through 17 times (70.8 percent). The model's average for those same matches is 70.7 percent. The one thing the model gets wrong is how that happens. There were 10 draws in 24 (42 percent), against about 33 percent predicted and 28 percent in the same clubs' league matches. A larger knockout draw adjustment would raise Seoul's semi-final number from 77 to about 79 percent. That is within noise and does not need to change the published numbers.
4. **Overall effect on Seoul's promotion chance:** with the tie at 47 percent instead of 43.75 percent, the predictor's overall promotion figure moves from about 64.6 to 65.3 percent.

## 2. Context and format (now confirmed)

- **Pathway.** Gimcheon Sangmu are relegated whatever their finishing position because the Sangmu agreement ends after 2026. The 12th-placed K League 1 club, provided it is not Gimcheon, plays the loser of the K League 2 promotion-playoff final [en.wikipedia, 2026 K League 1]. Gwangju were confirmed 12th on 8 November [Topstar News].
- **Dates and rules** [ko.wikipedia, 2026년 K리그 승강 플레이오프]:
  - Leg 1 is on Wednesday 9 December at the K League 2 side's ground (Mokdong if it is Seoul).
  - Leg 2 is on Sunday 13 December at Gwangju World Cup Stadium (광주월드컵경기장), not Gwangju's usual stadium.
  - The tie is decided on aggregate. If it is level, extra time and penalties follow straight after the second leg. There are no away goals.
  - Seoul would play on 2, 5, 9 and 13 December.
- **Gwangju's remaining fixture.** Round 38 away at FC Anyang on 5 December, a dead rubber for them.

## 3. Gwangju FC's 2026 season

### 3.1 Manager and squad story

- **Manager: Lee Jung-gyu (이정규),** a first-time head coach promoted from assistant after Lee Jung-hyo (이정효) left for Suwon Samsung [K League United; Topstar News; namu.wiki].
- **Registration ban.** A FIFA ban on registering players, over unpaid solidarity contributions, ran until 9 July. Through May the club fielded a 26-man squad with heavy minutes for rookies [Topstar News; namu.wiki].
- **Summer arrivals** after the ban was lifted: Bah Loua, John Iredale (from Seoul E-Land), Van Grunsven, João Pedro, Lim Seung-gyeom and Lee Young-jik, plus Bae Jin-woo from Seoul [namu.wiki; Topstar News; `data/team_corpus.yaml`].

### 3.2 Results, from the full match log

Source: the fbref.com match log and the full 2026 K League 1 results (220 matches to 28 November), read through Andy's browser. The table below replaces version 1's figures, which had been reconstructed from press snapshots. Those were off by one goal.

| Phase | P | W-D-L | Goals | Points per game |
|---|---|---|---|---|
| Up to 16 May (registration ban) | 15 | 1-4-10 | 7-37 | 0.47 |
| 5 July to 28 November (after the ban) | 22 | 4-10-8 | 33-38 | 1.00 |
| Last 10 matches | 10 | 4-4-2 | 22-16 | 1.60 |
| **Season to round 37** | **37** | **5-14-18** | **40-75** | **0.78** |

Last eight matches: D 2-2 at Jeonbuk; W 4-3 v Ulsan; L 2-3 at Daejeon; W 3-0 at Bucheon; D 1-1 v Gimcheon; D 1-1 at Jeju; W 4-2 v Bucheon; W 4-2 at Pohang.

For comparison, the final K1 bottom four after round 37: Pohang 45 points, Gimcheon 41, Bucheon 33 (38-57), Gwangju 29.

### 3.3 Home and away (after the ban)

- **Home:** 12 matches, 2-4-6, 16-23.
- **Away:** 10 matches, 2-6-2, 17-15.

Gwangju have been better away. A fit to all of 2026 K League 1 also finds almost no home advantage this season (the fitted home effect is between -0.04 and +0.04 on the log scale). Leg 2 is also being played at the World Cup Stadium rather than their usual ground. I see no case for giving Gwangju extra home advantage in leg 2, and the tie model below uses the K League's normal small home edge.

### 3.4 Style and tactics

- **Formation after the ban** (fbref, 22 matches): 4-4-2 in 10, 5-3-2 in 5 (including 3 of the last 6), 4-2-3-1 in 3, and 4-1-4-1, 4-3-3 and 4-2-2-2 once or twice each. In big matches they have switched to a back five: against Jeonbuk away, Daejeon away, Gimcheon at home and Bucheon at home.
- **Possession** averages 46.8 percent since July (range 33 to 62). They are not a pure low block, but they hand the ball over to the better sides (33 at Gangwon, 39 at Jeonbuk and at Daejeon). Namu.wiki's charge of an over-cautious ten-man defense is half supported by this: the back five is real, but possession is not extreme.
- **The attack runs through Bah Loua and Iredale.** They have scored 4 goals in 3 of their last 7 matches.
- **xG:** fbref does not publish xG for K League 1 2026, so there is no shot-quality data for either team. This is the largest remaining gap (section 8).

### 3.5 Availability

Shin Chang-mu, once reported out for the season, scored at Pohang on 28 November. I found no current injury or suspension list. Bookings after round 38 are unknown.

## 4. History of promotion-relegation ties (verified)

Leg scores are from ko.wikipedia's K리그 승강 플레이오프 page. Season records are from the en.wikipedia season pages. *s* is each club's goal difference per game in its own league.

| Year | K1 side (s) | K2 side (s) | Legs (K1 first; leg 1 at K2 ground) | Winner |
|---|---|---|---|---|
| 2013 | Gangwon (-0.71) | Sangju (+0.97) | 1-4, 1-0 | K2 |
| 2014 | Gyeongnam (-0.58) | Gwangju (+0.14) | 1-3, 1-1 | K2 |
| 2015 | Busan (-0.66) | Suwon FC (+0.25) | 0-1, 0-2 | K2 |
| 2016 | Seongnam (-0.11) | Gangwon (+0.42) | 0-0, 1-1 (away goals) | K2 |
| 2017 | Sangju (-0.66) | Busan (+0.61) | 1-0, 0-1 aet (pens) | K1 |
| 2018 | FC Seoul (-0.21) | Busan (+0.50) | 3-1, 1-1 | K1 |
| 2019 | Gyeongnam (-0.47) | Busan (+0.69) | 0-0, 0-2 | K2 |
| 2021 | Gangwon (-0.29) | Daejeon (+0.14) | 0-1, 4-1 | K1 |
| 2022 | Gimcheon (-0.08) | Daejeon (+0.62) | 1-2, 0-4 | K2 |
| 2022 | Suwon Samsung (-0.13) | Anyang (+0.28) | 0-0, 2-1 aet | K1 |
| 2023 | Suwon FC (-0.84) | Busan (+0.58) | 1-2, 5-2 aet | K1 |
| 2023 | Gangwon (-0.29) | Gimpo (+0.42) | 0-0, 2-1 | K1 |
| 2024 | Daegu (-0.18) | Chungnam Asan (+0.44) | 3-4, 3-1 aet | K1 |
| 2024 | Jeonbuk (-0.26) | **Seoul E-Land** (+0.47) | 2-1, 2-1 | K1 |
| 2025 | Jeju (-0.34) | Suwon Samsung (+0.67) | 1-0, 2-0 | K1 |
| 2025 | Suwon FC (-0.18) | Bucheon (+0.26) | 0-1, 2-3 | K2 |

**What the history says:**
- K2 sides won 7 of 16 ties (43.75 percent). The K1 sides averaged s = -0.38 and the K2 sides s = +0.47, so the assumption in version 1 (-0.35) was close.
- **League-table strength barely predicts who wins these ties.** Fitting the cross-league model with the strength coefficient left free gives a small coefficient (0.22 on the log-rate scale per goal of GD per game, against about 0.48 for a typical within-league relationship). Leave-one-out, the model's Brier score (0.275) is no better than the base rate's (0.280). Two examples: Suwon FC were the weakest K1 side in the sample in 2023 (-0.84) and beat a strong Busan, while Gimcheon were the strongest (-0.08) and lost 6-1. Season tables say little about a two-legged tie, so any estimate should stay close to the base rate.
- 32 legs produced 82 goals, 1.23 per side per 90 minutes, a little below league scoring.

## 5. Seoul E-Land's style (from the repo's digests)

- **Shape.** For most of the season Seoul played a back three (3-4-3) that could switch to a back four. Since the 4-2 defeat at Yongin (R31) they have played a 4-3-3: Min Sung-jun; Kim Joo-hwan, Caio or Osmar, Baek Ji-woong, Oh In-pyo; Kang Hyeon-je, Yoon Seok-ju, Cho Jun-hyun or Park Chang-hwan; and Euller, Park Jae-yong, and Ahn Joo-wan or Carius in attack.
- **Possession and volume.** They dominate the ball and the shot count: 68 percent possession and 19 shots to 8 at Yongin, 64 percent in the first half against Jeonnam, and 60 percent with eight shots on target to two against Asan. Their share drops after half-time (64 to 48 percent against Jeonnam, 60 to 50 against Asan).
- **Set pieces cut both ways.** Euller's delivery and Osmar's heading produce goals. Defending set pieces is described across the digests as a chronic weakness.
- **Weaknesses.** Errors in build-up under pressure (Yongin, Paju), counters conceded when they commit numbers forward (Yongin), trouble breaking down deep blocks (Asan, Suwon Samsung), and vulnerability to a coordinated central press (Hwaseong).
- **Fitness.** Euller (14 goals, 6 assists) went off against Jeonnam with an Achilles complaint and has played since. Osmar missed R33 with an undisclosed injury. Park Chang-hwan is back from an ankle injury.

## 6. Matchup analysis

### 6.1 Where Gwangju's style hurts Seoul

1. **The back five and the counter.** Gwangju switch to a 5-3-2 in their important games and attack through two forwards who can carry the ball. That is the setup that has troubled Seoul (Yongin 4-2, Asan 1-1). In a two-legged tie they do not need to win either leg outright.
2. **Iredale knows Seoul's system and defenders.** It is a small edge, but a real one.
3. **Seoul's turnovers in build-up.** Caio and Min Sung-jun's distribution has been punished this season, and Gwangju's front two now have the quality to punish it.
4. **The schedule.** If Seoul reach this tie, it will be their fourth match in twelve days, coming straight after a home defeat in the final. Gwangju will have rested players in a dead rubber. I could not find data to put a number on this, so it is not in the estimate. It argues for the lower half of the range.

### 6.2 Where Gwangju's style helps Seoul

1. **Gwangju still concede.** They have let in 38 goals in 22 matches since July, three in the 4-3 win over Ulsan, and two in each of their last two wins. The opponent-adjusted fit puts their expected goals conceded at 1.76 per game against an average K1 attack.
2. **Set pieces against a young defense.** This is Seoul's clearest structural edge.
3. **An open game suits Seoul.** Gwangju have scored and conceded freely recently (4-3, 2-3, 4-2, 4-2), and Seoul's chance volume makes that kind of game a better contest for them.
4. **No real home edge for Gwangju in leg 2** (section 3.3).

### 6.3 Two lazy conclusions to avoid

- **"Worst K1 side for years, so Seoul are favorites."** The data reject this. The team that played from July onward is an average 12th-placed relegation-tie opponent, not the team from the spring.
- **"Gwangju are flying."** Their last-ten record (1.60 points per game) is mostly against the bottom-six Final B group, and a time-decay backtest on the 2026 K1 results gives no evidence that recent form predicts better than longer windows (section 7.1).

## 7. Probability estimates

### 7.1 Rating Gwangju

I fitted Poisson attack and defense ratings to all 220 K League 1 2026 matches, so Gwangju's results are adjusted for the strength of the opponents they faced.

| Method | Gwangju expected goal difference per game v an average K1 side |
|---|---|
| Raw season | -0.95 |
| Opponent-adjusted, full season, equal weights | -0.84 |
| Opponent-adjusted, 240-day half-life (the predictor's K2 setting) | -0.66 |
| Opponent-adjusted, 120-day half-life | -0.47 |
| **Change point at July (separate before and after ratings, light shrinkage)** | **pre -0.91, post -0.38** (range -0.21 to -0.46 depending on shrinkage) |
| Raw, after the ban | -0.23 |

**Which method to trust.** A one-step-ahead backtest on the 2026 K1 season, run over 130 matches, cannot separate the half-lives: log losses run from 1.101 to 1.118, and none beats the others reliably. K League 1 this season has been close to unpredictable from results alone. Time decay therefore cannot be chosen from the data. A change point can, because there is a documented cause (the ban ending and seven players registering) and a large jump in performance after it. I use the change-point rating, **-0.38**, and treat -0.21 and -0.66 as the edges of the plausible range.

### 7.2 The tie

**Model.** Goals in each leg are Poisson. The gap in expected goals between the two sides depends on b × (the difference in their s values) plus a cross-league offset δ, with a small home edge. Extra time is a third of a match at the K1 side's ground, and penalties are a coin flip. δ is fitted to the 32 legs and 82 goals of the 16 past ties. The output is recentred so that an average tie (K1 s = -0.38, K2 s = +0.47) gives exactly 7/16. This keeps the base rate as the anchor and uses the model only for the adjustment.

Seoul win the tie (%), with Seoul s = +0.66:

| Gwangju rating | b = 0.22 (fitted freely) | b = 0.30 | b = 0.48 (within-league norm) | b = 0.70 |
|---|---|---|---|---|
| Season raw (-0.95) | 51.4 | 54.0 | 59.9 | 66.4 |
| Season, opponent-adjusted (-0.84) | 50.3 | 52.6 | 57.7 | 63.5 |
| 120-day half-life (-0.47) | 46.6 | 47.6 | 49.9 | 52.7 |
| **Change point after July (-0.38)** | **45.7** | **46.4** | **48.0** | **49.9** |

**Estimate: 47 percent (plausible range 44 to 52).** It sits between the freely fitted b and the within-league norm, using the post-July Gwangju. The range covers both the shrinkage uncertainty in Gwangju's rating and the uncertainty in b. I would treat values from the season-long rows as unsupported.

**Recommendation for the predictor:** set `defaultK2Chance` to 0.47 and rewrite the explanatory copy roughly as follows: "Gwangju were the weakest side in K League 1 over the season, but since a registration ban ended in July they have played like a typical 12th-placed side, so the history of these ties is a fair guide; we nudge it up slightly because Seoul are stronger than most K League 2 sides who have reached this stage." Applied on 29 November in `site/src/data/playoffPredictor.ts` and `site/src/components/PlayoffPredictor.astro` (EN, PT and KO), with the page stating the previous 44% default and the date it changed.

### 7.3 Semi-final and final: checking the predictor against K League 2 playoff history

Over 24 K League 2 single-match playoffs from 2014 to 2025 (the higher seed at home, a draw sends it through), there were 7 home wins, 10 draws and 7 away wins. The higher seed went through 17 times.

I scored each of those matches with a plain season-rate Poisson model in the same family as the predictor (rho -0.10, the same 0.2 draw boost, season rates shrunk halfway to the mean):

| Version | Mean predicted H / D / A | Higher seed through | Log loss |
|---|---|---|---|
| Draw boost 0.2 (the predictor's setting) | 0.379 / 0.328 / 0.293 | 0.707 | 1.125 |
| Draw boost 0.5 | 0.351 / 0.379 / 0.271 | 0.729 | 1.111 |
| Draw boost 0.8 | 0.326 / 0.422 / 0.251 | 0.749 | 1.108 |
| **Actual** | **0.292 / 0.417 / 0.292** | **0.708** | |

- **The "through" probability is calibrated.** The model's average of 70.7 percent matches the actual 70.8 percent.
- **Draws are under-predicted.** There were 42 percent draws in these knockouts, against 28 percent in the same clubs' league seasons, consistent with higher seeds playing for the draw that sends them through. With 24 matches the gap is suggestive, not conclusive: the chance of 10 or more draws if the model's 33 percent were right is 0.24.
- **Effect of a larger knockout draw boost on the predictor's published matches:**

| Match | Published (H / D / through) | Draw boost 0.5 | Draw boost 0.8 |
|---|---|---|---|
| Seoul v Busan (SF) | 46.7 / 30.4 / **77.1** | 43.7 / 35.2 / 78.9 | 40.8 / 39.5 / 80.3 |
| Daegu v Hwaseong (SF) | 39.8 / 32.4 / 72.1 | 36.8 / 37.3 / 74.1 | 34.3 / 41.7 / 75.9 |
| Seoul v Daegu (final) | 41.4 / 29.0 / 70.4 | 38.6 / 33.8 / 72.4 | 36.2 / 38.0 / 74.1 |
| Seoul v Hwaseong (final) | 41.6 / 31.7 / 73.4 | 38.6 / 37.1 / 75.6 | 35.9 / 41.4 / 77.3 |

**Recommendation:** leave the published numbers alone. The model's through-rates already match history, and the draw adjustment moves them by only 2 to 3 points, less than the uncertainty in any single knockout match. If the predictor is extended next season, use a knockout-specific draw boost of about 0.5. Its main effect would be to make 1-1 and 0-0 the clearly most likely scorelines, and it would also make the "draw sends the higher seed through" mechanism more prominent in the preview copy.

### 7.4 Overall

The predictor gives Seoul 54.9 percent to be promoted through the playoffs and 22.2 percent to lose the final. With the tie at 47 percent, the overall chance of promotion is 54.9 + 22.2 × 0.47 = **65.3 percent**, against 64.6 with the current default.

## 8. Remaining gaps

1. **xG and shot data** for both leagues. fbref has none for 2026 K League 1, and the kleague.com data portal is blocked from both the cloud container and the Mac's sandboxed shell. If Andy can export match stats from data.kleague.com in a normal browser session, a shots-based rating would replace the results-only one.
2. **Only 16 ties.** The cross-league offset δ has an 80 percent interval about 0.55 wide on the log scale at b = 0.48. The base rate remains the dominant input, and it should.
3. **Fatigue and the lost final** are not quantified. Lower-league sides that lost the K2 final and then played the tie in the same week (2022 to 2025) are too few to separate from the overall rate.
4. **Gwangju team news** after round 38 (5 December): bookings, rotation, injuries.

## Sources

Data, fetched 29 November 2026
- fbref.com: Gwangju FC 2026 match log (formations, possession) and the full 2026 K League 1 schedule and results: https://fbref.com/en/squads/ae306ede/2026/matchlogs/c55/schedule/Gwangju-FC-Scores-and-Fixtures-K-League-1 and https://fbref.com/en/comps/55/2026/schedule/2026-K-League-1-Scores-and-Fixtures
- ko.wikipedia, K리그 승강 플레이오프 (all tie leg scores and venues): https://ko.wikipedia.org/wiki/K리그_승강_플레이오프
- ko.wikipedia, 2026년 K리그 승강 플레이오프 (dates, venues, rules): https://ko.wikipedia.org/wiki/2026년_K리그_승강_플레이오프
- en.wikipedia season pages for the 2013 to 2025 K League Classic/1 and Challenge/2 (final tables, K2 playoff results), e.g. https://en.wikipedia.org/wiki/2024_K_League_1

Korean press
- Topstar News (8 Nov 2026): https://www.topstarnews.net/news/articleView.html?idxno=16271343
- Money Today (25 Oct 2026): https://www.mt.co.kr/sports/2026/10/25/2026102413313760475
- Newspim (28 Nov 2026): https://www.newspim.com/news/view/20261128000077
- Jeonnam Ilbo (26 Oct 2026): https://www.jnilbo.com/news/articleView.html?idxno=90000076669
- namu.wiki, 광주 FC/2026년/문제점 (user-edited; context only): https://namu.wiki/w/%EA%B4%91%EC%A3%BC%20FC/2026%EB%85%84/%EB%AC%B8%EC%A0%9C%EC%A0%90

English
- Wikipedia, 2026 K League 1: https://en.wikipedia.org/wiki/2026_K_League_1
- K League United, 2026 K League 1 team guide: http://www.kleagueunited.com/2026/02/2026-k-league-1-team-guide-season.html
- Taeguk Scout, 2026 K League 1 preview: https://taegukscout.substack.com/p/2026-k-league-1-preview-breaking

Repo
- `site/src/content/digests/2026-R31` to `R33`, `site/src/content/prematch-previews/2026-PO-SF_*`, `data/team_corpus.yaml`, `site/src/data/playoffPredictor.ts` (PR #3 branch), and the R34 predictor output (`run_in_predictor_after_r34.json`, project files).
