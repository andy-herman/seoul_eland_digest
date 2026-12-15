// Offseason transfer tracker: every squad member, every rumour we can find
// (anonymous forum posts included), and a frozen probability that each person
// leaves before the 2027 season starts.
//
// ---------------------------------------------------------------------------
// HOW TO UPDATE
//   - New rumour: append an entry to RUMOURS with a new id, the date it was
//     first seen, a link, and its source tier. Never delete an entry.
//   - A rumour turns out true or false: set `status` to "confirmed" or
//     "debunked" and fill `resolution` (date, one-line note, link). The page
//     strikes debunked entries through; nothing else needs to change.
//   - A player's situation changes: set `outcome` on the player ("left",
//     "stayed") with date and link once it is official.
//   - Our view changes: add a dated entry to `updates` on the player. Do NOT
//     touch FROZEN_FORECAST. Those numbers are graded as published.
// ---------------------------------------------------------------------------

export type Lang = "en" | "pt" | "ko";
export type Text = Record<Lang, string>;

/** Source tiers, most to least reliable. */
export type Tier = "official" | "press" | "insider" | "database" | "forum";
export type RumourStatus = "open" | "confirmed" | "debunked";
export type Group = "staff" | "gk" | "df" | "mf" | "fw" | "away";

export type Rumour = {
  id: string;
  /** Slug of the player (or "kim-do-gyun") the rumour is about. */
  subject: string;
  /** Display name when the subject is not in PEOPLE (an incoming player). */
  subjectName?: Text;
  /** Date the claim was first published or posted (YYYY-MM-DD). */
  date: string;
  claim: Text;
  /** Outlet, account or forum, as a reader would recognise it. */
  source: string;
  /** Omitted when there is nothing to link to (e.g. an observation, not a post). */
  url?: string;
  tier: Tier;
  status: RumourStatus;
  resolution?: { date: string; note: Text; url?: string };
};

export type Update = { date: string; probability: number; note: Text };

export type TrackedPerson = {
  slug: string;
  name: { en: string; ko: string };
  group: Group;
  /** What is known about the contract, with the tier of the best source. */
  contract: Text;
  contractTier: Tier | "unknown";
  /** Later, dated changes to our estimate. The frozen number stays below. */
  updates?: Update[];
  /** Filled once the move (or the stay) is official. */
  outcome?: { result: "left" | "stayed"; date: string; note: Text; url?: string };
};

/** The question every probability answers. */
export const FORECAST_QUESTION: Text = {
  en: "Probability that the person is not in Seoul E-Land's registered squad (or dugout) for the first round of the 2027 K League 2 season, for any reason: transfer, release, loan, military service or retirement.",
  pt: "Probabilidade de a pessoa não estar no elenco inscrito do Seoul E-Land (ou no banco, no caso do técnico) na primeira rodada da K League 2 de 2027, por qualquer motivo: venda, dispensa, empréstimo, serviço militar ou aposentadoria.",
  ko: "2027시즌 K리그2 1라운드에 서울 이랜드 등록 명단(감독은 벤치)에 없을 확률이다. 이적, 방출, 임대, 군 입대, 은퇴 등 이유는 따지지 않는다.",
};

/** Date the forecast below was published. Graded after 2027 round 1. */
export const FROZEN_ON = "2026-12-13";

/**
 * FROZEN. Probabilities (percent) published on FROZEN_ON. Never edit these;
 * record later thinking in a player's `updates` instead.
 */
export const FROZEN_FORECAST: Record<string, number> = {
  "kim-do-gyun": 40,
  "min-sung-jun": 25,
  "eom-ye-hun": 20,
  "yang-seung-min": 35,
  "hwang-jae-yun": 35,
  "kim-tae-san": 35,
  osmar: 8,
  "kim-oh-kyu": 8,
  "oh-in-pyo": 15,
  "baek-ji-woong": 15,
  "bae-seo-jun": 20,
  "kim-joo-hwan": 20,
  "park-jae-hwan": 15,
  "park-jin-young": 50,
  "son-hyuk-chan": 15,
  "kim-hyun-woo": 30,
  "choi-rang": 35,
  "kang-min-jae": 35,
  "jeong-yeon-won": 35,
  "caio-marcelo": 25,
  "park-chang-hwan": 10,
  "yoon-seok-ju": 15,
  "cho-jun-hyun": 15,
  "seo-jin-seok": 15,
  "kang-young-seok": 30,
  euller: 20,
  "park-jae-yong": 30,
  "alan-carius": 45,
  "ahn-joo-wan": 15,
  "lee-ju-hyeok": 20,
  "kang-hyeon-je": 20,
  "kim-hyun": 35,
  "gabriel-santos": 40,
  "park-sun-woo": 35,
  "kim-woo-bin": 30,
  "hong-seok-jun": 25,
};

