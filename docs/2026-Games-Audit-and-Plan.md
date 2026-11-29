# Games Audit and Playoff Plan (29 November 2026)

Scope: the eleven games on `/play`, `/pt/play` and `/ko/play`, plus proposals for new games around the playoff (semi-final v Busan, Wednesday 2 December, 19:00 KST; final Saturday 5 December; K League 1 tie v Gwangju on 9 and 13 December if Seoul lose the final). This is a plan, not an implementation. Times are KST unless marked PT (Pacific).

## 1. Bottom line

1. **The portfolio is broad and well built, but nothing in it is about the playoff.** Eleven games and roughly 34,000 lines of game modules plus 8,000 in their page components, yet no game responds to the fact that Seoul are three matches from K League 1. The single highest-value move this week is a small, shareable prediction game tied to Wednesday, not a twelfth arcade game.
2. **The Korean edition has no Korean games.** Not one game ships a `ko` locale (every `i18n.ts` is typed `"en" | "pt"`), and the Korean hub sends all eleven cards to the English pages with an "영어" badge. The Korean readership is the club's actual fan base, so this is the largest quality gap on the site, larger than any single game's UX.
3. **Two game descriptions name commercial products** ("KartRider-style", "in the style of Crazy Arcade", in all three locales). Both are Nexon titles. Naming them invites an IP comparison the site does not need and gains nothing. Remove the references this week; it is a ten-minute change.
4. **The site cannot currently tell which games work.** Vercel Web Analytics records page views only; no game emits a start, finish or share event. Every prioritization below is therefore a judgment from the code, not from usage data. Adding a handful of custom events is cheap and should precede any large investment.
5. **Penalties are the wrong theme for this week.** The semi-final and final have no extra time and no shootout (a draw sends the higher seed through). The only match that can reach penalties is the K1 tie. Any playoff mode for Penalty Party belongs to the Gwangju tie, not to Wednesday.

## 2. Method and limits

- Read the hub (`site/src/components/GamesHub.astro`), each game's component, `i18n.ts`, and main loop under `site/src/{balloon,clap,dash,game,h2h,kart,paw,rhythm,takefive,tifo,yut}/`, plus `public/play/` asset sizes and the homepage teaser.
- Not done: hands-on play testing on phones, Lighthouse runs, or a review of per-game traffic. The Vercel connector needs a team-access approval before it can read `andy-hermans-projects`; once granted, page views per `/play/*` path can replace several of the judgments below.
- Effort is estimated in focused working days for one developer with an AI pair, including EN/PT copy. Korean copy adds the transcreation and `ko_lint.py` pass, estimated separately.

## 3. Portfolio-level findings

| # | Finding | Evidence | Consequence | Fix | Effort |
|---|---|---|---|---|---|
| F1 | No Korean game pages | `KOREAN_GAME_PAGES` is an empty set; all `i18n.ts` lack `ko` | Korean visitors bounce to English UI | Localize in order of text size and fit (Section 6) | 0.5 to 1.5 days per game |
| F2 | Nexon titles named in copy | Hub and `balloon/i18n.ts` intro ("classic Korean arcade game"), Kart card | Avoidable IP exposure; frames originals as clones | Describe mechanics, not products | 0.1 day |
| F3 | Homepage teaser is stale | `PlayTeaser.astro` EN/PT still promotes Penalty Party and Dribble Dash, the two oldest games | The homepage advertises the weakest entries | Rotate the teaser to the playoff feature this week | 0.2 day |
| F4 | "New" badge on 5 of 11 games | `isNew: true` on Tifo, Yut, Clap, Take Five, Paw Hunt | A badge on half the grid carries no signal | Keep one badge, on whatever shipped last | 0.1 day |
| F5 | Stale counts in copy | Take Five card says "26 real matches"; `takefive/rewrite.ts` builds a level for every played fixture, which is now the full 34-round season | Undersells the game and looks unmaintained | Derive the count from `rewrite.ts` at build time | 0.2 day |
| F6 | No measurement | Only page views; no custom events | Cannot rank games or test changes | Emit `game_start`, `game_end`, `share` with `{game, locale}` through Vercel Analytics, respecting the existing opt-out | 0.5 day |
| F7 | Share exists in 4 of 11 games | `navigator.share` only in Penalty Party, Take Five, Tifo, Paw Hunt | Most sessions end with no route back to the site | One shared helper producing a score card image plus link | 1 day for the helper, 0.2 day per game |
| F8 | Reduced-motion handling missing in five games | No `prefers-reduced-motion` check in Clap, Seoul Song, Take Five, Tifo, Yut | Accessibility gap, and inconsistency with the rest of the site | Gate camera shake, flashes and wave animations | 0.5 day total |
| F9 | Heavy assets on one game | `public/play/h2h` is 13 MB (players 4.9 MB, stadium 3.0 MB); the two songs are 5.7 MB | Slow first load on mobile data, notably for the Brazilian readership | Verify lazy loading per screen; ship AVIF or smaller WebP for player art | 1 day |
| F10 | Every session is self-contained | No daily seed, streak, or content that changes with the season | No reason to return tomorrow | Addressed by the new daily formats in Section 5 | n/a |
| F11 | Fully static site with a privacy promise | `vercel.json` has no functions; the hub says scores are "never sent to a server" | Crowd features (shared polls, leaderboards) would need a backend and a rewrite of the privacy copy | Prefer designs that work locally and spread through share cards | n/a |

