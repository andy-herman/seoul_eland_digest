# Research Dossier: Seoul E-Land FC, the Kim Do-gyun System, and the 2026 Playoff Matchups

Prepared 29 November 2026, after Round 34 and before the semi-final against Busan IPark on Wednesday 2 December. This is an internal reference note, not a published article. It is meant to be the single place future digests, previews and predictor notes draw on for "how this team plays and why", so that each new piece does not rebuild the same picture from match reports.

**Scope and division of labor.** The Gwangju FC promotion-relegation analysis lives in `research/2026-Gwangju-Promotion-Playoff-Brief.md` (PR #5) and is summarized, not repeated, in section 8.4. The Busan semi-final preview (`site/src/content/prematch-previews/2026-PO-SF_Busan_IPark_Preview.md`) and the Round 34 digest are owned by other threads; this dossier supplies background for them and does not change them.

**Evidence levels.** Every claim carries one of three kinds of support, and the distinction matters for how hard a later article can lean on it:

- **[Data]** computed in this dossier from the K League match-centre feed for all 264 K League 2 matches through Round 33, plus the four Round 34 results that matter here. Reproducible with `research/data/dossier/season_profile.py` and `late_season_style.py` (inputs are the private `research_dump/` files on Andy's Mac; see section 10).
- **[Repo]** already established in this site's published pieces, with the article named.
- **[Press]** a named outlet, with the URL in section 11. Korean sources are paraphrased, never back-translated into quotes.

Where sources disagree, the disagreement is stated rather than resolved by preference.

---

## 1. Bottom line

1. **Seoul are the most dominant K League 2 side by shot volume and the least efficient at converting it.** They took 68 percent of all shots on target in their matches, the best share in the division by five points [Data]. They scored on 28 percent of their shots on target (league average 32) and saved only 61 percent of those they faced, the worst rate of any top-seven side [Data]. A team with Suwon Samsung's finishing and goalkeeping would have won the league on these underlying numbers. That is the central fact of the season and the main reason results have lagged performance.
2. **The identity is a second-half team.** 42 of their 58 goals in the event feed came after half-time, 29 of them after the hour [Data]. Kim Do-gyun builds matches to be won late, through substitutions and fitness, and his bench produced 13 goals [Data]. The same late window is also where they leak: 13 goals conceded from the 76th minute on, a third of their total [Data].
3. **The weaknesses are stable, named, and not fixed.** Leads lost (five matches, 13 points), set pieces conceded, and low blocks that absorb volume have been described in this site's coverage since July and by the manager himself [Repo; Press]. A playoff preview that treats any of them as solved should have to show evidence.
4. **The matchups differ sharply.** Busan are, on second-half-season form, a below-average side in attack (0.74 opponent-adjusted goals per game since Round 16, the lowest in the division) [Data], which makes them the weakest of the three possible opponents despite the 2026 head-to-head split. Daegu are the most dangerous final opponent because their strength (21 goals after the 76th minute, 18 by substitutes) attacks Seoul's weakest window [Data]. Hwaseong are the opponent most likely to make the final a low-event match, with the best defense of the four playoff sides since Round 16 [Data].
5. **The model's semi-final number survives an independent check.** A simple opponent-adjusted Poisson fit gives Seoul 72 percent (full season) to 87 percent (since Round 16) to go through against Busan, which brackets the Run-In Predictor's 77 percent [Data; Repo]. Nothing here argues for revising the published number.

---

## 2. The club in brief

### 2.1 Origins and identity

- Founded 14 April 2014 by E-Land Group, approved by the K League that August, first season 2015 in K League 2 [Repo: *Seoul E-Land FC, Explained*; Press: Wikipedia]. E-Land had run the semi-professional E-Land Puma from 1992 to 1998, folded in the Asian financial crisis; the professional club is its successor [Repo].
- Crest: Han River, Namsan, five stars and three leopards for Speed, Stamina and Skill. Navy and gold. Nicknamed the Leopards [Repo].
- Home: Seoul Olympic Stadium (Jamsil) 2015 to 2021; Mokdong Stadium (Yangcheon-gu, capacity 15,511) since 19 March 2022, arrangement running through 2031 [Repo; Press: Wikipedia]. Record league crowd: 11,077 against Suwon Samsung at Mokdong in September 2026 [Repo: *The Month It Slipped*].
- The only Seoul derby ever played was a 2021 Korean FA Cup tie, won 1-0 by E-Land at Seoul World Cup Stadium [Repo].

### 2.2 Season record, 2015 to 2026

| Season | Teams | Finish | How it ended | Head coach |
|---|---|---|---|---|
| 2015 | 11 | 4th | Semi-playoff 3-3 at Suwon FC, out on the draw rule | Martin Rennie |
| 2016 | 11 | 6th | | Rennie; In Chang-soo (caretaker); Park Kun-ha |
| 2017 | 10 | 8th | | Kim Byung-soo |
| 2018 | 10 | 10th (last) | | In Chang-soo |
| 2019 | 10 | 10th (last) | | Kim Hyun-soo; Woo Sung-yong (caretaker) |
| 2020 | 10 | 5th | | Chung Jung-yong |
| 2021 | 10 | 9th | | Chung Jung-yong |
| 2022 | 11 | 7th | | Chung Jung-yong |
| 2023 | 13 | 11th | | Park Choong-kyun |
| 2024 | 13 | 3rd | Beat Jeonnam in the playoff, lost the K1 tie to Jeonbuk 2-4 on aggregate | Kim Do-gyun |
| 2025 | 14 | 4th, 65 pts | Lost the semi-playoff 0-1 at home to Seongnam (84th-minute header) | Kim Do-gyun |
| 2026 | 17 | 3rd, 61 pts | Playoffs in progress | Kim Do-gyun |

Sources: positions and coaches from the English Wikipedia club page; playoff outcomes from this site's *Explained* guide, K League United's 2025 review and the Gwangju brief's tie table. One discrepancy: K League United's 2026 preview says Seoul "finished bottom" in 2021 after five opening wins; Wikipedia's table has 9th of 10. We use 9th and note the conflict.

**Reading the history critically.** Two facts frame every promotion narrative about this club. First, eight of the eleven seasons before Kim Do-gyun produced a finish in the bottom half. Second, the three Kim seasons are the three best in the club's history by points per game, and all three have ended in knockout football. The playoff record is now one tie won (Jeonnam 2024) and three lost (Suwon FC 2015, Jeonbuk 2024, Seongnam 2025). "Seoul always fail in the playoffs" is therefore a sample of four, two of them single matches decided by one goal; it is a fair description of the supporters' experience and a weak basis for a forecast.

### 2.3 The manager

- Kim Do-gyun, born 13 January 1977 in Yeongdeok. Midfielder for Ulsan Hyundai (1999 to 2003), Kyoto Purple Sanga, Seongnam and Jeonnam; 10 senior caps [Press: Wikipedia]. Coached at Ulsan before taking Suwon FC.
- Suwon FC 2020 to 2023: promoted through the playoff in his first season (2020); top-six Final A in 2021; survived via the relegation playoff in 2023 (1-2, 5-2 aet against Busan), then left [Repo: *Season Review, Part 23*; *Kim Do-gyun and Pohang*; Gwangju brief]. **Unresolved:** this site has published both "4th" (*Part 23*) and "5th" (*Kim Do-gyun and Pohang*) for the 2021 K League 1 finish. Fix before either is quoted again.
- Seoul E-Land since 14 December 2023. 100th career K League win on 4 September 2026 (247 matches; 100-59-88) [Repo]. Refused to force a move when Ulsan HD made him their first choice in January 2026; set "promotion, no conditions" as the 2026 target at media day [Repo; Press: Best Eleven via Daum].
- Pohang speculation: no named outlet has linked him to the vacancy as of 26 November [Repo: *Kim Do-gyun and Pohang*]. His contract length has never been reported.

---

## 3. How Kim Do-gyun's Seoul play

### 3.1 Shape over the season

| Phase | Rounds | Base shape | Notes |
|---|---|---|---|
| Spring | 1 to 15 | Back three (3-4-3 / 3-5-2) | 3-5-2 listed by OhmyNews for R3 v Busan. 1.73 points per match. Ended with the 1-2 home loss to winless Cheongju, after which Kim publicly questioned whether he should continue [Repo: *Part 23*] |
| Summer reset | 16 to 30 | Back four (4-3-3 / 4-2-3-1), with tactical returns to a three | Kim told Best Eleven before Gimhae (R16) that the team would "simply go to a four". Back three reused at Suwon FC (R18), v Daegu (R27, Park Chang-hwan suspended) and v Gimhae (R29, Caio, Osmar and Baek) [Repo] |
| Run-in | 31 to 34 | 4-3-3 | Used since the 4-2 loss at Yongin [Gwangju brief §5; Busan preview] |

What the change bought was defensive: 1.42 goals conceded per match with a three against 0.93 with a four through Round 27, while scoring barely moved [Repo: *Part 23*]. The opponent-adjusted fit agrees in direction but not in size: Seoul's expected goals against an average opponent fell only from 1.16 (full season) to 1.09 (Round 16 onward) [Data], because the back-four era also contains Yongin (2-4), Jeonnam (3-2) and Asan (1-1). The honest summary is that the four improved the defense against weak teams and has not yet been tested against a good one in a match Seoul needed to win.

**Principle, not formation.** The more durable idea is positional flexibility in personnel. Baek Ji-woong, a midfielder by trade, plays center-back "for build-up and mobility", and Kim has said he picks players for their strengths rather than their listed position [Press: The Fact, 12 Sep]. Osmar has moved between center-back and the base of midfield all year. Oh In-pyo is a wing-back in a three and a full-back in a four. A preview should name the players and their jobs, not just the numbers.

### 3.2 In possession

Late-season match-centre sums (Rounds 25 to 33, seven Seoul matches) [Data]:

| Metric | Seoul | League rank | Comment |
|---|---|---|---|
| Pass share (possession proxy) | 59% | 1st (tied with Cheongju) | Press reports give 60 to 68% in individual matches |
| Pass accuracy | 87% | 2nd | |
| Shots per match | 17.9 | 2nd (Suwon FC 18.6) | |
| Shots on target per match | 8.0 | 1st by 1.6 | |
| Share of shots taken inside the box | 64% | mid-table | Euller shoots from distance by design [Press: K League United preview] |
| Aerial duels won per match | 23.0 | 2nd | Twin towers and Park Jae-yong |

The picture is a possession side that also goes direct when it needs to: Park Jae-yong (191 cm), Kim Hyun (192 cm), Caio (192 cm) and Osmar (191 cm) give Seoul the aerial option most possession teams lack [Repo: *Strikers and Twin Towers*]. Build-up runs through the center-backs: Caio and Osmar exchanged 23 to 31 passes per match in their starts together, and the Osmar to Baek pairing is the squad's third-most-used passing combination [Repo].

The weakness in possession is the first pass under pressure. Min Sung-jun's distribution produced "several mistakes" early against Suwon Samsung, and the repo's digests record turnovers in build-up at Yongin and Paju [Press: Money Today; Gwangju brief §5]. A side that presses the goalkeeper and the left center-back can force the errors Seoul's dominance otherwise denies them.

### 3.3 Chance creation and finishing

This is where the expert reading parts company with the table.

| Team | SoT for-against | SoT share | Goals per SoT | Saves per SoT faced |
|---|---|---|---|---|
| **Seoul E-Land** | 208-100 | **0.68** (1st) | 0.28 (15th) | 0.61 (14th) |
| Suwon Samsung | 184-110 | 0.63 | 0.30 | 0.76 |
| Suwon FC | 151-135 | 0.53 | 0.38 | 0.77 |
| Daegu | 158-132 | 0.54 | 0.39 | 0.70 |
| Hwaseong | 129-119 | 0.52 | 0.35 | 0.72 |
| Busan | 120-142 | 0.46 | 0.39 | 0.73 |
| League | | | 0.32 | 0.68 |

Rounds 1 to 33, event feed [Data]. The 0.61 save rate matches Sofascore's figure in the Min Sung-jun review (61%), which is a useful check on the feed [Repo].

Three readings, in order of how much weight they bear:

1. **The finishing gap is partly real and partly variance.** Seoul's low conversion is consistent with a team that shoots from range (Euller), takes many shots against packed boxes, and has strikers who score "whatever arrives" rather than elite finishers [Repo]. Some of it is structural. But a 4-point gap on 208 shots is about 8 goals, which is within what chance alone produces over a season. Expect partial reversion, not a cure.
2. **The goalkeeping gap is the bigger number and the more worrying one.** Seoul concede few shots on target (3.2 per match, fewest in the league) but those they do concede go in 39 percent of the time. That fits the qualitative evidence: they concede on counters when they commit numbers, and from set pieces, both of which produce high-quality chances from few attempts [Repo: *Part 23*; Gwangju brief §5]. Min Sung-jun's own split (about 55 percent saved to Round 16, about 68 percent after) says part of it was early-season form [Repo]. A model that rates Seoul on goals alone underrates them; one that rates them on shots alone overrates them.
3. **The playoffs magnify both.** In a single match, a team that wins the shot count 18 to 10 and converts badly is exactly the team that loses 0-1. This is the Seongnam 2025 match and the Suwon Samsung September match in one sentence.

### 3.4 Out of possession and transitions

- Seoul press to win the ball back high in the first half and their possession share falls after half-time (64 to 48 percent against Jeonnam, 60 to 50 against Asan) [Gwangju brief §5]. Whether that is a deliberate mid-block or fatigue is not settled by the data; it coincides with the window where they score most and concede most.
- They are vulnerable to the counter when chasing: the stoppage-time goal at Yongin, the March winner by substitute Baek Ga-on for Busan from a long ball flicked on [Repo; Press: OhmyNews].
- They foul little (9.4 per match late in the season, 4th fewest) [Data], so set pieces conceded come mainly from corners rather than free kicks.

### 3.5 Set pieces

- **Attacking:** seven of the first 25 goals came from dead balls [Repo: *Part 23*]. Euller takes almost everything: 85 corners through roughly Round 30, with Carius (36) and Son Hyuk-chan (34) behind him; Euller has also scored four penalties without a miss [Data: club_K31]. His left-footed free kick is a known weapon [Repo]. Targets: Osmar, Caio, Park Jae-yong, Kim Hyun, Baek Ji-woong.
- **Defending:** the clearest repeated weakness. Goals conceded from corners at Chungnam Asan, Seongnam, Suwon Samsung and Daegu by September, and from corner second phases against Gimhae in October; at least six of the first 30 goals Min Sung-jun conceded came from set pieces [Repo]. The two tall center-backs have not fixed this: both Gimhae goals came from crosses [Repo].

### 3.6 Game management and the bench

| Game-state measure (R1-R34) | Seoul | Busan | Daegu | Hwaseong |
|---|---|---|---|---|
| Goals for, 1-45 / 46-90 | 16 / 42 | 19 / 28 | 20 / 41 | 15 / 30 |
| Goals against, 1-45 / 46-90 | 15 / 24 | 12 / 26 | 17 / 23 | 15 / 18 |
| Goals for / against, 76'+ | 14 / 13 | 15 / 11 | 21 / 9 | 11 / 8 |
| Points per match, scoring first | 2.27 (15) | 2.15 (20) | 2.61 (18) | 2.44 (16) |
| Points per match, conceding first | 1.57 (14) | 0.44 (9) | 0.91 (11) | 0.50 (12) |
| Led but did not win (points dropped) | 5 (13) | 7 (17) | 4 (9) | 6 (13) |
| Trailed but took points (points won) | 10 (22) | 2 (4) | 7 (13) | 5 (7) |
| Goals by substitutes | 13 | 11 | 18 | 12 |

[Data]. Minutes use the feed's match clock; stoppage time is counted in the 76-90 bin. Seoul's R34 goals are not in the event feed and are excluded from timing, which is why goals for total 58 rather than 60.

The most important line is the one preview writers usually skip: **Seoul are the best comeback team in the division by a distance** (22 points won from losing positions, 1.57 points per match after conceding first). The "cannot hold a lead" narrative is accurate (13 points), but Busan dropped more from winning positions (17) and Hwaseong as many. What distinguishes Seoul is not fragility but volatility: they are rarely out of a match and rarely safe in one. For a semi-final where a draw suffices, the comeback record matters more than the leads-lost record, because conceding first is survivable for this team and close to fatal for Busan (0.44 points per match).

**Substitutions.** Kim's changes are a planned weapon, not a reaction: an attacking change after 30 minutes at Busan in August that produced the winning cross; a double change on the hour at Gimhae that turned 0-0 into 3-1; Ahn Joo-wan and Lee Ju-hyeok together on 53 minutes against Cheonan [Repo: *Part 23*]. The under-22 rule ties the number of substitutions to young players used, and Seoul's young starters (Baek, Ahn, Cho Jun-hyun, Son Hyuk-chan) mean they have always had all five [Repo].

### 3.7 Rotation

Kim rotates heavily and the record is mixed: the all-domestic XI that won 1-0 at Jeonnam in May worked; the rested side that lost to Cheongju in June and the five changes at Seongnam in August did not [Repo]. Round 34 at Gyeongnam (eight changes, 2-0 win, Kim Hyun twice) was the cleanest success, and it protected Baek Ji-woong and Kim Oh-kyu from a fifth booking by splitting the match between them [Repo: Busan preview]. Expect a full-strength XI on Wednesday; the question for Saturday is whether he rotates between two matches three days apart.

---

## 4. Squad roles

Ages and numbers through roughly Round 30 unless stated (club_K31 feed counts apps, sub appearances, goals, assists and cautions) [Data; Repo].

### 4.1 Probable first XI (4-3-3)

| Role | Player | Job in the system | Season line |
|---|---|---|---|
| GK | Min Sung-jun | Every league minute; 2025 K2 Best XI at Incheon. Shot-stopping improved after Round 16; distribution under pressure is the risk | 31 apps; ~61% saves |
| RB | Oh In-pyo | Width and delivery; joint-most assists in the squad by October | 28 starts, 2 G, 5 A |
| CB | Baek Ji-woong | The ball-playing center-back, converted from midfield; 2025 club Young Player; Best XI shortlist. One caution from a ban | 27 starts, 4 G, 2 A, 4 YC |
| CB | Caio Marcelo | Left-footed, 192 cm, signed from Daegu 18 August; 92.9% passing v Gimhae | 7 apps by R30 |
| LB | Kim Joo-hwan | Defensive full-back | 10 starts |
| CM | Park Chang-hwan | The engine and best passer by accuracy; captain in Kim Oh-kyu's absence; tore an ankle ligament at Yongin and returned. Eight cautions in the feed, past both the 5th and 8th thresholds | 26 starts, 2 G, 4 A, 8 YC |
| CM | Yoon Seok-ju | Holding midfielder | 14 starts |
| CM | Cho Jun-hyun | Young rotation midfielder | 12 starts |
| LW | Alan Carius | Creator from the left after an Achilles rupture; Player of the Round on return | 3 G, 4 A in 19 |
| CF | Park Jae-yong | Target striker, 191 cm, "scores whatever arrives"; 12 league goals, none from penalties; rebuilt after two one-goal seasons | 12 G, 6 A |
| RW | Euller | Left-footed inside forward from the right, long shots, all set pieces, penalties; 14 G and 6 A; 2025 club MVP; Seoul have not lost when he scores (15 W, 5 D in 20) | 14 G, 6 A |

### 4.2 Alternatives that change the match

- **Osmar** (38, 191 cm): the season's strongest individual split. With him starting, 2.31 points per match and 0.94 conceded; without, 1.42 and 1.42 (through Round 29) [Repo]. Missed Round 33 injured, returned in midfield at Gyeongnam. Whether he starts at center-back for Caio is the single most consequential selection question for the semi-final, and the evidence favors him.
- **Kim Oh-kyu** (captain): center-back cover with leadership value; one caution from a ban.
- **Kim Hyun** (192 cm): 20 of 26 appearances from the bench; scored both goals at Gyeongnam. The obvious late aerial change.
- **Ahn Joo-wan** (17): youngest debutant in K League 2 history, youngest scorer and youngest to score twice in a K League match. The one player who attacks the space behind a deep line [Repo]. 14 of 19 appearances as a substitute.
- **Byun Kyung-jun** left for military service on 3 August; the squad has lacked his pace off the bench since [Repo].
- **Kang Hyeon-je, Gabriel, Lee Ju-hyeok, Son Hyuk-chan, Seo Jin-seok, Bae Seo-jun, Park Jae-hwan, Kim Hyun-woo**: rotation and depth.

### 4.3 Concentration risk

Euller and Park Jae-yong have 26 league goals between them, about 45 percent of the total; with Baek Ji-woong, three players account for half of everything [Repo; Data]. Euller went off against Jeonnam with an Achilles complaint and has played since [Gwangju brief]. If either striker is missing, Seoul lose not just goals but their set-piece delivery (Euller) or their aerial outlet (Park).

### 4.4 Discipline for the bracket

K League 2 bans after the 5th, 8th, 10th and 12th caution, and cautions carry into the playoffs [Repo: predictor `context.json`]. Baek Ji-woong and Kim Oh-kyu are each one caution from missing the next match [Repo: Busan preview]. Son Hyuk-chan showed five cautions in the feed and Park Chang-hwan eight; both thresholds already passed and served by the feed's count, so neither is at an immediate threshold unless the next caution is their 10th (Park) or 8th (Son). **Check these against the official disciplinary list before the final preview is written**, because the feed counts may lag.

---

## 5. 2026 season patterns

### 5.1 Results by phase

| Phase | Rounds | Points per match | Note |
|---|---|---|---|
| Spring, back three | 1-15 | 1.73 | Includes 0-3 at Asan and 1-2 v Cheongju |
| Summer to early autumn | 16-29 | 2.15 | Unbeaten in nine from R16 to R25; the run ended with 0-1 v Suwon Samsung |
| Run-in | 31-34 | 1.75 | Lost at Yongin, drew v Asan; automatic promotion lost |
| Last 10 | 25-34 | 2.00 (20 pts, 20-12) | Second-best form in the league behind Daegu (21) |

[Data; Repo: *The Month It Slipped*]

### 5.2 Home and away

Away 1.94 points per match, home 1.88 [Data]. Through Round 27 the gap was larger (1.92 against 1.77) and four of the six defeats at that point came at Mokdong [Repo]. The pattern has a plausible mechanism rather than being pure noise: away opponents open up, and Seoul are a better side with space than without it. All playoff matches Seoul play are at Mokdong. Home advantage in the Poisson fit is worth about 11 percent on goals for an average team [Data], so the venue still helps; it helps Seoul less than it helps most teams.

### 5.3 Against the low block

The known failure mode. 21 shots, 15 on target, one goal against Paju; 18 shots and none against Suwon Samsung; three draws in four rounds in August against deep sides [Repo]. The data support it: Seoul's goals per shot on target is 15th of 17 even though their volume is 1st [Data]. The mitigations Kim uses are height (late aerial substitutes), runners in behind (Ahn), and set pieces.

### 5.4 Against the top half

Seoul's record against the other five sides in the top six this season: Suwon Samsung L 1-2, L 0-1; Suwon FC W 3-0, D 2-2; Daegu W 3-1, W 2-1; Hwaseong L 1-2, D 0-0; Busan L 2-3, W 2-1. That is 4 W, 2 D, 4 L, 14 points from 10 matches (1.40 per match) [Data]. Kim himself said after the Suwon Samsung defeat that the team must find a way to play against higher-level sides [Press: Money Today]. The record is notably better against attacking opponents (Daegu, Suwon FC) than against compact ones (Suwon Samsung, Hwaseong), which is the low-block pattern again.

---

## 6. Strengths and weaknesses, ranked by how much they should move a forecast

| # | Item | Direction | Evidence strength | Playoff relevance |
|---|---|---|---|---|
| 1 | Shot-on-target dominance (68%) | Strength | Strong, 31 matches | High. Underlying quality is better than 61 points |
| 2 | Comebacks (22 points from losing positions) | Strength | Strong | High. Conceding first is survivable |
| 3 | Bench impact and late scoring (42 of 58 goals after HT) | Strength | Strong | High. 90-minute matches with no extra time |
| 4 | Set-piece delivery and aerial threat | Strength | Moderate | Medium to high |
| 5 | Late goals conceded (13 from 76') and leads lost | Weakness | Strong | High, especially against Daegu |
| 6 | Saves per shot faced (0.61) | Weakness | Moderate (improving after R16) | High in single matches |
| 7 | Set pieces defended | Weakness | Moderate, repeated | Medium to high |
| 8 | Low blocks | Weakness | Strong | High against Hwaseong; medium against Busan |
| 9 | Build-up errors under a press | Weakness | Anecdotal | Medium (Hwaseong press) |
| 10 | Concentration on Euller and Park | Risk | Structural | Depends on fitness |

---

## 7. Opponent profiles

### 7.1 Busan IPark (6th, 50 points; semi-final opponent)

- **Manager:** Cho Sung-hwan. A 4-2-3-1 at Mokdong in March [Press: OhmyNews].
- **Trajectory:** led the division for much of the summer; then a seven-match winless run and four straight defeats from mid-July [Repo: Busan preview, citing Busan Ilbo]. No goal in their last three league matches (270 minutes), two shots against Cheongju [Repo].
- **The data say the collapse is real, not a bad month.** Full-season opponent-adjusted net rating +0.24 (6th); since Round 16, **-0.23 (11th), with 0.74 expected goals for per game, the lowest of all 17 sides** [Data]. Late-season they keep 56 percent of the passes but take 9.9 shots a match, which is sterile possession [Data].
- **Where they are dangerous:** at home (1.94 points per match) far more than away (1.19) [Data]; late (15 goals after the 76th minute); with substitutes (Baek Ga-on's 90+1 winner at Mokdong in March) and long balls flicked on [Press: OhmyNews].
- **Where they are fragile:** conceding first. When Busan concede first they take 0.44 points per match, the worst of the four playoff sides [Data]. They also dropped 17 points from winning positions, more than Seoul [Data].
- **Personnel:** Cristian Renato dropped after a drink-driving incident in October, no reported return; Gabriel at center-forward since [Repo: Busan preview].
- **Head-to-head:** 2024 W 3-0, W 2-1, D 0-0; 2025 D 2-2, L 1-4, W 3-0; 2026 L 2-3 (H), W 2-1 (A). Seoul 4 W, 2 D, 2 L in the last eight league meetings [Data].

### 7.2 Daegu FC (4th, 60 points; possible final opponent)

- **Manager:** Choi Sung-yong, since 21 April after Kim Byung-soo was sacked following Round 8 [Repo: predictor `context.json`]. Relegated from K League 1 in 2025 [Press: Newsis].
- **Style:** the most direct of the four. 49 percent pass share, 67 percent of shots from inside the box, and the biggest aerial edge in the league late in the season (18.8 won to 13.8) [Data]. A 4-5-1 with Dekers alone up front at Jeonnam; aggressive pressing and quick attacks [Press: Kyungbuk Maeil]. Cesinha is the creator and corner taker; Edgar the aerial target (the winner at Seongnam was Edgar's header from Cesinha's corner); Serafim reached ten goals and ten assists [Press: Kyungbuk Maeil].
- **The key number:** 21 goals after the 76th minute, 18 goals by substitutes and 2.61 points per match when scoring first, all the best of the four sides [Data]. Last ten: 21 points, the best form in the league [Data].
- **Weak point:** they concede (41) and they concede to good sides; a DGMBC preview in August described weakness against top-table opponents [Press]. Seoul beat them twice in 2026 (3-1 away, 2-1 home) [Data].
- **Matchup:** the most dangerous final for Seoul despite the 2-0 season series, because Daegu's best window (76' onward, substitutes, set pieces through Cesinha and Edgar) is Seoul's worst. The Poisson cross-check puts Seoul's chance of going through at home at 65 to 70 percent, the lowest of the three opponents [Data].

### 7.3 Hwaseong FC (5th, 51 points; possible final opponent)

- **Manager:** Cha Du-ri, in his second season, the club's second in the K League [Press: OSEN via Daum; Kyunghyang].
- **Style:** a back three with wing-backs Kim Dae-hwan and Park Gyeong-min and Voinovic central in June [Press: MyDaily]; three forwards and direct, quick passing into the space behind by August, with 35 percent possession in the 5-1 win over Daegu [Press: Kyunghyang]. Against Seoul in April they used what Asia Economy called a five-back defensive setup [Press]. Treat these as one system that defends with five and attacks with three, not as a contradiction, but no source states it in those words.
- **Data profile:** the best defense of the four since Round 16 (0.78 expected goals against) [Data]. 74 percent of their shots come from inside the box, the most selective attack in the league, and they foul the most of the four (13.1 per match) [Data].
- **Key players:** Plana (penalty and assist against Seoul in April; four goals against Daegu); Petrov; Demetrius as the super-sub who scored the 78th-minute winner at Mokdong and forced Min Sung-jun's save of the season [Press: Asia Economy; MyDaily; Repo].
- **Weak point:** struggles against a press and in getting out of pressure [Press: The Fact]; 0.50 points per match when conceding first [Data].
- **Head-to-head:** 2025 W 1-0, D 0-0, D 1-1; 2026 L 1-2 (H), D 0-0 (A). Seoul have one win in five and three goals scored [Data]. This is the opponent that has most consistently neutralized Seoul.

---

## 8. Matchup analysis

### 8.1 Semi-final: Seoul v Busan (Mokdong, Wednesday 2 December, draw sends Seoul through)

**Seoul's structural edges.** Busan cannot currently create; Seoul generate eight shots on target a match. Busan's record after conceding first is the worst of the four playoff sides, and Seoul have scored in every one of their last seven league matches [Repo]. Busan's away form (1.19) is mid-table.

**Busan's route to a win.** Keep it at 0-0 or 0-1 into the last 20 minutes, then win it late with substitutes and long balls, which is exactly how they won at Mokdong in March [Press: OhmyNews]. Their late-goal count (15 after 76') is respectable even in a poor season.

**What the dossier adds to the published preview.** The preview frames the risk as Seoul's habit of losing leads. The data suggest a sharper framing: Busan's whole chance rests on Seoul's finishing gap. A Seoul side that converts at its season rate (0.28 per shot on target) and gets its usual eight on target will score about twice. The real danger is a low-event match where Seoul's volume is suppressed early, which is the Hwaseong pattern and not Busan's.

**Cross-check.** Poisson at Mokdong: Seoul through 72 percent (full-season ratings) to 87 percent (since Round 16, with an inflated home factor) [Data]. The Run-In Predictor's 77 percent sits between them [Repo]. Historically the higher seed goes through 17 of 24 K League 2 playoff matches and draws run at 42 percent, which the models under-predict [Gwangju brief §1]; both facts favor the side for whom a draw is enough.

### 8.2 Final against Daegu (Mokdong, Saturday 5 December, draw sends Seoul through)

- **For Seoul:** two wins out of two in 2026; Daegu concede; Seoul's possession denies Cesinha the ball.
- **Against Seoul:** this is a contest between Seoul's worst minutes and Daegu's best. Daegu score most after the 76th minute, score most from the bench, and attack set pieces with the league's strongest aerial profile. Seoul concede 13 after the 76th minute and defend corners poorly. A Seoul lead at the hour is less safe against Daegu than against anyone.
- **Implication for Kim:** this is the one opponent against whom using the draw rule early (managing the second half with possession rather than pushing for a second goal) has a defensible case, because Daegu's late threat is more reliable than Seoul's ability to put the game away. That cuts against the club's stated attacking intent and is the most interesting tactical question of the week.

### 8.3 Final against Hwaseong (Mokdong, Saturday 5 December, draw sends Seoul through)

- **For Seoul:** Hwaseong are poor after conceding first (0.50); Seoul's possession and press target exactly what The Fact identified as Hwaseong's weakness, playing out under pressure.
- **Against Seoul:** one win in five against Cha Du-ri's side; the five-back block and the counter beat Seoul at Mokdong in April. This is the low-block problem against the best low block in the bracket.
- **Implication:** the most likely final to be decided by one goal or by none, which favors Seoul through the draw rule. Set pieces are the probable deciding route, which makes Euller's delivery and Osmar's selection matter most here.

### 8.4 The K League 1 tie against Gwangju (only if Seoul lose the final)

Covered in full by the Gwangju brief (PR #5). Summary: legs on 9 December (Mokdong) and 13 December (Gwangju World Cup Stadium), aggregate then extra time and penalties, no away goals; Seoul about 47 percent (44 to 52) to win the tie. The brief's matchup points are consistent with this dossier: Gwangju's 5-3-2 and counter attack Seoul's turnover and transition weaknesses; Seoul's set pieces attack a young defense. The one addition from this dossier is that the scenario follows a lost home final, which on this team's history (leads lost, late concessions) is the psychologically worst entry point, and it would be Seoul's fourth match in twelve days.

---

## 9. Guidance for future pieces

1. **Lead with shot share, not the table.** "Third with 61 points" undersells the team; "the most dominant side in the league by shots on target, undone by conversion and goalkeeping" is both more accurate and more interesting.
2. **Retire "cannot hold a lead" as a standalone claim.** Pair it with the comeback record every time. Volatility is the honest description.
3. **Name the job, not the number.** Baek Ji-woong is a ball-playing center-back who is a midfielder; Osmar is a center-back or a six depending on the opponent.
4. **Quote the late-goal tables carefully.** Minutes come from the feed's match clock, stoppage time is folded into the last bin, and Round 34 is not in the event feed.
5. **Resolve the 2021 Suwon FC finish** (4th or 5th) before quoting it again.
6. **For the predictor:** the dossier's numbers support the published semi-final figure and suggest no change. If anything is revised, the case is a modest bump in the knockout draw rate (Gwangju brief §1), not a rating change.

---

## 10. Data and method

- **Source data:** `research_dump/predictor/schedules.json` (2024 to 2026 schedules and results), `research_dump/r34_kit/api/info_all.json` (match-centre events for games 1 to 264: goals, own goals, assists, shots on target, substitutions, cards), `research_dump/predictor/lineups/*.json` (team and player sums for games 194 to 264, Rounds 25 to 33), and `research_dump/r34_kit/api/club_K31.json` (season player totals, through about Round 30). All were pulled from kleague.com by `scripts/predictor_fetch.py` and related tools on Andy's Mac.
- **Round 34** is hand-entered for the four matches that set the playoff table (Gyeongnam 0-2 Seoul, Cheonan 1-1 Daegu, Chungnam Asan 0-0 Busan, Gimpo 0-1 Hwaseong), from Star News, Best Eleven and FourFourTwo Korea as cited in the Busan preview. The other four Round 34 results are not included, so the table in the script output is final only for the top-six order.
- **Ratings:** multiplicative Poisson attack and defense ratings with a common home factor, fitted by iterative proportional scaling with light shrinkage (0.5 pseudo-goals). Reported as expected goals for and against an average opponent at a neutral ground. The since-Round-16 fit has a home factor of 1.31, which looks inflated by a small sample, so its probabilities are an upper bound.
- **Shots on target** are the feed's `유효슈팅` events. Goals per shot on target uses league goals over those events. The ratios are comparable across teams; the absolute level should not be compared with other providers without checking whether goals are counted inside the shot events. The Seoul save rate (0.61) matches Sofascore's published figure, which suggests the feed is consistent.
- **Game states** are rebuilt from goal and own-goal events in order. "Led but did not win" counts matches in which Seoul were ahead at any point and finished with a draw or defeat; points dropped are 3 minus points taken. "Goals by substitutes" counts goals scored by a player who entered as a substitute in that match.
- **Run:** `python3 research/data/dossier/season_profile.py <path-to-research_dump>` and `python3 research/data/dossier/late_season_style.py <path-to-research_dump>`. Standard library only.

## 11. Sources

Repository pieces: *Seoul E-Land FC, Explained* (guide); *Season Review, Part 23: Kim Do-gyun*; *Kim Do-gyun and Pohang*; *Strikers and Twin Towers*; *The Month It Slipped*; *State of the Club, August*; *Season Review: Min Sung-jun*; `2026-PO-SF_Busan_IPark_Preview.md`; `research/2026-Gwangju-Promotion-Playoff-Brief.md` (PR #5); `data/team_corpus.yaml`; `research_dump/predictor/context.json`.

External:
- Wikipedia, Seoul E-Land FC (season table, coaches, stadium): https://en.wikipedia.org/wiki/Seoul_E-Land_FC
- Wikipedia, Kim Do-kyun (playing and coaching career): https://en.wikipedia.org/wiki/Kim_Do-kyun
- K League United, 2026 season preview, Seoul E-Land: https://www.kleagueunited.com/2026/02/2026-season-preview-seoul-e-land.html
- K League United, 2025 season review, Seoul E-Land: https://www.kleagueunited.com/2026/01/2025-season-review-seoul-e-land.html
- K League United, Seongnam semi-playoff report, 28 Nov 2025: https://www.kleagueunited.com/2025/11/devasted-seoul-e-land-lick-their.html
- The Fact, Round 26 preview (Kim Do-gyun's balance, Baek at center-back), 12 Sep 2026: https://news.tf.co.kr/read/ogmeta/2364772.htm
- The Fact, Suwon Samsung v Hwaseong preview (Hwaseong's weaknesses), 17 Oct 2026: https://news.tf.co.kr/read/ogmeta/2376599.htm
- Money Today, Seoul E-Land 0-1 Suwon Samsung, 12 Sep 2026: https://www.mt.co.kr/sports/2026/09/12/2026091217585248838
- OhmyNews, Seoul E-Land 2-3 Busan, 15 Mar 2026: https://star.ohmynews.com/NWS_Web/OhmyStar/at_pg.aspx?CNTN_CD=A0003214920
- Asia Economy, Seoul E-Land 1-2 Hwaseong, 27 Apr 2026: https://www.asiae.co.kr/en/article/2026042717041408536
- Asia Economy, Hwaseong 3-2 Busan, 18 May 2026: https://www.asiae.co.kr/en/article/2026051809444170202
- Kyunghyang Sports, "Cha Du-ri football", 3 Aug 2026: https://sports.khan.co.kr/article/202608030000006
- MyDaily, Hwaseong's back three, 2 Jun 2026: https://www.mydaily.co.kr/page/view/2026060200281453985
- Kyungbuk Maeil, Jeonnam 2-4 Daegu, 24 Oct 2026: https://kbmaeil.com/article/20261024500072
- Kyungbuk Maeil, Seongnam 0-1 Daegu, 8 Nov 2026: https://kbmaeil.com/article/20261108500086
- Daegu MBC, Daegu preview, Aug 2026: https://dgmbc.com/NewsArticle/857876
- Star News, playoff format, 27 Oct 2026: https://www.starnewskorea.com/en/sports/2026/10/27/2026102718381478900
