# Research Brief: Gwangju FC and the Promotion-Relegation Tie

Prepared 29 November 2026 (KST evening), before the K League 2 semi-finals. Internal research note, not for publication. It informs the K League 1 tie slider on the Playoff Predictor page (`K1_TIE.defaultK2Chance = 7/16`, about 44 percent) and changes nothing on the site.

## 1. Bottom line

1. The full-season table makes Gwangju look historically bad (5-14-18, 29 points, 39 scored and 74 conceded after round 37). That figure describes a different team from the one Seoul would face. Through round 15, during a FIFA registration ban and with a 26-man squad, Gwangju were 1-4-10 with a 7-37 goal record. From round 16 to round 37 they were roughly 4-10-8 (1.0 points per game) with a 32-37 goal record, which sits between this season's 10th-placed Gimcheon (1.11 per game) and 11th-placed Bucheon (0.89 per game). In other words, since May they have played at about the level of the 10th and 11th-placed sides behind the 44 percent base rate.
2. They also come in on their best run of the season: five unbeaten (W 3-0, D 1-1, D, W 4-2, W 4-2), their first back-to-back wins of 2026, and 18 goals in their last seven matches.
3. My estimate is **about 50 percent for Seoul E-Land in the tie, with a plausible range of 40 to 60 percent.** That is a modest move up from 44 percent, not the large move the season table suggests. If the slider default changes, I would set it to 0.50, and I would keep the explanation that the K1 side's season record overstates how weak it is now.
4. On style, Gwangju fit the kind of opponent that has troubled Seoul this season: a team that concedes possession, defends deep, and breaks quickly through forwards who can carry the ball (Bah Loua, and John Iredale, who left Seoul for Gwangju in the summer). Against that, Gwangju concede about two goals a game even while they are winning, and Seoul create chances in volume and are strong at set pieces.

## 2. Context and format

- **Pathway.** Gimcheon Sangmu are relegated whatever their finishing position because the Sangmu agreement ends after 2026. The 12th-placed K League 1 club, provided it is not Gimcheon, plays the loser of the K League 2 promotion-playoff final [en.wikipedia, 2026 K League 1]. Gwangju were confirmed in 12th on 8 November, when Bucheon drew 2-2 with Pohang [Topstar News; Newspim headline, 8 Nov].
- **Seoul's route to the tie.** Seoul play the semi-final against Busan on 2 December, then the final on 5 December at Mokdong. They reach the Gwangju tie only by winning the semi-final and losing the final. That conditioning matters (section 6.4).
- **Legs and venues.** I could not find a 2026 schedule in any source I was able to read. In 2024 the K League 2 side hosted the first leg and the K League 1 side hosted the second [kleague.com notice, 12 Nov 2024]. I assume the same order here, with the first leg at Mokdong. Tie-break rules for 2026 (extra time, penalties, no away goals) are assumed from recent seasons and are **unverified**.
- **Gwangju's remaining fixture.** Round 38 away at FC Anyang, 5 December 14:00, the same day as the K League 2 final [Jeonnam Ilbo, 26 Oct]. It is a dead rubber for Gwangju, so expect rotation.

## 3. Gwangju FC's 2026 season

### 3.1 Manager and squad story