const UNKNOWN: Text = {
  en: "Not public.",
  pt: "Não divulgado.",
  ko: "공개되지 않았다.",
};

const txt = (en: string, pt: string, ko: string): Text => ({ en, pt, ko });

export const PEOPLE: TrackedPerson[] = [
  // ---- Manager ----
  {
    slug: "kim-do-gyun",
    name: { en: "Kim Do-gyun (manager)", ko: "김도균 (감독)" },
    group: "staff",
    contract: {
      en: "Extended in March 2025 with the length kept private; all staff retained for 2026. End date not public.",
      pt: "Renovou em março de 2025 sem divulgar a duração; comissão mantida para 2026. Data de término não divulgada.",
      ko: "2025년 3월 재계약했지만 기간은 비공개다. 2026시즌 코칭스태프 전원 유임. 계약 만료 시점은 공개되지 않았다.",
    },
    contractTier: "official",
    outcome: {
      result: "left",
      date: "2026-12-15",
      note: {
        en: "Contract, which ran to the end of 2026, not renewed by mutual agreement. The club is looking for a successor.",
        pt: "Contrato, que ia até o fim de 2026, não renovado em comum acordo. O clube procura um sucessor.",
        ko: "2026시즌 종료로 만료된 계약을 상호 합의로 연장하지 않았다. 구단은 후임 감독을 찾고 있다.",
      },
      url: "http://www.hansbiz.co.kr/news/articleView.html?idxno=894141",
    },
  },

  // ---- Goalkeepers ----
  { slug: "min-sung-jun", name: { en: "Min Sung-jun", ko: "민성준" }, group: "gk", contract: { en: "Joined from Incheon, December 2025. Length not public.", pt: "Chegou do Incheon em dezembro de 2025. Duração não divulgada.", ko: "2025년 12월 인천에서 합류했다. 계약 기간은 비공개다." }, contractTier: "official" },
  { slug: "eom-ye-hun", name: { en: "Eom Ye-hun", ko: "엄예훈" }, group: "gk", contract: { en: "Re-signed January 2026. Length not public.", pt: "Renovou em janeiro de 2026. Duração não divulgada.", ko: "2026년 1월 재계약했다. 기간은 비공개다." }, contractTier: "press" },
  { slug: "yang-seung-min", name: { en: "Yang Seung-min", ko: "양승민" }, group: "gk", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "hwang-jae-yun", name: { en: "Hwang Jae-yun", ko: "황재윤" }, group: "gk", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kim-tae-san", name: { en: "Kim Tae-san", ko: "김태산" }, group: "gk", contract: UNKNOWN, contractTier: "unknown" },

  // ---- Defenders ----
  {
    slug: "osmar",
    name: { en: "Osmar", ko: "오스마르" },
    group: "df",
    contract: {
      en: "Re-signed October 8, 2026 for 2027. Turns 39 in June; has said he planned two more years before retiring, so 2027 is likely his last season.",
      pt: "Renovou em 8 de outubro de 2026 para 2027. Faz 39 anos em junho e disse que planejava mais dois anos antes de parar, então 2027 deve ser a última temporada.",
      ko: "2026년 10월 8일 2027시즌까지 재계약했다. 6월이면 39세다. 은퇴 전 2년을 더 뛰겠다고 했던 만큼 2027시즌이 마지막일 가능성이 크다.",
    },
    contractTier: "official",
  },
  {
    slug: "kim-oh-kyu",
    name: { en: "Kim Oh-kyu", ko: "김오규" },
    group: "df",
    contract: {
      en: "Captain. Re-signed with Osmar on October 8, 2026 for 2027.",
      pt: "Capitão. Renovou junto com Osmar em 8 de outubro de 2026 para 2027.",
      ko: "주장. 2026년 10월 8일 오스마르와 함께 2027시즌까지 재계약했다.",
    },
    contractTier: "official",
  },
  { slug: "oh-in-pyo", name: { en: "Oh In-pyo", ko: "오인표" }, group: "df", contract: { en: "Back from Gimcheon Sangmu in October 2025. Length not public.", pt: "Voltou do Gimcheon Sangmu em outubro de 2025. Duração não divulgada.", ko: "2025년 10월 김천 상무에서 전역해 복귀했다. 계약 기간은 비공개다." }, contractTier: "press" },
  { slug: "baek-ji-woong", name: { en: "Baek Ji-woong", ko: "백지웅" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "bae-seo-jun", name: { en: "Bae Seo-jun", ko: "배서준" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kim-joo-hwan", name: { en: "Kim Joo-hwan", ko: "김주환" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "park-jae-hwan", name: { en: "Park Jae-hwan", ko: "박재환" }, group: "df", contract: { en: "Joined February 2026. A data site lists December 2027.", pt: "Chegou em fevereiro de 2026. Um site de dados aponta dezembro de 2027.", ko: "2026년 2월 합류했다. 데이터 사이트는 2027년 12월 만료로 적었다." }, contractTier: "database" },
  { slug: "park-jin-young", name: { en: "Park Jin-young", ko: "박진영" }, group: "df", contract: { en: "On loan at Chungbuk Cheongju since the August 2026 Geraldes trade. Due back, but nothing says he stays.", pt: "Emprestado ao Chungbuk Cheongju desde a troca com Geraldes em agosto de 2026. Deve voltar, mas nada indica que fica.", ko: "2026년 8월 제랄데스 트레이드 때 충북청주로 임대됐다. 복귀 예정이지만 잔류한다는 근거는 없다." }, contractTier: "press" },
  { slug: "son-hyuk-chan", name: { en: "Son Hyuk-chan", ko: "손혁찬" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kim-hyun-woo", name: { en: "Kim Hyun-woo", ko: "김현우" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "choi-rang", name: { en: "Choi Rang", ko: "최랑" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kang-min-jae", name: { en: "Kang Min-jae", ko: "강민재" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "jeong-yeon-won", name: { en: "Jeong Yeon-won", ko: "정연원" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "caio-marcelo", name: { en: "Caio Marcelo", ko: "카이오" }, group: "df", contract: { en: "Joined August 18, 2026 after leaving Vila Nova by mutual consent. Length not public. The foreigner left out of both Gwangju line-ups.", pt: "Chegou em 18 de agosto de 2026 após rescindir com o Vila Nova. Duração não divulgada. Foi o estrangeiro que ficou fora das duas escalações contra o Gwangju.", ko: "2026년 8월 18일 빌라 노바와 합의 해지 후 합류했다. 계약 기간은 비공개다. 광주와 승강 플레이오프 두 경기 모두 명단에서 빠진 외국인 선수다." }, contractTier: "official" },

  // ---- Midfielders ----
  { slug: "park-chang-hwan", name: { en: "Park Chang-hwan", ko: "박창환" }, group: "mf", contract: { en: "Three-year deal signed before 2026, to 2028. Vice-captain.", pt: "Contrato de três anos assinado antes de 2026, até 2028. Vice-capitão.", ko: "2026시즌 전 3년 계약, 2028년까지. 부주장." }, contractTier: "official" },
  { slug: "yoon-seok-ju", name: { en: "Yoon Seok-ju", ko: "윤석주" }, group: "mf", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "cho-jun-hyun", name: { en: "Cho Jun-hyun", ko: "조준현" }, group: "mf", contract: { en: "Joined December 2025. Length not public.", pt: "Chegou em dezembro de 2025. Duração não divulgada.", ko: "2025년 12월 합류했다. 계약 기간은 비공개다." }, contractTier: "press" },
  { slug: "seo-jin-seok", name: { en: "Seo Jin-seok", ko: "서진석" }, group: "mf", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kang-young-seok", name: { en: "Kang Young-seok", ko: "강영석" }, group: "mf", contract: UNKNOWN, contractTier: "unknown" },

  // ---- Forwards ----
  {
    slug: "euller",
    name: { en: "Euller", ko: "에울레르" },
    group: "fw",
    contract: {
      en: "Bought from Marítimo for about €475k; three-year deal to the end of 2028. Turns 32 on January 4. K League 2 MVP.",
      pt: "Comprado ao Marítimo por cerca de €475 mil; contrato de três anos até o fim de 2028. Faz 32 anos em 4 de janeiro. MVP da K League 2.",
      ko: "마리티무에서 약 47만5000유로에 완전 영입했다. 2028년 말까지 3년 계약이다. 1월 4일 만 32세가 된다. K리그2 MVP.",
    },
    contractTier: "official",
    updates: [
      {
        date: "2026-12-15",
        probability: 30,
        note: {
          en: "Up from 20. The manager who built the attack around him has gone, and a forum summary of a YouTube rumour show has two K League 1 clubs, Daejeon and Jeonbuk, after him. Held down by his contract to 2028 and by the December 15 Valdivia report, which presents the signing as a partner for Euller, not a replacement.",
          pt: "Sobe de 20. Saiu o técnico que montou o ataque em torno dele, e um resumo de fórum de um programa de rumores no YouTube coloca dois clubes da K League 1, Daejeon e Jeonbuk, atrás dele. O número não sobe mais por causa do contrato até 2028 e da notícia de 15 de dezembro sobre Valdivia, que apresenta a contratação como parceiro de Euller, não substituto.",
          ko: "20%에서 올렸다. 에울레르를 중심으로 공격을 짠 감독이 떠났고, 유튜브 이적설 방송을 정리한 커뮤니티 글은 K리그1의 대전과 전북이 영입을 노린다고 적었다. 2028년까지인 계약, 그리고 발디비아 영입을 에울레르의 대체자가 아닌 파트너로 소개한 12월 15일 보도 때문에 더 올리지는 않았다.",
        },
      },
    ],
  },
  { slug: "park-jae-yong", name: { en: "Park Jae-yong", ko: "박재용" }, group: "fw", contract: { en: "Permanent from Jeonbuk, January 2026. End of 2028 per a data site only. Best XI.", pt: "Contratado em definitivo ao Jeonbuk em janeiro de 2026. Fim de 2028 segundo um site de dados apenas. Seleção do campeonato.", ko: "2026년 1월 전북에서 완전 이적했다. 2028년 말 만료라는 정보는 데이터 사이트에만 있다. 베스트11." }, contractTier: "database" },
  { slug: "alan-carius", name: { en: "Alan Cariús", ko: "까리우스" }, group: "fw", contract: { en: "Unclear. One data site says his deal ended on December 31, 2026; an English blog said he re-signed last winter, citing only a data site.", pt: "Incerto. Um site de dados diz que o contrato termina em 31 de dezembro de 2026; um blog em inglês disse que ele renovou no último inverno, citando só um site de dados.", ko: "불확실하다. 한 데이터 사이트는 2026년 12월 31일 만료로, 영어 블로그는 지난겨울 재계약했다고 적었는데 근거는 데이터 사이트뿐이다." }, contractTier: "database" },
  { slug: "ahn-joo-wan", name: { en: "Ahn Joo-wan", ko: "안주완" }, group: "fw", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "lee-ju-hyeok", name: { en: "Lee Ju-hyeok", ko: "이주혁" }, group: "fw", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kang-hyeon-je", name: { en: "Kang Hyeon-je", ko: "강현제" }, group: "fw", contract: { en: "Joined December 2025. Length not public.", pt: "Chegou em dezembro de 2025. Duração não divulgada.", ko: "2025년 12월 합류했다. 계약 기간은 비공개다." }, contractTier: "press" },
  { slug: "kim-hyun", name: { en: "Kim Hyun", ko: "김현" }, group: "fw", contract: { en: "Free transfer from Suwon Samsung, January 2026. Length not public. Aged 33.", pt: "Chegou sem custo do Suwon Samsung em janeiro de 2026. Duração não divulgada. Tem 33 anos.", ko: "2026년 1월 수원 삼성에서 자유계약으로 합류했다. 계약 기간은 비공개다. 33세." }, contractTier: "press" },
  { slug: "gabriel-santos", name: { en: "Gabriel Santos", ko: "가브리엘" }, group: "fw", contract: { en: "Joined from Chungbuk Cheongju in July 2025. One data site lists June 30, 2027, which would make this window the last chance of a fee.", pt: "Chegou do Chungbuk Cheongju em julho de 2025. Um site de dados aponta 30 de junho de 2027, o que faria desta janela a última chance de receber por ele.", ko: "2025년 7월 충북청주에서 합류했다. 한 데이터 사이트는 2027년 6월 30일 만료로 적었다. 사실이라면 이적료를 받을 마지막 기회가 이번 겨울이다." }, contractTier: "database" },
  { slug: "park-sun-woo", name: { en: "Park Sun-woo", ko: "박선우" }, group: "fw", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kim-woo-bin", name: { en: "Kim Woo-bin", ko: "김우빈" }, group: "fw", contract: { en: "Joined January 2026. Length not public.", pt: "Chegou em janeiro de 2026. Duração não divulgada.", ko: "2026년 1월 합류했다. 계약 기간은 비공개다." }, contractTier: "press" },
  { slug: "hong-seok-jun", name: { en: "Hong Seok-jun", ko: "홍석준" }, group: "fw", contract: { en: "Arrived from Chungbuk Cheongju in the August 2026 Geraldes trade. Length not public.", pt: "Chegou do Chungbuk Cheongju na troca com Geraldes em agosto de 2026. Duração não divulgada.", ko: "2026년 8월 제랄데스 트레이드로 충북청주에서 왔다. 계약 기간은 비공개다." }, contractTier: "press" },

  // ---- Away on military service (not forecast: already out of the 2027 squad) ----
  { slug: "byeon-gyeong-jun", name: { en: "Byeon Gyeong-jun", ko: "변경준" }, group: "away", contract: txt("At Gimcheon Sangmu since August 2026; due back in February 2028.", "No Gimcheon Sangmu desde agosto de 2026; volta em fevereiro de 2028.", "2026년 8월 김천 상무에 입대했다. 2028년 2월 복귀 예정이다."), contractTier: "database" },
  { slug: "jeong-jae-min", name: { en: "Jeong Jae-min", ko: "정재민" }, group: "away", contract: txt("At Gimcheon Sangmu since November 2025; due back in May or June 2027 (sources differ), a mid-season return.", "No Gimcheon Sangmu desde novembro de 2025; volta em maio ou junho de 2027 (as fontes divergem), no meio da temporada.", "2025년 11월 김천 상무에 입대했다. 2027년 5월 또는 6월(자료마다 다르다) 시즌 중 복귀 예정이다."), contractTier: "press" },
];

export const RUMOURS: Rumour[] = [
  {
    id: "r1",
    subject: "kim-do-gyun",
    date: "2026-12-12",
    claim: {
      en: "Stays if Seoul go up; if not, leaves for \"a K League 1 corporate club\". Posted before kick-off in Gwangju, citing \"an agent acquaintance\".",
      pt: "Fica se o Seoul subir; se não, vai para \"um clube-empresa da K League 1\". Postado antes do jogo em Gwangju, citando \"um conhecido empresário\".",
      ko: "승격하면 남고, 실패하면 K리그1 기업구단으로 간다는 글. 광주전 킥오프 전에 올라왔고 근거는 지인 에이전트라고만 적었다.",
    },
    source: "DC Inside, Seoul E-Land gallery (anonymous post)",
    url: "https://gall.dcinside.com/mgallery/board/view/?id=sefc&no=4077",
    tier: "forum",
    status: "open",
  },
  {
    id: "r2",
    subject: "kim-do-gyun",
    date: "2026-12-12",
    claim: {
      en: "Linked with Ulsan. Repeated, and mocked, on the fan forum; no press trace.",
      pt: "Ligado ao Ulsan. Repetido, e ridicularizado, no fórum de torcedores; nenhum rastro na imprensa.",
      ko: "울산행 설. 팬 커뮤니티에서 언급되며 조롱받았고 언론 보도는 없다.",
    },
    source: "DC Inside, Seoul E-Land gallery (anonymous post)",
    url: "https://gall.dcinside.com/mgallery/board/view/?id=sefc&no=4132",
    tier: "forum",
    status: "open",
  },
  {
    id: "r3",
    subject: "euller",
    date: "2026-12-12",
    claim: {
      en: "A fan complains that Euller has appeared on a rumour page. What the rumour says is not visible.",
      pt: "Um torcedor reclama que Euller apareceu numa página de rumores. O conteúdo do rumor não está visível.",
      ko: "에울레르가 이적설 페이지에 올랐다며 불만을 적은 팬 글. 이적설 내용은 확인되지 않는다.",
    },
    source: "DC Inside, Seoul E-Land gallery (anonymous post)",
    url: "https://gall.dcinside.com/mgallery/board/view/?id=sefc&no=4157",
    tier: "forum",
    status: "open",
  },
  {
    id: "r4",
    subject: "alan-carius",
    date: "2026-12-13",
    claim: {
      en: "Contract ended on December 31, 2026, making him a free agent this winter.",
      pt: "Contrato termina em 31 de dezembro de 2026, o que o deixaria livre neste inverno.",
      ko: "계약이 2026년 12월 31일 끝나 이번 겨울 FA가 된다.",
    },
    source: "Flashscore player page, footballtransfers.com squad page",
    url: "https://www.flashscore.com/player/alan-carius/4jyZc5qo/",
    tier: "database",
    status: "open",
  },
  {
    id: "r5",
    subject: "gabriel-santos",
    date: "2026-12-13",
    claim: {
      en: "Contract runs only to June 30, 2027.",
      pt: "Contrato vai só até 30 de junho de 2027.",
      ko: "계약이 2027년 6월 30일까지다.",
    },
    source: "Flashscore player page",
    url: "https://www.flashscore.com/player/gabriel-santos/KKZXarfA/transfers",
    tier: "database",
    status: "open",
  },
  {
    id: "r6",
    subject: "park-jae-yong",
    date: "2026-12-13",
    claim: {
      en: "Contract runs to December 31, 2028.",
      pt: "Contrato vai até 31 de dezembro de 2028.",
      ko: "계약이 2028년 12월 31일까지다.",
    },
    source: "footballtransfers.com squad page",
    url: "https://footballtransfers.com/en/teams/kr/seoul-e",
    tier: "database",
    status: "open",
  },
  {
    id: "r7",
    subject: "gabriel-santos",
    date: "2026-07-14",
    claim: {
      en: "Moving to Jeonnam Dragons in the summer 2026 window.",
      pt: "De saída para o Jeonnam Dragons na janela do meio de 2026.",
      ko: "2026년 여름 이적시장에서 전남 드래곤즈로 이적한다.",
    },
    source: "FM Korea, summer window rumour list (user post)",
    url: "https://www.fmkorea.com/index.php?mid=football_korean&category=968861180&document_srl=10082467621",
    tier: "forum",
    status: "debunked",
    resolution: {
      date: "2026-08-19",
      note: {
        en: "The window closed with Gabriel still at Seoul; he started the second leg against Gwangju.",
        pt: "A janela fechou com Gabriel ainda no Seoul; ele foi titular no jogo de volta contra o Gwangju.",
        ko: "이적시장이 닫힐 때까지 가브리엘은 서울 이랜드에 남았고, 광주와 2차전에 선발로 나섰다.",
      },
      url: "https://www.spotvnews.co.kr/news/articleView.html?idxno=1024910",
    },
  },
  {
    id: "r8",
    subject: "osmar",
    date: "2026-10-08",
    claim: {
      en: "Osmar and Kim Oh-kyu signed two-year extensions.",
      pt: "Osmar e Kim Oh-kyu assinaram renovações de dois anos.",
      ko: "오스마르와 김오규가 2년 연장 계약을 맺었다.",
    },
    source: "Star News (machine-translated English edition), repeated by K League United",
    url: "https://www.starnewskorea.com/en/sports/2026/10/08/2026100814085551993",
    tier: "press",
    status: "debunked",
    resolution: {
      date: "2026-12-13",
      note: {
        en: "A mistranslation. The Korean original says \"2년 연속\", re-signed for the second year running, and gives no length. Treat both deals as 2027 only.",
        pt: "Erro de tradução. O original em coreano diz \"2년 연속\", renovação pelo segundo ano seguido, sem informar a duração. Considere os dois contratos só para 2027.",
        ko: "번역 오류다. 한국어 원문은 \"2년 연속\" 재계약이라고만 했고 기간은 밝히지 않았다. 두 계약 모두 2027시즌까지로 본다.",
      },
      url: "https://www.mt.co.kr/sports/2026/10/08/2026100814085551993",
    },
  },
  {
    id: "r9",
    subject: "park-jae-yong",
    date: "2026-01-16",
    claim: {
      en: "\"Ryu Jae-moon\" moved from Jeonbuk to Seoul E-Land for about $302k.",
      pt: "\"Ryu Jae-moon\" trocou o Jeonbuk pelo Seoul E-Land por cerca de US$ 302 mil.",
      ko: "\"류재문\"이 약 30만2000달러에 전북에서 서울 이랜드로 이적했다.",
    },
    source: "365Scores K League 2 transfers page",
    url: "https://www.365scores.com/football/league/k-league-2-5557/transfers",
    tier: "database",
    status: "debunked",
    resolution: {
      date: "2026-12-13",
      note: {
        en: "Same date and fee as Park Jae-yong's move from Jeonbuk: a mislabelled entry, not a second signing.",
        pt: "Mesma data e mesmo valor da transferência de Park Jae-yong do Jeonbuk: registro com nome errado, não uma segunda contratação.",
        ko: "박재용의 전북발 이적과 날짜, 금액이 같다. 이름이 잘못 붙은 기록이지 다른 영입이 아니다.",
      },
    },
  },
  {
    id: "r10",
    subject: "jeong-jae-min",
    date: "2025-08-14",
    claim: {
      en: "Discharged from Gimcheon Sangmu on May 16, 2027 (namu.wiki says June 14).",
      pt: "Dispensado do Gimcheon Sangmu em 16 de maio de 2027 (a namu.wiki diz 14 de junho).",
      ko: "2027년 5월 16일 김천 상무에서 전역한다(나무위키는 6월 14일로 적었다).",
    },
    source: "K League United, Sangmu intake list",
    url: "https://www.kleagueunited.com/2025/08/next-batch-of-gimcheon-sangmu-recruits.html",
    tier: "press",
    status: "open",
  },
  {
    id: "r11",
    subject: "euller",
    date: "2026-12-14",
    claim: {
      en: "Daejeon Hana Citizen and Jeonbuk are both trying to sign him; the post says someone named only as Benito, who knew him in Brazil, asked for him personally.",
      pt: "Daejeon Hana Citizen e Jeonbuk tentam contratá-lo; o post diz que alguém citado só como Benito, que o conheceu no Brasil, pediu por ele pessoalmente.",
      ko: "대전 하나 시티즌과 전북이 영입 경쟁에 붙었다는 글. 브라질 시절부터 에울레르를 알던 베니토라는 인물이 직접 요청했다고 적었다.",
    },
    source: "Ruliweb K League board, user summary of the 뽈리TV YouTube rumour show",
    url: "https://bbs.ruliweb.com/userboard/board/700155/read/55836",
    tier: "forum",
    status: "open",
  },
  {
    id: "r12",
    subject: "baek-ji-woong",
    date: "2026-12-14",
    claim: {
      en: "Expected to leave this winter. Same post also says Kim Oh-kyu and Osmar are re-signing, which is already official.",
      pt: "Deve sair neste inverno. O mesmo post diz que Kim Oh-kyu e Osmar renovam, o que já é oficial.",
      ko: "이번 겨울 팀을 떠날 것이라는 글. 같은 글은 김오규와 오스마르가 재계약한다고 적었는데, 이는 이미 공식 발표된 사실이다.",
    },
    source: "Ruliweb K League board, user summary of the 뽈리TV YouTube rumour show",
    url: "https://bbs.ruliweb.com/userboard/board/700155/read/55836",
    tier: "forum",
    status: "open",
  },
  {
    id: "r13",
    subject: "park-chang-hwan",
    date: "2026-12-14",
    claim: {
      en: "Expected to leave this winter, despite a contract to 2028.",
      pt: "Deve sair neste inverno, apesar do contrato até 2028.",
      ko: "2028년까지 계약이 남았는데도 이번 겨울 팀을 떠날 것이라는 글.",
    },
    source: "Ruliweb K League board, user summary of the 뽈리TV YouTube rumour show",
    url: "https://bbs.ruliweb.com/userboard/board/700155/read/55836",
    tier: "forum",
    status: "open",
  },
  {
    id: "r14",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)" },
    date: "2026-11-18",
    claim: {
      en: "Re-signing talks with Jeonnam Dragons have stalled, so their captain is likely to become a free agent when his contract ends with 2026.",
      pt: "As negociações de renovação com o Jeonnam Dragons travaram, e o capitão deve ficar livre quando o contrato acabar, no fim de 2026.",
      ko: "전남 드래곤즈와 재계약 협상이 난항을 겪어 2026시즌으로 계약이 끝나는 주장이 FA 시장에 나올 가능성이 크다는 보도.",
    },
    source: "MHN Sports",
    url: "https://mhnse.com/news/articleView.html?idxno=1701371",
    tier: "press",
    status: "confirmed",
    resolution: {
      date: "2026-11-30",
      note: {
        en: "He said goodbye after Jeonnam's last match: \"this match is the last\".",
        pt: "Ele se despediu após o último jogo do Jeonnam: \"este jogo é o último\".",
        ko: "전남의 마지막 경기 뒤 \"이번 경기가 마지막\"이라며 작별 인사를 했다.",
      },
      url: "https://sports.news.nate.com/view/20261130n30197",
    },
  },
  {
    id: "r15",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)" },
    date: "2026-12-14",
    claim: {
      en: "Three clubs went after him and two are still in the running. Seoul E-Land are not named.",
      pt: "Três clubes foram atrás dele e dois seguem na disputa. O Seoul E-Land não é citado.",
      ko: "세 팀이 영입에 나섰고 두 팀이 남았다는 글. 서울 이랜드는 거론되지 않았다.",
    },
    source: "Ruliweb K League board, user summary of the 뽈리TV YouTube rumour show",
    url: "https://bbs.ruliweb.com/userboard/board/700155/read/55836",
    tier: "forum",
    status: "open",
  },
  {
    id: "r16",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)" },
    date: "2026-12-15",
    claim: {
      en: "Exclusive: Seoul E-Land, having missed promotion, sign Valdivia to play alongside Euller. Seen only as a headline reposted to a forum; the article itself could not be opened from here.",
      pt: "Exclusivo: o Seoul E-Land, depois de não subir, contrata Valdivia para jogar ao lado de Euller. Visto só como manchete repostada num fórum; não foi possível abrir a matéria.",
      ko: "단독: 승격에 실패한 서울 이랜드가 발디비아를 영입해 에울레르와 호흡을 맞추게 한다는 보도. 커뮤니티에 옮겨진 제목으로만 확인했고 기사 본문은 열리지 않았다.",
    },
    source: "Naver Sports (outlet 076, Sports Chosun), via a Ruliweb repost",
    url: "https://m.sports.naver.com/kfootball/article/076/0004475250",
    tier: "press",
    status: "open",
  },
  {
    id: "r17",
    subject: "euller",
    date: "2026-12-15",
    claim: {
      en: "Euller has been liking many of Daejeon Hana Citizen's recent social media posts. A signal, not a claim: players like posts for all sorts of reasons, and likes can be removed. No Daejeon post about Euller, and no press report of the move, could be found.",
      pt: "Euller tem curtido muitos posts recentes do Daejeon Hana Citizen nas redes sociais. Um sinal, não uma afirmação: jogadores curtem posts por vários motivos, e curtidas podem ser desfeitas. Não encontramos post do Daejeon sobre Euller nem notícia da transferência na imprensa.",
      ko: "에울레르가 대전 하나 시티즌의 최근 SNS 게시물에 '좋아요'를 여러 번 눌렀다. 주장이 아니라 신호다. 선수는 여러 이유로 '좋아요'를 누르고, 취소할 수도 있다. 대전 구단이 에울레르를 언급한 게시물이나 이적 보도는 찾지 못했다.",
    },
    source: "Seen by this site's editor on social media (not independently checked)",
    tier: "forum",
    status: "open",
  },
];

/** Current estimate: the latest dated update, else the frozen number. */
export function currentEstimate(person: TrackedPerson): number | undefined {
  const last = person.updates?.at(-1);
  return last ? last.probability : FROZEN_FORECAST[person.slug];
}

export function rumoursFor(slug: string) {
  return RUMOURS.filter((r) => r.subject === slug);
}

/** Expected number of departures under the frozen forecast (players only). */
export function expectedDepartures() {
  return PEOPLE.filter((p) => p.group !== "staff" && p.group !== "away").reduce((sum, p) => sum + (FROZEN_FORECAST[p.slug] ?? 0) / 100, 0);
}

export const LAST_CHECKED = "2026-12-15";