F11 deserves emphasis because it shapes every new idea. A crowd prediction table or leaderboard is the obvious fan-site feature, and it is the wrong one here: it breaks a promise the site makes in three languages, requires a store (Vercel KV or similar), and invites spam on a one-person site. The designs in Section 5 keep the promise.

## 4. Game-by-game audit

Ratings are judgments from the code: **Fit** is relevance to a Seoul E-Land fan blog; **Depth** is how much play the game holds; **Mobile** is how plausibly it works on a phone from the control scheme.

| Game | What it is | Fit | Depth | Mobile | Main weakness | Recommended change | Effort |
|---|---|---|---|---|---|---|---|
| Take Five | One-player five-a-side puzzle: record pass, run and finish as successive takes; 12 levels plus a "Rewrite the Result" level per real 2026 fixture | High | High | Medium (stick plus hold-to-shoot) | Real-fixture mode stops at the league; copy count is stale | Add playoff fixtures to "Rewrite the Result" after each match (needs the matches data owner to add the playoff rows); fix count | 0.5 day after data lands |
| Tifo Master | Design a card stunt for the Mokdong north stand, watch it raise as a wave; 12 "Card Check" puzzles; designs share by link | High | Medium | Medium (pixel editing on a small screen is fiddly) | The best playoff-week hook on the site, and it is buried | Seed a "Wednesday tifo" template and feature it on the hub and in the preview; invite readers to share their link | 0.5 day |
| Clap for Seoul | Microphone rhythm game: clap and shout chants on the beat to push the team forward; tap mode as fallback | High | Medium | Medium (mic permission and room noise vary) | Overlaps Seoul Song Rhythm; no reduced-motion handling | Position it explicitly as the watch-party game for match nights | 0.2 day copy, 0.3 day motion |
| Seoul Song Rhythm | Lane rhythm game on the two club songs, three difficulties | High | Medium | High | Same songs and verb as Clap for Seoul | Merge the two hub cards into one "Chant" entry with two modes; keep both engines | 0.5 day |
| Lenyang's Paw Hunt | Site-wide treasure hunt: 21 riddles that point at real pages, ending in a shareable certificate | High | Medium | High | Finite; EN/PT only; riddles cite the season's frozen forecasts and will age | Add a short "Playoff" chapter of three paws hidden in the semi, final and K1 previews | 0.5 day per chapter |
| Head-to-Head League | Five-a-side action football with the real squad against mascot teams over a 16-match season | High | High | Low to Medium (four action buttons plus movement; 13 MB) | Heaviest load; a full season is a large commitment on a phone | Add a "Playoff" mode: three matches, draw sends the higher seed through, mirroring the real rule; trim assets | 1.5 days mode, 1 day assets |
| Yut Nori FC | Traditional 윷놀이 on a pitch; vs CPU or pass and play | Medium | Medium | High | A Korean game with no Korean interface | First candidate for Korean localization | 0.5 day plus KO pass |
| Mascot Kart | Kart racer, 8 tracks, 2 cups, mascots of the other 16 clubs | Low to Medium | High | Medium | Generic genre; brand reference in copy | Remove the brand reference; no new investment until analytics show demand | 0.1 day |
| Balloon Battle | Grid water-balloon arcade adventure, 18 stages, 6 bosses | Low | High | Medium | Closest to an existing commercial design; copy names it | Rewrite copy; freeze further investment | 0.1 day |
| Dribble Dash | Endless runner past mascot tackles; 18-card album | Medium | Low | High | Shallow loop and no share | Add the shared score card; consider a daily seed | 0.3 day |
| Penalty Party | Shoot as Leoul or save as Lenyang; 12 cards; has share | Medium | Low | High | Oldest and simplest game, yet the homepage promotes it | Hold for a "Gwangju shootout" mode in December, only if the K1 tie happens | 1 day, conditional |