- **Manager: Lee Jung-gyu (이정규),** a first-time head coach promoted from assistant after Lee Jung-hyo (이정효) left for Suwon Samsung. Lee Jung-gyu had been Lee Jung-hyo's head assistant from 2022 to 2024 [K League United preview; Topstar News; namu.wiki "2026년/문제점"].
- **Registration ban.** Unpaid solidarity contributions, uncovered while the club was registering striker Asani, led to a FIFA ban on registering new players for the first half of 2026. The ban was lifted on 9 July [Topstar News]. Namu.wiki describes it as a registration ban rather than a signing ban and links it to the club's wider financial and FFP problems. The two accounts differ in detail.
- **Winter departures:** Byun Jun-soo (to Jeonbuk, then Gimcheon), Reis, Cho Sung-kwon (Daejeon), Lee Kang-hyun, Hayes (Suwon Samsung), Park In-hyuk (Daegu), Oh Hu-sung (Incheon) [K League United; namu.wiki]. Arrivals were limited to goalkeeper Lee Yoon-sung (from Sagan Tosu) and defender Park Won-jae (from Gyeongnam). Fridjónsson was the only foreign player before the summer [namu.wiki].
- **Summer arrivals after the ban was lifted:** Bah Loua (Côte d'Ivoire), John Iredale (Australia, from Seoul E-Land), Van Grunsven (Netherlands), João Pedro (Brazil), Lim Seung-gyeom, and Lee Young-jik [namu.wiki; Topstar News]. Our own data also has full-back Bae Jin-woo leaving Seoul for Gwangju over the same break (`data/team_corpus.yaml`).
- Pre-season verdicts were bleak: "nothing short of a miracle" if they stayed up [Taeguk Scout, 26 Feb], and "a tough year" [K League United, 25 Feb].

### 3.2 Results and phases

| Phase | Matches | Record | Goals | Points per game | Source |
|---|---|---|---|---|---|
| R1 to R15 (ban, 26-man squad) | 15 | 1-4-10 | 7-37 | 0.47 | en.wikipedia snapshot, 17 May |
| R16 to R31 | 16 | 1-8-7 | 18-29 | 0.69 | derived: wiki 11 Oct snapshot (2-12-17, 25-66) minus the above |
| R32 to R37 | 6 | 3-2-1 | 14-8 | 1.83 | derived: mt.co.kr, Topstar, Newspim |
| **R16 to R37** | **22** | **4-10-8** | **32-37** | **1.00** | derived |
| **Season to R37** | **37** | **5-14-18** | **39-74** | **0.78** | derived |

The phase figures are differences between dated snapshots, not a match-by-match log, which I could not obtain (fbref and namu.wiki's main 2026 page refused automated access). Several press records contain arithmetic slips. For example, Topstar's "3승 14무 19패" is 36 matches, not 35. Where I correct a figure, the reconciliation is: 3-12-18 (21 points) after R33 [mt.co.kr], then a 1-1 draw with Gimcheon, then a draw at Jeju, which matches Topstar's 23 points after R35. Treat goal totals as accurate to within a goal or two.

**Recent matches (newest first):**
- R37, 28 Nov, at Pohang: **W 4-2.** Kim Seung-ho own goal 21', Bah Loua 30' and 62', Shin Chang-mu 86'. Assists from Joo Se-jong and Kwon Sung-yoon. Kim Dong-hwa in goal. It was their first win over Pohang in four meetings this season and their first back-to-back league wins of the season [Newspim, 28 Nov].
- R36, 22 Nov, home v Bucheon: **W 4-2**, from behind [Newspim headline, 22 Nov].
- R35, 7 Nov, at Jeju: **D** (score inferred from the points arithmetic).
- R34, 31 Oct, home v Gimcheon: **D 1-1**, Iredale equalizer [Mudeung Ilbo; Newspim headlines].
- R33, 24 Oct, at Bucheon: **W 3-0** [Money Today, 25 Oct].
- R32: not a win; score not found.
- R31, 11 Oct, v Ulsan HD: **W 4-3.** Ended a 28-match winless run, the longest recorded in the 12-team K League 1 era. Bah Loua scored twice and made two assists [Topstar News].

**Caveats on the recent run.** Rounds 34 to 38 are Final B games against the other bottom-six sides, so the five-match run came against weaker opposition. Even in this run Gwangju conceded two goals in each of their last two wins. Their attack has become real, but their defense has not.

### 3.3 Home and away

Neither source I could read gave home and away splits. In the Final B phase Gwangju had two home games and three away. Their two most convincing recent wins (at Bucheon 3-0 and at Pohang 4-2) were both away, so I see no grounds to assume a large home effect for the second leg. This is a gap worth filling from kleague.com data on the Mac, where the fetcher runs.

### 3.4 Style and tactics

- In principle Lee Jung-gyu kept Lee Jung-hyo's framework: a pressing, front-foot system with positional build-up, which in 2025 lined up as a 4-4-2 [namu.wiki; Mudeung Ilbo 2025 match report, for the 2025 shape only].
- In practice, namu.wiki describes a squad unable to run that system for most of the season and criticizes the coach for a deep, ten-man defensive block (텐백) even while the team was conceding heavily. I could not confirm the late-season formation from a 2026 match report.
- The summer signings changed the attack. Bah Loua (2 goals and 2 assists against Ulsan, then 3 goals and 5 assists over the next four matches) and Iredale (8 goals from 13 September, including six in consecutive league matches) give Gwangju forwards who can carry the ball and finish moves in transition [Topstar News]. Moon Min-seo and Jung Ji-hoon are named as their other main attacking threats [namu.wiki].
- **xG:** not available. fbref refused the request and no Korean source I read published it. Any claim about whether Gwangju's recent scoring is sustainable is therefore unsupported by shot data.

### 3.5 Availability

- **Injuries:** Shin Chang-mu had an ankle and knee ligament injury reported as season-ending, but he scored at Pohang on 28 November, so that report is out of date. Choi Kyung-rok and Yoo Je-ho were injured at points in the season, and Kim Jin-ho has been below his pre-ACL level [namu.wiki, last edited 26 Sep]. I found no current injury list.
- **Suspensions:** none known for the tie. Hong Chul was sent off at Gangwon in R25, and that ban has been served. Yellow-card accumulation after R38 is unknown.
- **Depth:** a thin squad that often could not fill a nine-man bench in the first half of the season, with heavy minutes for rookies Kim Yong-hyuk and Gong Bae-hyun [namu.wiki]. The summer additions eased this but did not fix it.

## 4. History of promotion-relegation ties

The site's figure is that K League 2 sides have won 7 of the 16 ties since 2013 (2 of 8 in the last four years) (`site/src/data/playoffPredictor.ts`). My own tally agrees, and the 2023 to 2025 results match press reporting [Dailian on "two years without an upset"; Sports Khan, 7 Dec 2025; Daum/Newsis, 8 Dec 2025 on Bucheon's promotion]:

| Year | K League 1 side | K League 2 side | Winner |
|---|---|---|---|
| 2013 | Gangwon | Sangju | K2 |
| 2014 | Gyeongnam | Gwangju | K2 |
| 2015 | Busan | Suwon FC | K2 |
| 2016 | Seongnam | Gangwon | K2 |
| 2017 | Sangju | Busan | K1 |
| 2018 | FC Seoul | Busan | K1 |
| 2019 | Gyeongnam | Busan | K2 |
| 2021 | Gangwon | Daejeon | K1 |
| 2022 | Suwon Samsung / Gimcheon | FC Anyang / Daejeon | K1 / K2 |
| 2023 | Suwon FC / Gangwon | Busan / Gimpo | K1 / K1 |
| 2024 | Jeonbuk / Daegu | **Seoul E-Land** / Chungnam Asan | K1 / K1 |
| 2025 | Jeju / Suwon FC | Suwon Samsung / Bucheon | K1 / K2 |

The 2013 to 2021 pairings are from my own knowledge of the record and were not re-checked against a primary source in this session.

**Why the base rate is a weak prior here:**
- It is a small sample (16), and the format has changed several times (one tie from 2013 to 2021, two ties from 2022 to 2025, and now one tie against 12th place).
- The K1 sides in those ties had usually finished 10th or 11th on about 1.0 to 1.15 points per game. That makes Gwangju's season-long 0.78 an outlier, but their 1.00 since May is not.
- Seoul E-Land have played this tie before, losing to Jeonbuk in 2024 under the same head coach, Kim Do-gyun. Experience of the occasion may be a small positive, but I would not give it a number.

## 5. Seoul E-Land's style (from the repo's digests)

- **Shape.** For most of the season Seoul played a back three (3-4-3) that could switch to a back four. Since the 4-2 defeat at Yongin (R31) they have played a 4-3-3: Min Sung-jun; Kim Joo-hwan, Caio or Osmar, Baek Ji-woong, Oh In-pyo; Kang Hyeon-je, Yoon Seok-ju, Cho Jun-hyun or Park Chang-hwan; and Euller, Park Jae-yong, and Ahn Joo-wan or Carius in attack (R32 and R33 digests; SF Busan preview).
- **Possession and volume.** They dominate the ball and the shot count: 68 percent possession and 19 shots to 8 at Yongin, 64 percent in the first half against Jeonnam, and 60 percent with eight shots on target to two against Asan. The share drops after half-time, from 64 to 48 percent against Jeonnam and from 60 to 50 against Asan, which repeats the digests' recurring point about second-half fatigue.
- **Set pieces are a two-way issue.** Euller's delivery and Osmar's heading are a reliable source of goals (Osmar from a corner at Yongin, the penalty won from a corner against Jeonnam). Defending set pieces is described across the digests as a "chronic" weakness.
- **Main weaknesses.** Errors in their own build-up under pressure (Caio's back pass at Yongin, the collapse of the build-up against Paju), counters conceded when they commit numbers forward (Vitinho's stoppage-time goal at Yongin), and trouble breaking down deep blocks (Asan sat in a five and drew 1-1; Suwon Samsung absorbed 61 percent possession and won). Hwaseong showed that a coordinated press through the middle disrupts them.
- **Key players and fitness.** Euller (14 goals, 6 assists) went off against Jeonnam with an Achilles complaint and has played since. Park Jae-yong has 12 open-play goals. Osmar missed R33 with an undisclosed injury. Park Chang-hwan is back from an ankle injury.

## 6. Matchup analysis

### 6.1 Where Gwangju's style hurts Seoul

1. **The deep block and counter is the profile Seoul find hardest.** If Gwangju sit in their ten-man shell and release Bah Loua and Iredale early, the match follows the pattern of Yongin (beaten 4-2 with 68 percent of the ball) and Asan (a 1-1 draw with eight shots on target to two). In a two-legged tie Gwangju do not need to win either game outright, and a team that can defend deep suits that.
2. **Iredale knows Seoul.** He trained in Kim Do-gyun's system and knows the centre-backs' habits. I would not read much into this, but it is not nothing.
3. **Seoul's turnovers in build-up.** If Gwangju choose to press, as Lee Jung-hyo's sides did, Caio and Min Sung-jun's distribution has been punished this season. The quality of Gwangju's front line has now caught up with that tactic.
4. **Fatigue and morale.** If Seoul reach this tie, they will have played on 2 and 5 December and will just have lost a final at home. Gwangju's round-38 match on 5 December is a dead rubber they can rotate for, and they come in on their best run of the season.

### 6.2 Where Gwangju's style helps Seoul

1. **Gwangju still concede heavily.** They have 74 goals against in 37 matches, 37 in 22 since May, and two in each of their two recent wins. Against a side that averages 15 to 19 shots, a defense that gives up two a game usually loses over 180 minutes.
2. **Set pieces.** Gwangju played inexperienced rookie defenders for much of the year [namu.wiki], and inexperience is usually exposed first at set pieces. Euller's delivery against a young, deep-lying back line is Seoul's clearest edge.
3. **An open game suits Seoul.** If Gwangju attack, as their 4-2 and 4-3 scorelines suggest they will, the tie becomes a contest of attacking quality and goalkeeping. Seoul's chance volume makes that a better contest for them than a low-scoring one.
4. **The first leg at Mokdong** (assumed) lets Seoul build a lead at home, though their home results late in the season were mixed (a 1-1 draw with Asan).

### 6.3 Where I would push back

- **"Gwangju are the worst K1 side for years, so Seoul are favorites" is mostly wrong.** That conclusion rests on a squad that no longer exists. Since May, and especially since the October signings started scoring, Gwangju have been about an average 10th or 11th-placed K1 side. That is the same kind of opponent that K League 2 sides have beaten 44 percent of the time.
- **"Gwangju are flying, so the 44 percent is too high" is also overstated.** Five unbeaten against the bottom six, after 28 matches without a win, is a small sample with no xG behind it, and their defense is unchanged.

### 6.4 Conditioning on how Seoul arrive

Seoul face Gwangju only if they have just lost the final, most likely at home to Daegu or Hwaseong. Losing to a fellow K League 2 side is mild evidence that Seoul are playing below their season rating at that moment. Combined with the fixture load, I would take 1 to 2 percentage points off whatever estimate the season data supports.

## 7. Probability estimate

**Method.** I used a two-legged Poisson model with 1.25 goals per side per leg and a 0.15-goal home edge, with the K2 side hosting the first leg and the K1 side hosting the second, and extra time and penalties assumed. I calibrated it so that a "typical" K2 playoff side against a "typical" 10th or 11th-placed K1 side wins 44 percent, which matches the base rate. I then moved the goal difference per game according to how far Gwangju and Seoul differ from those typical sides. The script is in the session scratchpad, not committed. It is short and I can add it if useful.

| Shift in Seoul's goal difference per game versus the base case | Seoul win the tie |
|---|---|
| -0.20 | 37% |
| -0.10 | 40% |
| 0.00 | 44% |
| +0.10 | 47% |
| +0.20 | 51% |
| +0.30 | 55% |
| +0.40 | 59% |
| +0.60 | 66% |

**Inputs.**
- *Gwangju relative to a typical 10th or 11th-placed side.* Season-long, they are about 0.6 goals per game worse (-0.95 against roughly -0.35). Since May, they are about level (-0.23). Over the last seven matches they have been better than typical, but that is a small sample against weak opposition, so I shrink it to about +0.3. Weighting these 0.3, 0.5 and 0.2 gives Gwangju about **0.12 goals per game worse than typical.** I give the full season some weight because the post-May sample still includes their 28-match winless run, and because a defense that concedes this many goals rarely stops doing so in a short period.
- *Seoul relative to a typical K2 playoff side.* Seoul finished at 1.91 points per game and +0.66 goal difference per game (18-7-7, 60-39). A typical K2 playoff side is perhaps +0.4. After shrinking for the step up in level, that is about **+0.10.**
- *Fatigue and the lost final:* about **-0.05.**
- **Net: about +0.17, which the model turns into about 50 percent.**

**Range.** If the post-ban Gwangju is the true team (weights 0, 0.8, 0.2; net shift about 0), the model gives 43 percent. If the season-long numbers are the truth (net about +0.65), it gives 67 percent. If the recent run is real and Seoul arrive badly tired (net about -0.3), it gives 33 percent. Those are corner cases, not equally likely ones. I would state the estimate as **50 percent (plausible range 40 to 60 percent, outer bounds roughly 33 to 67)**, and say that the uncertainty is dominated by the question of which Gwangju is real, not by randomness within the tie.

**Recommendation for the predictor.** If Andy wants to change the default, set `defaultK2Chance` to 0.50 and change the explanatory copy from "Gwangju have been by a distance the weakest side in the top flight" to say they were the weakest side over the full season but have played at roughly a 10th or 11th-place level since the registration ban was lifted. That way the published page does not imply a larger edge than the evidence supports. Nothing has been changed in this PR.

## 8. Gaps and what would sharpen this

1. A match-by-match 2026 log for Gwangju with home and away splits and xG (kleague.com data portal, or fbref from a normal browser). This is the biggest gap. With it, the post-July rating could be computed directly rather than inferred from snapshots.
2. Gwangju's late-season formation and starting XI from two or three match reports, to test the deep-block claim against what they actually did in November.
3. The confirmed 2026 dates, venues and tie-break rules for the tie.
4. Gwangju's yellow-card counts going into the tie, and their round-38 team news.
5. Seoul's own news after the semi-final and final (Osmar and Euller's fitness).

