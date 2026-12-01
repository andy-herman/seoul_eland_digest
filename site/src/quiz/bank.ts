// E-Land Quiz Night: 100% fact-grounded bilingual question bank built from real 2026 season fixtures,
// 2026 squad roster, K League 2 rival mascots, and verified Seoul E-Land FC club lore.

import { fixtures } from "../data/matches";
import { OPPONENT_SLUGS, OPPONENTS, SQUAD, rng, seedFromString, type OpponentSlug, type SquadPlayer } from "../h2h/data";
import { cardFor } from "../h2h/ratings";

export type QuizLocale = "en" | "pt";
export type QuizCategory = "season" | "squad" | "rivals" | "club";

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  prompt: Record<QuizLocale, string>;
  choices: Record<QuizLocale, [string, string, string, string]>;
  answerIndex: 0 | 1 | 2 | 3;
  hint: Record<QuizLocale, string>;
  fact: Record<QuizLocale, string>;
  /** Optional relative asset under /play/ to display on the question card. */
  image?: string;
  /** If true, image starts darkened as a silhouette until the player answers. */
  silhouette?: boolean;
}

function deterministicShuffle<T>(arr: readonly T[], key: string): T[] {
  const out = [...arr];
  const r = rng(seedFromString(key));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildChoiceSet(
  correctEn: string,
  correctPt: string,
  distractors: { en: string; pt: string }[],
  seedKey: string,
): { choices: Record<QuizLocale, [string, string, string, string]>; answerIndex: 0 | 1 | 2 | 3 } {
  const uniq: { en: string; pt: string; ok: boolean }[] = [{ en: correctEn, pt: correctPt, ok: true }];
  const seenEn = new Set([correctEn]);
  for (const d of distractors) {
    if (!seenEn.has(d.en) && uniq.length < 4) {
      seenEn.add(d.en);
      uniq.push({ ...d, ok: false });
    }
  }
  const mixed = deterministicShuffle(uniq, seedKey);
  const idx = mixed.findIndex((x) => x.ok) as 0 | 1 | 2 | 3;
  return {
    choices: {
      en: [mixed[0].en, mixed[1].en, mixed[2].en, mixed[3].en],
      pt: [mixed[0].pt, mixed[1].pt, mixed[2].pt, mixed[3].pt],
    },
    answerIndex: idx,
  };
}

function buildSeasonQuestions(): QuizQuestion[] {
  const qs: QuizQuestion[] = [];
  const played = fixtures.filter((f) => typeof f.homeScore === "number" && typeof f.awayScore === "number");

  // Highlight memorable 2026 matches with unmistakable scores/storylines
  const signatureRounds = [1, 2, 5, 6, 13, 14, 16, 19, 20, 22, 27, 28, 29, 32, 34];
  const scorePool = ["1-0", "2-0", "2-1", "3-0", "3-1", "3-2", "4-3", "6-2", "0-0", "1-1", "1-2", "2-3"];

  for (const rNum of signatureRounds) {
    const m = played.find((f) => f.round === rNum);
    if (!m) continue;
    const seoulGoals = m.venue === "home" ? m.homeScore! : m.awayScore!;
    const oppGoals = m.venue === "home" ? m.awayScore! : m.homeScore!;
    const scoreStr = `${seoulGoals}-${oppGoals}`;
    const outcomeEn = seoulGoals > oppGoals ? "win" : seoulGoals < oppGoals ? "loss" : "draw";
    const outcomePt = seoulGoals > oppGoals ? "vitória" : seoulGoals < oppGoals ? "derrota" : "empate";
    const locEn = m.venue === "home" ? "at Mokdong Stadium" : `away at ${m.stadium}`;
    const locPt = m.venue === "home" ? "no Estádio de Mokdong" : `fora, no ${m.stadium}`;

    const wrongScores = deterministicShuffle(
      scorePool.filter((s) => s !== scoreStr),
      `score-r${rNum}`,
    )
      .slice(0, 3)
      .map((s) => ({ en: s, pt: s }));

    const built = buildChoiceSet(scoreStr, scoreStr, wrongScores, `q-season-score-${rNum}`);
    qs.push({
      id: `season-score-r${rNum}`,
      category: "season",
      prompt: {
        en: `In 2026 Round ${rNum}, what was the score (Seoul E-Land first) against ${m.opponent} ${locEn}?`,
        pt: `Na Rodada ${rNum} de 2026, qual foi o placar (Seoul E-Land primeiro) contra ${m.opponent} ${locPt}?`,
      },
      ...built,
      hint: {
        en: `It ended as a Seoul E-Land ${outcomeEn} on ${m.date} with ${seoulGoals + oppGoals} total goals.`,
        pt: `Terminou em ${outcomePt} do Seoul E-Land em ${m.date}, com ${seoulGoals + oppGoals} gols no total.`,
      },
      fact: {
        en: `Round ${rNum} (${m.date}) at ${m.stadium} finished ${m.result} against ${m.opponent}.`,
        pt: `A Rodada ${rNum} (${m.date}) em ${m.stadium} terminou ${m.result} diante do ${m.opponent}.`,
      },
      image: "leoul-kick.webp",
    });
  }

  // Stadium questions from away fixtures
  const awayMatches = played.filter((f) => f.venue === "away");
  const allStadiums = [...new Set(awayMatches.map((f) => f.stadium))];
  const stadiumPicks = [1, 5, 11, 14, 20, 24, 28, 34];
  for (const rNum of stadiumPicks) {
    const m = awayMatches.find((f) => f.round === rNum);
    if (!m) continue;
    const wrong = deterministicShuffle(
      allStadiums.filter((st) => st !== m.stadium),
      `stad-r${rNum}`,
    )
      .slice(0, 3)
      .map((st) => ({ en: st, pt: st }));
    const built = buildChoiceSet(m.stadium, m.stadium, wrong, `q-stadium-${rNum}`);
    qs.push({
      id: `season-stadium-r${rNum}`,
      category: "season",
      prompt: {
        en: `Which away stadium hosted Seoul E-Land's 2026 trip to face ${m.opponent} in Round ${rNum}?`,
        pt: `Qual estádio recebeu a visita do Seoul E-Land contra ${m.opponent} na Rodada ${rNum} de 2026?`,
      },
      ...built,
      hint: {
        en: `The match took place on ${m.date} and finished ${m.result}.`,
        pt: `O jogo aconteceu em ${m.date} e terminou ${m.result}.`,
      },
      fact: {
        en: `Seoul E-Land visited ${m.stadium} on ${m.date} and recorded ${m.result}.`,
        pt: `O Seoul E-Land visitou o ${m.stadium} em ${m.date} e saiu com ${m.result}.`,
      },
    });
  }

  // Aggregate 2026 regular-season milestone questions (computed directly from fixtures)
  const wins = played.filter((f) => f.result.startsWith("W")).length;
  const draws = played.filter((f) => f.result.startsWith("D")).length;
  const losses = played.filter((f) => f.result.startsWith("L")).length;
  const goalsFor = played.reduce((acc, f) => acc + (f.venue === "home" ? f.homeScore! : f.awayScore!), 0);
  const biggestWin = [...played].sort(
    (a, b) =>
      (b.venue === "home" ? b.homeScore! - b.awayScore! : b.awayScore! - b.homeScore!) -
      (a.venue === "home" ? a.homeScore! - a.awayScore! : a.awayScore! - a.homeScore!),
  )[0];

  qs.push({
    id: "season-total-wins",
    category: "season",
    prompt: {
      en: "How many regular-season wins did Seoul E-Land record across their 32 matches in 2026 K League 2?",
      pt: "Quantas vitórias o Seoul E-Land conquistou nos 32 jogos da temporada regular da K League 2 de 2026?",
    },
    ...buildChoiceSet(
      `${wins} wins`,
      `${wins} vitórias`,
      [
        { en: `${wins - 3} wins`, pt: `${wins - 3} vitórias` },
        { en: `${wins + 3} wins`, pt: `${wins + 3} vitórias` },
        { en: `${wins - 5} wins`, pt: `${wins - 5} vitórias` },
      ],
      "season-total-wins",
    ),
    hint: {
      en: `Seoul E-Land finished with ${draws} draws and ${losses} losses in 32 league matches.`,
      pt: `O Seoul E-Land fechou com ${draws} empates e ${losses} derrotas em 32 jogos de liga.`,
    },
    fact: {
      en: `Seoul E-Land posted a ${wins}W-${draws}D-${losses}L record across the 2026 K League 2 regular season, scoring ${goalsFor} goals.`,
      pt: `O Seoul E-Land somou ${wins}V-${draws}E-${losses}D na temporada regular de 2026 da K League 2, marcando ${goalsFor} gols.`,
    },
    image: "trophy.webp",
  });

  qs.push({
    id: "season-biggest-win",
    category: "season",
    prompt: {
      en: "Which club was on the receiving end of Seoul E-Land's biggest win of the 2026 regular season (6-2)?",
      pt: "Qual clube sofreu a maior goleada do Seoul E-Land na temporada regular de 2026 (6-2)?",
    },
    ...buildChoiceSet(
      biggestWin.opponent,
      biggestWin.opponent,
      [
        { en: "Ansan Greeners", pt: "Ansan Greeners" },
        { en: "Cheonan", pt: "Cheonan" },
        { en: "Paju Frontier", pt: "Paju Frontier" },
      ],
      "season-biggest-win",
    ),
    hint: {
      en: `It happened at Mokdong Stadium in Round ${biggestWin.round} (${biggestWin.date}).`,
      pt: `Aconteceu no Estádio de Mokdong na Rodada ${biggestWin.round} (${biggestWin.date}).`,
    },
    fact: {
      en: `Seoul E-Land put six past ${biggestWin.opponent} in Round ${biggestWin.round} at Mokdong Stadium (${biggestWin.result}).`,
      pt: `O Seoul E-Land fez seis gols sobre o ${biggestWin.opponent} na Rodada ${biggestWin.round} em Mokdong (${biggestWin.result}).`,
    },
    image: "leoul-celebrate.webp",
  });

  qs.push({
    id: "season-bye-rounds",
    category: "season",
    prompt: {
      en: "With 17 teams in 2026 K League 2, which two rounds were Seoul E-Land's bye weeks?",
      pt: "Com 17 clubes na K League 2 de 2026, em quais duas rodadas o Seoul E-Land folgou?",
    },
    ...buildChoiceSet(
      "Rounds 17 and 30",
      "Rodadas 17 e 30",
      [
        { en: "Rounds 10 and 25", pt: "Rodadas 10 e 25" },
        { en: "Rounds 15 and 33", pt: "Rodadas 15 e 33" },
        { en: "Rounds 8 and 24", pt: "Rodadas 8 e 24" },
      ],
      "season-bye-rounds",
    ),
    hint: {
      en: "The first bye closed Round Robin 1, and the second came right after the 6-2 win over Gimhae.",
      pt: "A primeira folga fechou o 1º turno e a segunda veio logo após o 6-2 sobre o Gimhae.",
    },
    fact: {
      en: "Because 17 clubs competed in 2026 K League 2, Seoul E-Land sat out Rounds 17 and 30 across the 34-round calendar.",
      pt: "Como 17 clubes disputaram a K League 2 de 2026, o Seoul E-Land folgou nas Rodadas 17 e 30 do calendário de 34 rodadas.",
    },
  });

  qs.push({
    id: "season-finale-opponent",
    category: "season",
    prompt: {
      en: "Who did Seoul E-Land beat 2-0 away on the final day of the 2026 regular season (Round 34)?",
      pt: "Quem o Seoul E-Land venceu por 2-0 fora de casa na última rodada da fase regular de 2026 (Rodada 34)?",
    },
    ...buildChoiceSet(
      "Gyeongnam",
      "Gyeongnam",
      [
        { en: "Busan IPark", pt: "Busan IPark" },
        { en: "Jeonnam Dragons", pt: "Jeonnam Dragons" },
        { en: "Seongnam FC", pt: "Seongnam FC" },
      ],
      "season-finale-opponent",
    ),
    hint: {
      en: "The match was played on November 29, 2026 at Changwon Football Center.",
      pt: "A partida foi em 29 de novembro de 2026, no Changwon Football Center.",
    },
    fact: {
      en: "Seoul E-Land closed the regular season with a clinical 2-0 away win at Changwon Football Center against Gyeongnam.",
      pt: "O Seoul E-Land fechou a fase regular com uma vitória firme por 2-0 fora de casa sobre o Gyeongnam, em Changwon.",
    },
  });

  return qs;
}

function buildSquadQuestions(): QuizQuestion[] {
  const qs: QuizQuestion[] = [];
  // Featured regulars (highest appearances & OVR)
  const stars = [...SQUAD]
    .sort((a, b) => b.apps - a.apps || cardFor(b.num).ovr - cardFor(a.num).ovr)
    .slice(0, 16);

  const posNamesEn: Record<SquadPlayer["pos"], string> = {
    GK: "Goalkeeper",
    DF: "Defender",
    MF: "Midfielder",
    AM: "Attacking Midfielder",
    FW: "Forward",
  };
  const posNamesPt: Record<SquadPlayer["pos"], string> = {
    GK: "Goleiro",
    DF: "Defensor",
    MF: "Meio-campista",
    AM: "Meia-atacante",
    FW: "Atacante",
  };

  // 1. Visual silhouette "Who's That Player?" questions (10 iconic players)
  for (const p of stars.slice(0, 10)) {
    const others = deterministicShuffle(
      stars.filter((o) => o.num !== p.num),
      `sil-${p.num}`,
    )
      .slice(0, 3)
      .map((o) => ({ en: `${o.en} (#${o.num})`, pt: `${o.en} (#${o.num})` }));
    const built = buildChoiceSet(`${p.en} (#${p.num})`, `${p.en} (#${p.num})`, others, `q-sil-${p.num}`);
    qs.push({
      id: `squad-silhouette-${p.num}`,
      category: "squad",
      prompt: {
        en: "Who's that Seoul E-Land player in the 2026 sticker silhouette?",
        pt: "Quem é este jogador do Seoul E-Land na silhueta da figurinha 2026?",
      },
      ...built,
      hint: {
        en: `Plays as a ${posNamesEn[p.pos]} (${cardFor(p.num).pos}) from ${p.nationality}, Korean name ${p.ko}.`,
        pt: `Atua como ${posNamesPt[p.pos]} (${cardFor(p.num).pos}), naturalidade ${p.nationality}, nome em coreano ${p.ko}.`,
      },
      fact: {
        en: `${p.en} (${p.ko}) wears shirt #${p.num} for Seoul E-Land (${cardFor(p.num).pos}, ${p.height} cm).`,
        pt: `${p.en} (${p.ko}) veste a camisa #${p.num} do Seoul E-Land (${cardFor(p.num).pos}, ${p.height} cm).`,
      },
      image: `h2h/stickers/${p.num}-home.webp`,
      silhouette: true,
    });
  }

  // 2. Shirt number questions (12 key squad players)
  const usedNums = SQUAD.map((p) => p.num);
  for (const p of stars.slice(0, 12)) {
    const wrongNums = deterministicShuffle(
      usedNums.filter((n) => n !== p.num),
      `num-${p.num}`,
    )
      .slice(0, 3)
      .map((n) => ({ en: `#${n}`, pt: `#${n}` }));
    const built = buildChoiceSet(`#${p.num}`, `#${p.num}`, wrongNums, `q-num-${p.num}`);
    qs.push({
      id: `squad-number-${p.num}`,
      category: "squad",
      prompt: {
        en: `What shirt number does ${p.en} (${p.ko}) wear in Seoul E-Land's 2026 squad?`,
        pt: `Qual número de camisa ${p.en} (${p.ko}) veste no elenco 2026 do Seoul E-Land?`,
      },
      ...built,
      hint: {
        en: `${p.en} lines up at ${cardFor(p.num).pos} and is ${p.height} cm tall.`,
        pt: `${p.en} atua como ${cardFor(p.num).pos} e tem ${p.height} cm de altura.`,
      },
      fact: {
        en: `${p.en} wears #${p.num} for Seoul E-Land FC in the 2026 K League 2 season.`,
        pt: `${p.en} veste a camisa #${p.num} pelo Seoul E-Land FC na temporada 2026 da K League 2.`,
      },
      image: `h2h/heads/${p.num}.webp`,
    });
  }

  // 3. Foreign stars & nationality questions
  const foreign = SQUAD.filter((p) => p.nationality !== "South Korea");
  const natPool: Record<string, string> = {
    Brazil: "Brasil",
    Spain: "Espanha",
    Australia: "Austrália",
    Japan: "Japão",
    Colombia: "Colômbia",
    Portugal: "Portugal",
    Argentina: "Argentina",
  };
  for (const p of foreign) {
    const ptNat = natPool[p.nationality] ?? p.nationality;
    const wrongNats = deterministicShuffle(
      Object.entries(natPool).filter(([en]) => en !== p.nationality),
      `nat-${p.num}`,
    )
      .slice(0, 3)
      .map(([en, pt]) => ({ en, pt }));
    const built = buildChoiceSet(p.nationality, ptNat, wrongNats, `q-nat-${p.num}`);
    qs.push({
      id: `squad-nat-${p.num}`,
      category: "squad",
      prompt: {
        en: `Which country does Seoul E-Land #${p.num} ${p.en} represent?`,
        pt: `Qual é a nacionalidade do camisa #${p.num} ${p.en}, do Seoul E-Land?`,
      },
      ...built,
      hint: {
        en: `${p.en} plays as ${cardFor(p.num).pos} and wears #${p.num}.`,
        pt: `${p.en} joga como ${cardFor(p.num).pos} e usa a #${p.num}.`,
      },
      fact: {
        en: `${p.en} (#${p.num}) hails from ${p.nationality} and brings international experience to Mokdong.`,
        pt: `${p.en} (#${p.num}) é da ${ptNat} e traz experiência internacional ao elenco em Mokdong.`,
      },
      image: `h2h/stickers/${p.num}-home.webp`,
    });
  }

  // 4. Korean name match questions
  for (const p of stars.slice(0, 8)) {
    const wrong = deterministicShuffle(
      stars.filter((o) => o.num !== p.num),
      `ko-${p.num}`,
    )
      .slice(0, 3)
      .map((o) => ({ en: o.en, pt: o.en }));
    const built = buildChoiceSet(p.en, p.en, wrong, `q-ko-${p.num}`);
    qs.push({
      id: `squad-korean-${p.num}`,
      category: "squad",
      prompt: {
        en: `Which Seoul E-Land player's name is written "${p.ko}" in Hangul?`,
        pt: `Qual jogador do Seoul E-Land tem o nome escrito "${p.ko}" em hangul?`,
      },
      ...built,
      hint: {
        en: `Wears squad number #${p.num} (${cardFor(p.num).pos}).`,
        pt: `Veste a camisa #${p.num} (${cardFor(p.num).pos}).`,
      },
      fact: {
        en: `${p.ko} is ${p.en} (#${p.num}), ${posNamesEn[p.pos]} for Seoul E-Land FC.`,
        pt: `${p.ko} é ${p.en} (#${p.num}), ${posNamesPt[p.pos]} do Seoul E-Land FC.`,
      },
    });
  }

  return qs;
}

function buildRivalQuestions(): QuizQuestion[] {
  const qs: QuizQuestion[] = [];

  // 1. Visual mascot-to-club portrait rounds for all 16 rivals
  for (const slug of OPPONENT_SLUGS) {
    const opp = OPPONENTS[slug];
    const wrongClubs = deterministicShuffle(
      OPPONENT_SLUGS.filter((s) => s !== slug),
      `mascot-club-${slug}`,
    )
      .slice(0, 3)
      .map((s) => ({ en: OPPONENTS[s].club, pt: OPPONENTS[s].club }));
    const built = buildChoiceSet(opp.club, opp.club, wrongClubs, `q-mclub-${slug}`);
    qs.push({
      id: `rival-portrait-${slug}`,
      category: "rivals",
      prompt: {
        en: `Which 2026 K League 2 club does this mascot (${opp.name} / ${opp.korean}) represent?`,
        pt: `Qual clube da K League 2 de 2026 este mascote (${opp.name} / ${opp.korean}) representa?`,
      },
      ...built,
      hint: {
        en: `${opp.name} is a ${opp.kind.en.toLowerCase()}.`,
        pt: `${opp.name} é um(a) ${opp.kind.pt.toLowerCase()}.`,
      },
      fact: {
        en: `${opp.name} (${opp.korean}) is the mascot of ${opp.club}. ${opp.fact.en}`,
        pt: `${opp.name} (${opp.korean}) é o mascote do ${opp.club}. ${opp.fact.pt}`,
      },
      image: `h2h/mascot-heads/${slug}.webp`,
    });
  }

  // 2. Mascot species/lore riddles
  const loreSlugs: OpponentSlug[] = [
    "daegu-fc",
    "busan-ipark",
    "jeonnam-dragons",
    "hwaseong-fc",
    "suwon-samsung-bluewings",
    "gimhae-fc",
    "cheonan-city",
    "seongnam-fc",
    "chungbuk-cheongju",
    "paju-frontier",
    "chungnam-asan",
    "gimpo-fc",
  ];
  for (const slug of loreSlugs) {
    const opp = OPPONENTS[slug];
    const wrongNames = deterministicShuffle(
      OPPONENT_SLUGS.filter((s) => s !== slug),
      `mascot-name-${slug}`,
    )
      .slice(0, 3)
      .map((s) => ({ en: `${OPPONENTS[s].name} (${OPPONENTS[s].club})`, pt: `${OPPONENTS[s].name} (${OPPONENTS[s].club})` }));
    const correctLabel = `${opp.name} (${opp.club})`;
    const built = buildChoiceSet(correctLabel, correctLabel, wrongNames, `q-mname-${slug}`);
    qs.push({
      id: `rival-lore-${slug}`,
      category: "rivals",
      prompt: {
        en: `Which K League 2 mascot is known as a "${opp.kind.en}"?`,
        pt: `Qual mascote da K League 2 é descrito como "${opp.kind.pt}"?`,
      },
      ...built,
      hint: {
        en: `Their Korean name is ${opp.korean} and they cheer for ${opp.club}.`,
        pt: `O nome em coreano é ${opp.korean} e torce para o ${opp.club}.`,
      },
      fact: {
        en: opp.fact.en,
        pt: opp.fact.pt,
      },
      image: `h2h/mascot-heads/${slug}.webp`,
      silhouette: true,
    });
  }

  return qs;
}

function buildClubLoreQuestions(): QuizQuestion[] {
  const curated: Omit<QuizQuestion, "category">[] = [
    {
      id: "club-stadium",
      prompt: {
        en: "What is the name of Seoul E-Land FC's home stadium in western Seoul?",
        pt: "Qual é o nome do estádio onde o Seoul E-Land FC manda seus jogos em Seul?",
      },
      choices: {
        en: ["Mokdong Stadium", "Seoul World Cup Stadium", "Jamsil Baseball Stadium", "Tancheon Stadium"],
        pt: ["Estádio de Mokdong", "Estádio da Copa de Seul", "Estádio de Beisebol de Jamsil", "Estádio de Tancheon"],
      },
      answerIndex: 0,
      hint: {
        en: "Located in Yangcheon District, it is affectionately called 'Leoul Park' on matchdays.",
        pt: "Fica no distrito de Yangcheon e é apelidado de 'Leoul Park' nos dias de jogo.",
      },
      fact: {
        en: "Seoul E-Land FC plays home matches at Mokdong Stadium in Yangcheon-gu, Seoul (nicknamed Leoul Park).",
        pt: "O Seoul E-Land FC manda seus jogos no Estádio de Mokdong, em Yangcheon-gu, Seul (apelidado de Leoul Park).",
      },
      image: "leoul-wave.webp",
    },
    {
      id: "club-mascots",
      prompt: {
        en: "What are the names of Seoul E-Land FC's two beloved club mascots?",
        pt: "Quais são os nomes dos dois mascotes oficiais do Seoul E-Land FC?",
      },
      choices: {
        en: ["Leoul and Lenyang", "Aguileon and Rika", "Ddokdi and Hera", "Ronny and Danny"],
        pt: ["Leoul e Lenyang", "Aguileon e Rika", "Ddokdi e Hera", "Ronny e Danny"],
      },
      answerIndex: 0,
      hint: {
        en: "One is a leopard with a crown, and the other is a kitten whose paw prints are hidden around this site.",
        pt: "Um é um leopardo de coroa e o outro é um gatinho cujas patinhas se escondem pelo site.",
      },
      fact: {
        en: "Leoul (레울) and Lenyang (레냥) lead the Mokdong north stand and star across the Seoul E-Land Digest games.",
        pt: "Leoul (레울) e Lenyang (레냥) comandam a arquibancada norte de Mokdong e estrelam os jogos do Seoul E-Land Digest.",
      },
      image: "lenyang-ready.webp",
    },
    {
      id: "club-founded",
      prompt: {
        en: "In what year was Seoul E-Land FC founded?",
        pt: "Em que ano o Seoul E-Land FC foi fundado?",
      },
      choices: {
        en: ["2014", "2008", "2018", "2011"],
        pt: ["2014", "2008", "2018", "2011"],
      },
      answerIndex: 0,
      hint: {
        en: "They entered K League Challenge (now K League 2) for their debut season in 2015.",
        pt: "O clube estreou na K League Challenge (atual K League 2) na temporada seguinte, em 2015.",
      },
      fact: {
        en: "Seoul E-Land FC was founded in April 2014 and began competing in K League 2 in 2015.",
        pt: "O Seoul E-Land FC foi fundado em abril de 2014 e passou a disputar a K League 2 em 2015.",
      },
    },
    {
      id: "club-manager-2026",
      prompt: {
        en: "Who serves as Seoul E-Land FC's head coach in the 2026 season?",
        pt: "Quem é o técnico do Seoul E-Land FC na temporada 2026?",
      },
      choices: {
        en: ["Kim Do-gyun", "Park Chung-kyun", "Chung Jung-yong", "Kim Hak-bum"],
        pt: ["Kim Do-gyun", "Park Chung-kyun", "Chung Jung-yong", "Kim Hak-bum"],
      },
      answerIndex: 0,
      hint: {
        en: "He previously guided Suwon FC to promotion and K League 1 football.",
        pt: "Antes de chegar ao clube, ele conduziu o Suwon FC ao acesso e à K League 1.",
      },
      fact: {
        en: "Head coach Kim Do-gyun leads Seoul E-Land FC's attacking 2026 promotion push.",
        pt: "O técnico Kim Do-gyun comanda o projeto ofensivo do Seoul E-Land FC na busca pelo acesso em 2026.",
      },
    },
    {
      id: "club-song-2024",
      prompt: {
        en: "What does the title of Seoul E-Land's 2024 club anthem '서울의 노래' translate to in English?",
        pt: "O que significa o título do hino de 2024 do Seoul E-Land, '서울의 노래'?",
      },
      choices: {
        en: ["Song of Seoul", "Pride of Mokdong", "Leopard's Roar", "March to Victory"],
        pt: ["Canção de Seoul", "Orgulho de Mokdong", "Rugido do Leopardo", "Marcha da Vitória"],
      },
      answerIndex: 0,
      hint: {
        en: "서울 means Seoul and 노래 means song.",
        pt: "서울 significa Seul e 노래 significa canção.",
      },
      fact: {
        en: "서울의 노래 (Song of Seoul, 2024 ver) and 사랑하는 나의 서울 이랜드 (2022 ver) form the official club soundtrack across this site's games.",
        pt: "서울의 노래 (Canção de Seoul, versão 2024) e 사랑하는 나의 서울 이랜드 (versão 2022) formam a trilha oficial dos jogos do site.",
      },
      image: "leoul-celebrate.webp",
    },
    {
      id: "club-colors",
      prompt: {
        en: "What are Seoul E-Land FC's signature primary club colors?",
        pt: "Quais são as cores principais tradicionais do Seoul E-Land FC?",
      },
      choices: {
        en: ["Navy blue and gold", "Crimson red and black", "Forest green and white", "Sky blue and silver"],
        pt: ["Azul-marinho e dourado", "Vermelho e preto", "Verde-floresta e branco", "Azul-celeste e prata"],
      },
      answerIndex: 0,
      hint: {
        en: "Look at the jersey Leoul wears and the exact palette of this website!",
        pt: "Repare na camisa que o Leoul veste e nas cores deste site!",
      },
      fact: {
        en: "Deep navy (#0B1752) paired with leopard gold (#B38259) defines Seoul E-Land FC's kits and identity.",
        pt: "O azul-marinho profundo (#0B1752) combinado ao dourado (#B38259) define a identidade visual do Seoul E-Land FC.",
      },
    },
    {
      id: "club-euller-nickname",
      prompt: {
        en: "Which foot makes Seoul E-Land #7 Euller famous across K League 2 dead-ball situations?",
        pt: "Qual pé tornou o camisa #7 Euller famoso nas bolas paradas da K League 2?",
      },
      choices: {
        en: ["His left foot", "His right foot", "Headers only", "Throw-ins"],
        pt: ["O pé esquerdo (canhota)", "O pé direito", "Apenas cabeceios", "Cobranças de lateral"],
      },
      answerIndex: 0,
      hint: {
        en: "One of the club guides on this site is titled 'Euller: The ___ Foot of Mokdong'.",
        pt: "Um dos guias do clube neste site chama o Euller de 'O Pé ___ de Mokdong'.",
      },
      fact: {
        en: "Euller's left-footed free kicks, corners and curlers earned him the nickname 'The Left Foot of Mokdong'.",
        pt: "As faltas, escanteios e chutes colocados de canhota renderam ao Euller o apelido de 'A Canhota de Mokdong'.",
      },
      image: "h2h/stickers/7-home.webp",
    },
    {
      id: "club-k2-size-2026",
      prompt: {
        en: "How many clubs competed in the 2026 K League 2 season?",
        pt: "Quantos clubes disputaram a temporada 2026 da K League 2?",
      },
      choices: {
        en: ["17 clubs", "13 clubs", "14 clubs", "20 clubs"],
        pt: ["17 clubes", "13 clubes", "14 clubes", "20 clubes"],
      },
      answerIndex: 0,
      hint: {
        en: "Seoul E-Land plus the 16 rival mascots you face in Dribble Dash, Leoul Racing and K League Clash!",
        pt: "O Seoul E-Land mais os 16 mascotes rivais que você enfrenta nos jogos do site!",
      },
      fact: {
        en: "With expansion additions including Yongin FC, Gimhae FC 2008 and Paju Frontier FC, 2026 K League 2 featured 17 clubs.",
        pt: "Com a chegada de clubes como Yongin FC, Gimhae FC 2008 e Paju Frontier FC, a K League 2 de 2026 contou com 17 clubes.",
      },
    },
    {
      id: "club-chant-clap",
      prompt: {
        en: "In the classic Mokdong supporters' chant, what Korean city name do fans shout after clapping 짝짝 짝짝짝?",
        pt: "No grito clássico da arquibancada de Mokdong, qual nome os torcedores gritam após as palmas 짝짝 짝짝짝?",
      },
      choices: {
        en: ["서울! (Seoul!)", "부산! (Busan!)", "수원! (Suwon!)", "대구! (Daegu!)"],
        pt: ["서울! (Seoul!)", "부산! (Busan!)", "수원! (Suwon!)", "대구! (Daegu!)"],
      },
      answerIndex: 0,
      hint: {
        en: "It's literally the title of the microphone game 'Clap for ___' on this site!",
        pt: "Está no próprio nome do jogo de microfone 'Clap for ___' aqui no site!",
      },
      fact: {
        en: "Clapping 짝짝 짝짝짝 followed by a booming '서울!' (Seoul!) echoes across the Mokdong north stand every matchday.",
        pt: "Bater 짝짝 짝짝짝 seguido de um forte '서울!' (Seoul!) ecoa pela arquibancada norte de Mokdong em todo jogo.",
      },
      image: "leoul-ready.webp",
    },
    {
      id: "club-animal-crest",
      prompt: {
        en: "Which wild cat family member sits at the heart of Seoul E-Land FC's crest and identity?",
        pt: "Qual felino está no coração do escudo e da identidade do Seoul E-Land FC?",
      },
      choices: {
        en: ["Leopard", "Lion", "Tiger", "Lynx"],
        pt: ["Leopardo", "Leão", "Tigre", "Lince"],
      },
      answerIndex: 0,
      hint: {
        en: "Look closely at the spots on Leoul's head and the club's nickname!",
        pt: "Repare nas pintas do Leoul e no apelido do clube!",
      },
      fact: {
        en: "Seoul E-Land FC is famously symbolized by the leopard, represented by club mascot Leoul (레울).",
        pt: "O Seoul E-Land FC tem o leopardo como símbolo, representado pelo mascote Leoul (레울).",
      },
      image: "leoul-wave.webp",
    },
    {
      id: "club-yut-nori",
      prompt: {
        en: "In traditional Korean Yut Nori (featured in Yut Nori FC), what is the throw that moves 5 spaces and grants an extra throw?",
        pt: "No tradicional jogo coreano Yut Nori (presente no Yut Nori FC), qual jogada avança 5 casas e dá outra jogada?",
      },
      choices: {
        en: ["Mo (모)", "Do (도)", "Gae (개)", "Geol (걸)"],
        pt: ["Mo (모)", "Do (도)", "Gae (개)", "Geol (걸)"],
      },
      answerIndex: 0,
      hint: {
        en: "Do = 1, Gae = 2, Geol = 3, Yut = 4, and all four sticks landing round-side up is ___!",
        pt: "Do = 1, Gae = 2, Geol = 3, Yut = 4, e os quatro bastões virados para baixo dão ___!",
      },
      fact: {
        en: "Mo (모, horse) lands all four yut sticks curved-side up, moving 5 spaces and earning a bonus throw.",
        pt: "Mo (모, cavalo) acontece quando os quatro bastões caem com o lado curvo para cima, valendo 5 casas e jogada extra.",
      },
    },
    {
      id: "club-song-2022",
      prompt: {
        en: "What does Seoul E-Land's 2022 supporter anthem '사랑하는 나의 서울 이랜드' mean?",
        pt: "O que significa o hino de 2022 '사랑하는 나의 서울 이랜드'?",
      },
      choices: {
        en: ["My beloved Seoul E-Land", "Forever Mokdong Park", "Glory of the Leopards", "Under Seoul Lights"],
        pt: ["Meu amado Seoul E-Land", "Para Sempre Mokdong", "Glória dos Leopardos", "Sob as Luzes de Seul"],
      },
      answerIndex: 0,
      hint: {
        en: "사랑하는 means 'beloved / loving' and 나의 means 'my'.",
        pt: "사랑하는 significa 'amado' e 나의 significa 'meu'.",
      },
      fact: {
        en: "'사랑하는 나의 서울 이랜드' (My beloved Seoul E-Land, 2022 ver) plays in the club song playlist across all games.",
        pt: "'사랑하는 나의 서울 이랜드' (Meu amado Seoul E-Land, versão 2022) toca na playlist oficial de todos os jogos.",
      },
    },
  ];

  return curated.map((q) => ({ ...q, category: "club" }));
}

export const QUIZ_BANK: readonly QuizQuestion[] = [
  ...buildSeasonQuestions(),
  ...buildSquadQuestions(),
  ...buildRivalQuestions(),
  ...buildClubLoreQuestions(),
];