The pattern across the table is that the games built around the club's own material (Take Five, Tifo, Clap, Paw Hunt) score highest on fit, while the genre games (Kart, Balloon Battle, Dribble Dash) carry most of the code and the least club specificity. That argues for no further genre games and for investment in the club-specific ones.

## 5. New game proposals

Each idea was tested against four questions: does it use something only this site has (frozen forecasts, the dossier's data, the real rules); does it work without a server; can it end in a shareable artifact; and does it fit the calendar.

### 5.1 Recommended

**A. Call It (prediction card).** *Ship before Wednesday.*
Before kick-off, the reader predicts the score, the minute of Seoul's first goal (or "no goal"), and one "storyline" pick (for example: Seoul score after half-time; Busan score first; Seoul hold a lead from the 76th minute). Picks lock at 19:00 KST and are stored only in the browser. The site then renders a shareable card ("I called it: Seoul 2-0 Busan, first goal 63'"). After the match, a hand-entered result in a small data file grades every reader's card on their own device: points, a grade, and a comparison with the site's own published forecast ("You beat the model").
- *Why it is strong:* it extends the site's distinctive editorial habit (forecasts are frozen and graded on the Tracker) to readers, it needs no backend, and the share card is the growth mechanism. The storyline picks come straight from the dossier: Seoul scored 42 of 58 goals after half-time and conceded 13 from the 76th minute, so the picks are informed rather than arbitrary.
- *Weaknesses:* no crowd aggregate (by design, see F11); grading depends on someone entering the result promptly; the lock must be enforced on the client, which is trivially defeatable, so the card should say "locked at kick-off on this device" rather than imply verification.
- *Reuse:* the same component serves the final and both K1 legs, with only the fixture and storylines changed.
- *Effort:* 1.5 days EN/PT including the card renderer; 0.5 day KO.

**B. Hold the Draw (game-management mini game).** *Ship before Saturday's final.*
The reader takes over at 60 minutes with Seoul level or a goal up. Each of six short turns (60', 65', ... 85') offers a choice: keep the ball, push for a second, make a substitution from the real bench, or drop deeper. Outcomes are drawn from rates in the dossier (Seoul's late concessions, Busan's or Daegu's late scoring, Daegu's bench goals), so the game teaches the actual tactical question of the week: a draw is enough, so when should Kim Do-gyun stop attacking? Ends with "You took Seoul through" or "Busan won it late, as they did at Mokdong in March" and a share card.
- *Why it is strong:* original, short (two minutes), grounded in the site's research, and it dramatizes the most interesting fact about the bracket rules. It also refreshes per opponent: the Daegu version is genuinely harder, which is the dossier's point in 8.2.
- *Weaknesses:* a card-and-dice game can feel like a spreadsheet; it needs strong presentation (the existing Mokdong stadium art and mascot reactions) to land. The model must be honest: if the rates make one strategy always correct, the game is solved in one play, so the outcome probabilities need a quick tuning pass with the headless pattern other games already use.
- *Effort:* 2.5 to 3 days EN/PT; 0.5 day KO. Not realistic before Wednesday without cutting quality.

**C. Finish It (conversion challenge).**
A focused shooting mode built on the dossier's central finding: Seoul average about eight shots on target a match but score on only 28 percent of them, against a league average of 32. The reader gets eight shots on target from real-looking positions and must "finish better than Seoul". Best implemented as a mode in Take Five or Penalty Party rather than a new game, reusing their shooting engines.
- *Weakness:* it is mechanically close to existing games; its value is the framing. That is acceptable if it is a mode, not acceptable as a standalone twelfth game.
- *Effort:* 1 to 1.5 days as a mode.

**D. Daily Five (stat higher-or-lower).** *Post-playoff, for the off-season.*
Five questions a day from a fixed bank ("Did Seoul score more goals after the 76th minute, or concede more?"), same set for everyone via a date seed, with a streak and a Wordle-style share grid. It is the cheapest retention mechanic available and runs all winter on the dossier and the season files.
- *Weakness:* trivia formats are generic and depend on a large, correct question bank; 60 to 90 questions in three languages is the real cost. Every question must cite a source line in the repo, as Paw Hunt already does, so errors are traceable.
- *Effort:* 1 day engine; 1.5 days for a 60-question bank in EN/PT; 1 day KO.

### 5.2 Considered and rejected

| Idea | Reason for rejecting |
|---|---|
| Crowd prediction poll or public leaderboard | Breaks the "never sent to a server" promise, needs a backend and moderation, and a small site's crowd number would be noise. Call It captures the value without it. |
| Bracket pick'em | Duplicates the existing Playoff Predictor, which already lets readers override results. Better: add a share card to the predictor (0.5 day). |
| Playoff penalty shootout this week | The semi and final cannot go to penalties. A shootout game now would be factually wrong about the competition. Reserve for the Gwangju tie. |
| Fantasy or player-rating league | The season is over and three matches do not support a fantasy format. |
| Another mascot arcade game (platformer, puzzle-bobble, etc.) | The portfolio already holds four genre games with low club specificity. Marginal value is the lowest of any option. |
| AI chat with Leoul | Novel but off-brand for an analytical blog, needs an API key and spend, and an LLM speaking for a club mascot is a reputational risk if it says something wrong about real players. |

## 6. Korean localization plan

Korean game pages need three things beyond strings: `/ko/play/<slug>` routes, `KOREAN_GAME_PAGES` entries in the hub, and `localizedRoutes.ts` updates so hreflang and language buttons point at real pages. Order by fit and string volume (lines in `i18n.ts`):

1. Call It (new, built trilingual from day one)
2. Yut Nori FC (297 lines; the game is Korean in origin)
3. Clap for Seoul (296 lines; chants are already Korean)
4. Seoul Song Rhythm (232 lines)
5. Lenyang's Paw Hunt (86 lines, but the riddles are wordplay and need transcreation, not translation)
6. Take Five, Tifo Master, Head-to-Head (550, data-embedded, and 372 lines; larger)
7. Kart, Balloon Battle, Dribble Dash, Penalty Party only if analytics justify them

Each pass should run `scripts/ko_lint.py` with the glossary on the extracted strings and follow `prompts/korean_style.txt` (해라체 for descriptive copy; UI labels can stay in the short imperative used on the existing Korean hub).

## 7. Prioritized schedule

Kick-off on Wednesday is 19:00 KST, which is 02:00 PT on Wednesday. "Before Wednesday" therefore means merged and deployed by Tuesday evening PT, ideally Monday PT so Korean readers see it during their Tuesday.

| Priority | Item | Effort | Target |
|---|---|---|---|
| P0 | Hub cleanup: remove Nexon references (F2), one "New" badge (F4), fix counts (F5), rotate homepage teaser to the playoff feature (F3) | 0.5 day | Monday 30 Nov PT |
| P0 | **Call It** for Seoul v Busan, EN/PT/KO, linked from the semi-final preview and the hub | 2 days | Tuesday 1 Dec PT |
| P0 | Tifo "Wednesday template" and Clap for Seoul framed as the watch-party game, on the hub's top row | 0.5 day | Tuesday 1 Dec PT |
| P1 | Analytics events (F6) | 0.5 day | Tuesday if time allows, else Thursday |
| P1 | Call It re-skinned for the final; grade the semi cards | 0.3 day | Thursday 3 Dec |
| P1 | **Hold the Draw** with the final opponent's rates | 3 days | Friday 4 Dec PT |
| P1 | Take Five "Rewrite the Result" for the semi (after the matches data includes it) | 0.5 day | Thursday 3 Dec |
| P2 | Korean localization of Yut Nori and Clap for Seoul | 1.5 to 2 days | Week of 7 Dec |
| P2 | Penalty Party "Gwangju shootout" and Call It for both K1 legs, only if Seoul lose the final | 1.5 days | Before 9 Dec |
| P2 | Shared score-card helper across games (F7), reduced motion (F8) | 2 days | December |
| P3 | Daily Five; Finish It mode; Head-to-Head Playoff mode and asset trim; merge the two rhythm cards | 6 to 8 days | Off-season, guided by analytics |

The plan deliberately spends the pre-Wednesday window on one new, small, shareable thing and on surfacing what already exists. Building Hold the Draw or a large new game before Wednesday would either miss the date or ship undertested, and the cost of a broken game on the most-watched day of the season is higher than the cost of shipping it for Saturday.

## 8. Open questions for Andy

1. Is the "never sent to a server" promise fixed policy? If a crowd number is ever wanted, that decision should be made deliberately, not by accretion.
2. Should Call It compare readers with the site's frozen forecast (recommended, it reinforces the Tracker) or stand alone?
3. Which session owns adding playoff rows to `site/src/data/matches.ts`? Take Five's playoff levels depend on it, and the predictor thread currently owns that data.