## Sources

Korean press
- Topstar News, Gwangju confirmed last and headed for the playoff (8 Nov 2026): https://www.topstarnews.net/news/articleView.html?idxno=16271343
- Money Today, Gwangju 3-0 at Bucheon (25 Oct 2026): https://www.mt.co.kr/sports/2026/10/25/2026102413313760475
- Newspim, Gwangju 4-2 at Pohang (28 Nov 2026): https://www.newspim.com/news/view/20261128000077
- Newspim headlines: 22 Nov (https://www.newspim.com/news/view/20261122000101), 31 Oct (https://www.newspim.com/news/view/20261031000087), 8 Nov (https://www.newspim.com/news/view/20261108000148)
- Mudeung Ilbo headlines: https://www.mdilbo.com/detail/VuglkU/760153 and https://www.mdilbo.com/detail/VuglkU/760951; 2025 match report (2025 shape only): https://www.mdilbo.com/detail/VuglkU/750531
- Jeonnam Ilbo, Final round schedule (26 Oct 2026): https://www.jnilbo.com/news/articleView.html?idxno=90000076669
- K League notice on the 2024 playoff schedule: https://www.kleague.com/news_view.do?seq=91368&category=league&orderBy=seq&viewOption=album&page=1
- Dailian, on two years without an upset: https://www.dailian.co.kr/news/view/1581197/
- Sports Khan (7 Dec 2025): https://sports.khan.co.kr/article/202512072140006
- Daum/Newsis, Bucheon promoted (8 Dec 2025): https://v.daum.net/v/20251208211623803
- namu.wiki, 광주 FC/2026년/문제점 (user-edited; used for context and flagged where relied on): https://namu.wiki/w/%EA%B4%91%EC%A3%BC%20FC/2026%EB%85%84/%EB%AC%B8%EC%A0%9C%EC%A0%90

English
- Wikipedia, 2026 K League 1 (standings snapshot 11 Oct; relegation rules): https://en.wikipedia.org/wiki/2026_K_League_1
- Wikipedia, 2026 in South Korean football (snapshot 17 May): https://en.wikipedia.org/wiki/2026_in_South_Korean_football
- K League United, 2026 K League 1 team guide: http://www.kleagueunited.com/2026/02/2026-k-league-1-team-guide-season.html
- Taeguk Scout, 2026 K League 1 preview: https://taegukscout.substack.com/p/2026-k-league-1-preview-breaking

Repo
- `site/src/content/digests/2026-R31` to `R33`, `site/src/content/prematch-previews/2026-PO-SF_*`, `data/team_corpus.yaml`, and `site/src/data/playoffPredictor.ts` on the PR #3 branch.

Could not access: fbref (refused), namu.wiki main 2026 page, Nate Sports (blocked by robots.txt), and ko.wikipedia's 2026 playoff page (not found).
