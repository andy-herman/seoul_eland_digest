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

export type Lang = "en" | "pt" | "ko" | "ja";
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
  name: { en: string; ko: string; ja: string };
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
  ja: "2027年シーズンのKリーグ2開幕節で、ソウルイーランドの登録メンバー（監督はベンチ）に入っていない確率。移籍、放出、レンタル、兵役、引退など理由は問わない。",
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
  ja: "非公表。",
};

const txt = (en: string, pt: string, ko: string, ja: string): Text => ({ en, pt, ko, ja });

export const PEOPLE: TrackedPerson[] = [
  // ---- Manager ----
  {
    slug: "kim-do-gyun",
    name: { en: "Kim Do-gyun (manager)", ko: "김도균 (감독)", ja: "キム・ドギュン（監督）" },
    group: "staff",
    contract: {
      en: "Extended in March 2025 with the length kept private; all staff retained for 2026. End date not public.",
      pt: "Renovou em março de 2025 sem divulgar a duração; comissão mantida para 2026. Data de término não divulgada.",
      ko: "2025년 3월 재계약했지만 기간은 비공개다. 2026시즌 코칭스태프 전원 유임. 계약 만료 시점은 공개되지 않았다.",
      ja: "2025年3月に契約を延長したが、期間は非公表。2026年もスタッフは全員留任した。契約満了の時期は公表されていない。",
    },
    contractTier: "official",
    outcome: {
      result: "left",
      date: "2026-12-15",
      note: {
        en: "Contract, which ran to the end of 2026, not renewed by mutual agreement. Succeeded by Toda Mitsuhiro on December 30.",
        pt: "Contrato, que ia até o fim de 2026, não renovado em comum acordo. Sucedido por Toda Mitsuhiro em 30 de dezembro.",
        ko: "2026시즌 종료로 만료된 계약을 상호 합의로 연장하지 않았다. 12월 30일 도다 미츠히로가 후임으로 선임됐다.",
        ja: "2026年末までの契約を、双方合意のうえで更新しなかった。12月30日、後任に戸田光洋が就任した。",
      },
      url: "http://www.hansbiz.co.kr/news/articleView.html?idxno=894141",
    },
  },

  // ---- Goalkeepers ----
  { slug: "min-sung-jun", name: { en: "Min Sung-jun", ko: "민성준", ja: "ミン・ソンジュン" }, group: "gk", contract: { en: "Joined from Incheon, December 2025. Length not public.", pt: "Chegou do Incheon em dezembro de 2025. Duração não divulgada.", ko: "2025년 12월 인천에서 합류했다. 계약 기간은 비공개다.", ja: "2025年12月に仁川から加入。契約期間は非公表。" }, contractTier: "official" },
  { slug: "eom-ye-hun", name: { en: "Eom Ye-hun", ko: "엄예훈", ja: "オム・イェフン" }, group: "gk", contract: { en: "Re-signed January 2026. Length not public.", pt: "Renovou em janeiro de 2026. Duração não divulgada.", ko: "2026년 1월 재계약했다. 기간은 비공개다.", ja: "2026年1月に契約を更新。期間は非公表。" }, contractTier: "press" },
  { slug: "yang-seung-min", name: { en: "Yang Seung-min", ko: "양승민", ja: "ヤン・スンミン" }, group: "gk", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "hwang-jae-yun", name: { en: "Hwang Jae-yun", ko: "황재윤", ja: "ファン・ジェユン" }, group: "gk", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kim-tae-san", name: { en: "Kim Tae-san", ko: "김태산", ja: "キム・テサン" }, group: "gk", contract: UNKNOWN, contractTier: "unknown" },

  // ---- Defenders ----
  {
    slug: "osmar",
    name: { en: "Osmar", ko: "오스마르", ja: "オスマル" },
    group: "df",
    contract: {
      en: "Re-signed October 8, 2026 for 2027. Turns 39 in June; has said he planned two more years before retiring, so 2027 is likely his last season.",
      pt: "Renovou em 8 de outubro de 2026 para 2027. Faz 39 anos em junho e disse que planejava mais dois anos antes de parar, então 2027 deve ser a última temporada.",
      ko: "2026년 10월 8일 2027시즌까지 재계약했다. 6월이면 39세다. 은퇴 전 2년을 더 뛰겠다고 했던 만큼 2027시즌이 마지막일 가능성이 크다.",
      ja: "2026年10月8日に2027年までの契約を更新した。6月で39歳になる。引退まであと2年プレーするつもりだと話しており、2027年が最後のシーズンになる可能性が高い。",
    },
    contractTier: "official",
  },
  {
    slug: "kim-oh-kyu",
    name: { en: "Kim Oh-kyu", ko: "김오규", ja: "キム・オギュ" },
    group: "df",
    contract: {
      en: "Captain. Re-signed with Osmar on October 8, 2026 for 2027.",
      pt: "Capitão. Renovou junto com Osmar em 8 de outubro de 2026 para 2027.",
      ko: "주장. 2026년 10월 8일 오스마르와 함께 2027시즌까지 재계약했다.",
      ja: "主将。2026年10月8日、オスマルとともに2027年までの契約を更新した。",
    },
    contractTier: "official",
  },
  { slug: "oh-in-pyo", name: { en: "Oh In-pyo", ko: "오인표", ja: "オ・インピョ" }, group: "df", contract: { en: "Back from Gimcheon Sangmu in October 2025. Length not public.", pt: "Voltou do Gimcheon Sangmu em outubro de 2025. Duração não divulgada.", ko: "2025년 10월 김천 상무에서 전역해 복귀했다. 계약 기간은 비공개다.", ja: "2025年10月に金泉尚武から復帰。契約期間は非公表。" }, contractTier: "press" },
  { slug: "baek-ji-woong", name: { en: "Baek Ji-woong", ko: "백지웅", ja: "ペク・ジウン" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "bae-seo-jun", name: { en: "Bae Seo-jun", ko: "배서준", ja: "ペ・ソジュン" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kim-joo-hwan", name: { en: "Kim Joo-hwan", ko: "김주환", ja: "キム・ジュファン" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "park-jae-hwan", name: { en: "Park Jae-hwan", ko: "박재환", ja: "パク・ジェファン" }, group: "df", contract: { en: "Joined February 2026. A data site lists December 2027.", pt: "Chegou em fevereiro de 2026. Um site de dados aponta dezembro de 2027.", ko: "2026년 2월 합류했다. 데이터 사이트는 2027년 12월 만료로 적었다.", ja: "2026年2月に加入。データサイトは2027年12月までと記載している。" }, contractTier: "database" },
  { slug: "park-jin-young", name: { en: "Park Jin-young", ko: "박진영", ja: "パク・ジニョン" }, group: "df", contract: { en: "On loan at Chungbuk Cheongju since the August 2026 Geraldes trade. Due back, but nothing says he stays.", pt: "Emprestado ao Chungbuk Cheongju desde a troca com Geraldes em agosto de 2026. Deve voltar, mas nada indica que fica.", ko: "2026년 8월 제랄데스 트레이드 때 충북청주로 임대됐다. 복귀 예정이지만 잔류한다는 근거는 없다.", ja: "2026年8月のジェラウデスとのトレード以降、忠北清州にレンタル中。復帰予定だが、残留を示す材料はない。" }, contractTier: "press" },
  { slug: "son-hyuk-chan", name: { en: "Son Hyuk-chan", ko: "손혁찬", ja: "ソン・ヒョクチャン" }, group: "df", contract: { en: "Re-signed December 24, 2026. Length not public.", pt: "Renovou em 24 de dezembro de 2026. Duração não divulgada.", ko: "2026년 12월 24일 재계약했다. 계약 기간은 비공개다.", ja: "2026年12月24日に契約を更新。期間は非公表。" }, contractTier: "official", outcome: { result: "stayed", date: "2026-12-24", note: { en: "Re-signed. An academy product since the under-12s; started all four playoff games.", pt: "Renovou. Formado no clube desde o sub-12; foi titular nos quatro jogos dos playoffs.", ko: "재계약했다. U-12부터 거친 구단 유스 출신으로 플레이오프 4경기에 모두 선발 출전했다.", ja: "契約を更新した。U-12からクラブのアカデミーで育ち、プレーオフ4試合すべてに先発した。" }, url: "https://v.daum.net/v/20261226005106576" } },
  { slug: "kim-hyun-woo", name: { en: "Kim Hyun-woo", ko: "김현우", ja: "キム・ヒョヌ" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "choi-rang", name: { en: "Choi Rang", ko: "최랑", ja: "チェ・ラン" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kang-min-jae", name: { en: "Kang Min-jae", ko: "강민재", ja: "カン・ミンジェ" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "jeong-yeon-won", name: { en: "Jeong Yeon-won", ko: "정연원", ja: "チョン・ヨンウォン" }, group: "df", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "caio-marcelo", name: { en: "Caio Marcelo", ko: "카이오", ja: "カイオ" }, group: "df", contract: { en: "Joined August 18, 2026 after leaving Vila Nova by mutual consent. Length not public. The foreigner left out of both Gwangju line-ups.", pt: "Chegou em 18 de agosto de 2026 após rescindir com o Vila Nova. Duração não divulgada. Foi o estrangeiro que ficou fora das duas escalações contra o Gwangju.", ko: "2026년 8월 18일 빌라 노바와 합의 해지 후 합류했다. 계약 기간은 비공개다. 광주와 승강 플레이오프 두 경기 모두 명단에서 빠진 외국인 선수다.", ja: "2026年8月18日、ヴィラ・ノヴァとの契約を合意解除して加入。契約期間は非公表。光州との2試合でいずれもメンバーから外れた外国籍選手だ。" }, contractTier: "official" },

  // ---- Midfielders ----
  { slug: "park-chang-hwan", name: { en: "Park Chang-hwan", ko: "박창환", ja: "パク・チャンファン" }, group: "mf", contract: { en: "Three-year deal signed before 2026, to 2028. Vice-captain.", pt: "Contrato de três anos assinado antes de 2026, até 2028. Vice-capitão.", ko: "2026시즌 전 3년 계약, 2028년까지. 부주장.", ja: "2026年シーズン前に2028年までの3年契約を結んだ。副主将。" }, contractTier: "official", updates: [{ date: "2026-12-23", probability: 25, note: { en: "Up from 10. A second rumour show, nine days after the first, now names a buyer (Jeju) and says a fee is involved. Both are forum relays of YouTube shows, with no press report, and he is under contract to 2028, so a fee or a player swap is needed.", pt: "Sobe de 10. Um segundo programa de rumores, nove dias depois do primeiro, agora cita um comprador (Jeju) e diz que haveria taxa. Os dois chegam por fóruns que resumem programas do YouTube, sem nenhuma notícia na imprensa, e ele tem contrato até 2028, então seria preciso pagar ou trocar.", ko: "10%에서 올렸다. 첫 이적설 9일 뒤 두 번째 유튜브 방송이 구매 구단(제주)을 지목했고 이적료도 언급했다. 둘 다 커뮤니티가 옮긴 유튜브 방송일 뿐 언론 보도는 없고, 2028년까지 계약이 있어 이적료나 트레이드가 필요하다.", ja: "10%から引き上げた。最初の噂から9日後、2本目の移籍噂番組が獲得に動くクラブ（済州）を名指しし、移籍金が発生するとも伝えた。どちらもYouTube番組を掲示板が要約したもので報道はない。2028年までの契約があるため、移籍金かトレードが必要になる。" } }, { date: "2026-12-28", probability: 40, note: { en: "Up from 25. A rumour show summarised on FM Korea says Jeju are about to trigger his release clause and personal terms are done. The same show called Kim Joo-sung's signing a day early. Still no press report.", pt: "Sobe de 25. Um programa de rumores resumido no FM Korea diz que o Jeju está prestes a pagar a multa rescisória e que os termos pessoais estão acertados. O mesmo programa antecipou em um dia a contratação de Kim Joo-sung. Ainda sem notícia na imprensa.", ko: "25%에서 올렸다. FM코리아에 정리된 이적설 방송은 제주가 바이아웃 조항 발동을 앞두고 있고 개인 협상도 끝났다고 전했다. 같은 방송은 김주성 영입을 하루 먼저 맞혔다. 언론 보도는 아직 없다.", ja: "25%から引き上げた。FMコリアにまとめられた移籍噂番組によると、済州はバイアウト条項の行使を目前に控え、個人条件の合意も済んだという。同じ番組はキム・ジュソンの獲得を発表の1日前に言い当てていた。報道はまだない。" } }] },
  { slug: "yoon-seok-ju", name: { en: "Yoon Seok-ju", ko: "윤석주", ja: "ユン・ソクジュ" }, group: "mf", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "cho-jun-hyun", name: { en: "Cho Jun-hyun", ko: "조준현", ja: "チョ・ジュンヒョン" }, group: "mf", contract: { en: "Joined December 2025. Length not public.", pt: "Chegou em dezembro de 2025. Duração não divulgada.", ko: "2025년 12월 합류했다. 계약 기간은 비공개다.", ja: "2025年12月に加入。契約期間は非公表。" }, contractTier: "press" },
  { slug: "seo-jin-seok", name: { en: "Seo Jin-seok", ko: "서진석", ja: "ソ・ジンソク" }, group: "mf", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kang-young-seok", name: { en: "Kang Young-seok", ko: "강영석", ja: "カン・ヨンソク" }, group: "mf", contract: UNKNOWN, contractTier: "unknown" },

  // ---- Forwards ----
  {
    slug: "euller",
    name: { en: "Euller", ko: "에울레르", ja: "エウレル" },
    group: "fw",
    contract: {
      en: "Bought from Marítimo for about €475k; three-year deal to the end of 2028. Turns 32 on January 4. K League 2 MVP.",
      pt: "Comprado ao Marítimo por cerca de €475 mil; contrato de três anos até o fim de 2028. Faz 32 anos em 4 de janeiro. MVP da K League 2.",
      ko: "마리티무에서 약 47만5000유로에 완전 영입했다. 2028년 말까지 3년 계약이다. 1월 4일 만 32세가 된다. K리그2 MVP.",
      ja: "マリティモから約47万5000ユーロで完全移籍。2028年末までの3年契約。1月4日で32歳になる。Kリーグ2のMVP。",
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
          ja: "20%から引き上げた。エウレルを軸に攻撃を組み立てた監督が退任し、YouTubeの移籍噂番組を掲示板がまとめた投稿では、Kリーグ1の大田と全北が獲得を狙っているという。2028年までの契約と、バルディビア獲得をエウレルの後釜ではなく相棒として伝えた12月15日の報道があるため、これ以上は上げない。",
        },
      },
      {
        date: "2026-12-16",
        probability: 25,
        note: {
          en: "Down from 30. A second Sports Chosun exclusive in two days (Lima) again builds the new attack around Euller, which reads like the club's own plan. The \"he wants to stay\" talk is still only a forum comment, and the Daejeon likes are still there, so not back to 20.",
          pt: "Cai de 30. Um segundo exclusivo do Sports Chosun em dois dias (Lima) de novo monta o novo ataque em torno de Euller, o que parece o plano do próprio clube. A conversa de que \"ele quer ficar\" ainda é só um comentário de fórum, e as curtidas no Daejeon continuam, então não volta a 20.",
          ko: "30%에서 내렸다. 이틀 사이 두 번째 스포츠조선 단독(리마) 역시 에울레르를 중심으로 새 공격진을 그렸고, 구단의 계획으로 읽힌다. 잔류를 원한다는 이야기는 아직 커뮤니티 댓글뿐이고 대전 게시물 '좋아요'도 그대로라 20%까지 되돌리지는 않았다.",
          ja: "30%から引き下げた。2日間で2本目となるスポーツ朝鮮の独占記事（リマ）も新しい攻撃陣をエウレル中心に描いており、クラブ自身の構想と読める。「残留を望んでいる」という話はまだ掲示板のコメントにすぎず、大田の投稿への「いいね」も残っているため、20%には戻さない。",
        },
      },
      {
        date: "2026-12-23",
        probability: 15,
        note: {
          en: "Down from 25, below the frozen 20. On December 23 a YouTube rumour show was relayed on FM Korea as saying Euller will stay, and Daejeon fans wrote that their club's pursuit had failed and it was looking for a replacement. The two claims point the same way and come from opposite sides, but neither is in the press and the club has said nothing, so not lower.",
          pt: "Cai de 25, abaixo dos 20 congelados. Em 23 de dezembro um programa de rumores no YouTube foi reproduzido no FM Korea dizendo que Euller fica, e torcedores do Daejeon escreveram que o clube desistiu e procura um substituto. As duas versões apontam na mesma direção e vêm de lados opostos, mas nenhuma saiu na imprensa e o clube não disse nada, então não cai mais.",
          ko: "25%에서 내려 동결 수치 20%보다 낮췄다. 12월 23일 FM코리아에 에울레르가 잔류한다는 유튜브 이적설 방송 내용이 올라왔고, 대전 팬들은 구단이 영입에 실패해 대체 선수를 찾는다고 적었다. 서로 다른 쪽에서 같은 방향을 가리키지만 언론 보도도 구단 발표도 없어 더 내리지는 않았다.",
          ja: "25%から引き下げ、凍結値の20%を下回った。12月23日、エウレルが残留するというYouTubeの移籍噂番組の内容がFMコリアに転載され、大田のファンはクラブが獲得に失敗して代わりの選手を探していると書き込んだ。反対側から出た2つの話が同じ方向を指しているが、どちらも報道はなく、クラブも何も発表していないため、これ以上は下げない。",
        },
      },
      {
        date: "2026-12-28",
        probability: 12,
        note: {
          en: "Down from 15. A second rumour show (summarised on FM Korea, December 28) says Seoul will keep him and he will stay, and that Daejeon have given up. The same show correctly called Kim Joo-sung's move a day before it was announced. Still no press report, so not lower.",
          pt: "Cai de 15. Um segundo programa de rumores (resumido no FM Korea em 28 de dezembro) diz que o Seoul vai mantê-lo, que ele fica e que o Daejeon desistiu. O mesmo programa acertou a chegada de Kim Joo-sung um dia antes do anúncio. Ainda sem notícia na imprensa, então não cai mais.",
          ko: "15%에서 내렸다. 두 번째 이적설 방송(12월 28일 FM코리아 정리)이 서울 이랜드는 그를 잡고 선수도 남으며 대전은 포기했다고 전했다. 같은 방송은 김주성 영입을 발표 하루 전에 맞혔다. 언론 보도는 아직 없어 더 내리지는 않았다.",
          ja: "15%から引き下げた。2本目の移籍噂番組（12月28日にFMコリアで要約）は、ソウルイーランドが引き留めて本人も残留し、大田は諦めたと伝えた。同じ番組はキム・ジュソンの移籍を発表の1日前に言い当てている。報道はまだないため、これ以上は下げない。",
        },
      },
    ],
  },
  { slug: "park-jae-yong", name: { en: "Park Jae-yong", ko: "박재용", ja: "パク・ジェヨン" }, group: "fw", contract: { en: "Permanent from Jeonbuk, January 2026. End of 2028 per a data site only. Best XI.", pt: "Contratado em definitivo ao Jeonbuk em janeiro de 2026. Fim de 2028 segundo um site de dados apenas. Seleção do campeonato.", ko: "2026년 1월 전북에서 완전 이적했다. 2028년 말 만료라는 정보는 데이터 사이트에만 있다. 베스트11.", ja: "2026年1月に全北から完全移籍。2028年末までという情報はデータサイトにしかない。ベストイレブン。" }, contractTier: "database" },
  { slug: "alan-carius", name: { en: "Alan Cariús", ko: "까리우스", ja: "カリウス" }, group: "fw", contract: { en: "Unclear. One data site says his deal ended on December 31, 2026; an English blog said he re-signed last winter, citing only a data site.", pt: "Incerto. Um site de dados diz que o contrato termina em 31 de dezembro de 2026; um blog em inglês disse que ele renovou no último inverno, citando só um site de dados.", ko: "불확실하다. 한 데이터 사이트는 2026년 12월 31일 만료로, 영어 블로그는 지난겨울 재계약했다고 적었는데 근거는 데이터 사이트뿐이다.", ja: "不明確。あるデータサイトは2026年12月31日で契約満了としている。英語のブログは昨冬に契約を更新したと書いたが、根拠はデータサイトだけだ。" }, contractTier: "database" },
  { slug: "ahn-joo-wan", name: { en: "Ahn Joo-wan", ko: "안주완", ja: "アン・ジュワン" }, group: "fw", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "lee-ju-hyeok", name: { en: "Lee Ju-hyeok", ko: "이주혁", ja: "イ・ジュヒョク" }, group: "fw", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kang-hyeon-je", name: { en: "Kang Hyeon-je", ko: "강현제", ja: "カン・ヒョンジェ" }, group: "fw", contract: { en: "Joined December 2025. Length not public.", pt: "Chegou em dezembro de 2025. Duração não divulgada.", ko: "2025년 12월 합류했다. 계약 기간은 비공개다.", ja: "2025年12月に加入。契約期間は非公表。" }, contractTier: "press" },
  { slug: "kim-hyun", name: { en: "Kim Hyun", ko: "김현", ja: "キム・ヒョン" }, group: "fw", contract: { en: "Free transfer from Suwon Samsung, January 2026. Length not public. Aged 33.", pt: "Chegou sem custo do Suwon Samsung em janeiro de 2026. Duração não divulgada. Tem 33 anos.", ko: "2026년 1월 수원 삼성에서 자유계약으로 합류했다. 계약 기간은 비공개다. 33세.", ja: "2026年1月に水原三星から自由契約で加入。契約期間は非公表。33歳。" }, contractTier: "press" },
  { slug: "gabriel-santos", name: { en: "Gabriel Santos", ko: "가브리엘", ja: "ガブリエウ" }, group: "fw", contract: { en: "Joined from Chungbuk Cheongju in July 2025. One data site lists June 30, 2027, which would make this window the last chance of a fee.", pt: "Chegou do Chungbuk Cheongju em julho de 2025. Um site de dados aponta 30 de junho de 2027, o que faria desta janela a última chance de receber por ele.", ko: "2025년 7월 충북청주에서 합류했다. 한 데이터 사이트는 2027년 6월 30일 만료로 적었다. 사실이라면 이적료를 받을 마지막 기회가 이번 겨울이다.", ja: "2025年7月に忠北清州から加入。あるデータサイトは2027年6月30日までと記載しており、事実なら移籍金を得られるのはこの冬が最後になる。" }, contractTier: "database" },
  { slug: "park-sun-woo", name: { en: "Park Sun-woo", ko: "박선우", ja: "パク・ソヌ" }, group: "fw", contract: UNKNOWN, contractTier: "unknown" },
  { slug: "kim-woo-bin", name: { en: "Kim Woo-bin", ko: "김우빈", ja: "キム・ウビン" }, group: "fw", contract: { en: "Joined January 2026. Length not public.", pt: "Chegou em janeiro de 2026. Duração não divulgada.", ko: "2026년 1월 합류했다. 계약 기간은 비공개다.", ja: "2026年1月に加入。契約期間は非公表。" }, contractTier: "press" },
  { slug: "hong-seok-jun", name: { en: "Hong Seok-jun", ko: "홍석준", ja: "ホン・ソクジュン" }, group: "fw", contract: { en: "Arrived from Chungbuk Cheongju in the August 2026 Geraldes trade. Length not public.", pt: "Chegou do Chungbuk Cheongju na troca com Geraldes em agosto de 2026. Duração não divulgada.", ko: "2026년 8월 제랄데스 트레이드로 충북청주에서 왔다. 계약 기간은 비공개다.", ja: "2026年8月のジェラウデスとのトレードで忠北清州から加入。契約期間は非公表。" }, contractTier: "press" },

  // ---- Away on military service (not forecast: already out of the 2027 squad) ----
  { slug: "byeon-gyeong-jun", name: { en: "Byeon Gyeong-jun", ko: "변경준", ja: "ピョン・ギョンジュン" }, group: "away", contract: txt("At Gimcheon Sangmu since August 2026; due back in February 2028.", "No Gimcheon Sangmu desde agosto de 2026; volta em fevereiro de 2028.", "2026년 8월 김천 상무에 입대했다. 2028년 2월 복귀 예정이다.", "2026年8月から金泉尚武に在籍。2028年2月に復帰予定。"), contractTier: "database" },
  { slug: "jeong-jae-min", name: { en: "Jeong Jae-min", ko: "정재민", ja: "チョン・ジェミン" }, group: "away", contract: txt("At Gimcheon Sangmu since November 2025; due back in May or June 2027 (sources differ), a mid-season return.", "No Gimcheon Sangmu desde novembro de 2025; volta em maio ou junho de 2027 (as fontes divergem), no meio da temporada.", "2025년 11월 김천 상무에 입대했다. 2027년 5월 또는 6월(자료마다 다르다) 시즌 중 복귀 예정이다.", "2025年11月から金泉尚武に在籍。2027年5月か6月（資料によって異なる）、シーズン途中に復帰予定。"), contractTier: "press" },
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
      ja: "昇格すれば残留、できなければ「Kリーグ1の企業クラブ」へ移るという投稿。光州戦のキックオフ前に書き込まれ、根拠は「知り合いの代理人」とだけある。",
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
      ja: "蔚山行きの噂。ファン掲示板で繰り返され、冷笑も浴びた。報道の形跡はない。",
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
      ja: "エウレルが移籍噂のページに載ったとファンが不満を書き込んだ。噂の中身は確認できない。",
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
      ja: "契約は2026年12月31日で満了し、この冬にフリーになる。",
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
      ja: "契約は2027年6月30日まで。",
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
      ja: "契約は2028年12月31日まで。",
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
      ja: "2026年夏の移籍市場で全南ドラゴンズへ移籍する。",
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
        ja: "移籍市場が閉じた時点でガブリエウはソウルイーランドに残っており、光州との第2戦に先発した。",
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
      ja: "オスマルとキム・オギュが2年の契約延長にサインした。",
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
        ja: "誤訳だった。韓国語の原文は「2년 연속」、つまり2年連続の契約更新と書いているだけで、期間には触れていない。2人とも2027年までの契約とみなす。",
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
      ja: "「リュ・ジェムン」が約30万2000ドルで全北からソウルイーランドへ移籍した。",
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
        ja: "パク・ジェヨンの全北からの移籍と日付も金額も同じ。名前を取り違えた記録で、別の補強ではない。",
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
      ja: "2027年5月16日に金泉尚武を除隊する（ナムウィキは6月14日としている）。",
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
      ja: "大田ハナシチズンと全北が獲得を争っているという投稿。ブラジル時代からエウレルを知るベニートという人物が、直接獲得を求めたとしている。",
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
      ja: "この冬に退団する見込みという投稿。同じ投稿はキム・オギュとオスマルが契約を更新するとも書いているが、こちらは既に公式発表済みだ。",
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
      ja: "2028年まで契約が残っているが、この冬に退団する見込みという投稿。",
    },
    source: "Ruliweb K League board, user summary of the 뽈리TV YouTube rumour show",
    url: "https://bbs.ruliweb.com/userboard/board/700155/read/55836",
    tier: "forum",
    status: "open",
  },
  {
    id: "r14",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)", ja: "バルディビア（獲得候補、全南から）" },
    date: "2026-11-18",
    claim: {
      en: "Re-signing talks with Jeonnam Dragons have stalled, so their captain is likely to become a free agent when his contract ends with 2026.",
      pt: "As negociações de renovação com o Jeonnam Dragons travaram, e o capitão deve ficar livre quando o contrato acabar, no fim de 2026.",
      ko: "전남 드래곤즈와 재계약 협상이 난항을 겪어 2026시즌으로 계약이 끝나는 주장이 FA 시장에 나올 가능성이 크다는 보도.",
      ja: "全南ドラゴンズとの契約更新交渉が難航しており、2026年で契約が切れる主将はフリーになる可能性が高いという報道。",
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
        ja: "全南の最終戦後、「この試合が最後」と別れのあいさつをした。",
      },
      url: "https://sports.news.nate.com/view/20261130n30197",
    },
  },
  {
    id: "r15",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)", ja: "バルディビア（獲得候補、全南から）" },
    date: "2026-12-14",
    claim: {
      en: "Three clubs went after him and two are still in the running. Seoul E-Land are not named.",
      pt: "Três clubes foram atrás dele e dois seguem na disputa. O Seoul E-Land não é citado.",
      ko: "세 팀이 영입에 나섰고 두 팀이 남았다는 글. 서울 이랜드는 거론되지 않았다.",
      ja: "3クラブが獲得に動き、2クラブが争いに残っているという投稿。ソウルイーランドの名前はない。",
    },
    source: "Ruliweb K League board, user summary of the 뽈리TV YouTube rumour show",
    url: "https://bbs.ruliweb.com/userboard/board/700155/read/55836",
    tier: "forum",
    status: "open",
  },
  {
    id: "r16",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)", ja: "バルディビア（獲得候補、全南から）" },
    date: "2026-12-15",
    claim: {
      en: "Exclusive: Seoul E-Land, having missed promotion, sign Valdivia to play alongside Euller. Seen only as a headline reposted to a forum; the article itself could not be opened from here.",
      pt: "Exclusivo: o Seoul E-Land, depois de não subir, contrata Valdivia para jogar ao lado de Euller. Visto só como manchete repostada num fórum; não foi possível abrir a matéria.",
      ko: "단독: 승격에 실패한 서울 이랜드가 발디비아를 영입해 에울레르와 호흡을 맞추게 한다는 보도. 커뮤니티에 옮겨진 제목으로만 확인했고 기사 본문은 열리지 않았다.",
      ja: "独占：昇格を逃したソウルイーランドがバルディビアを獲得し、エウレルと組ませるという報道。掲示板に転載された見出しでしか確認できず、記事本文は開けなかった。",
    },
    source: "Naver Sports (outlet 076, Sports Chosun), via a Ruliweb repost",
    url: "https://m.sports.naver.com/kfootball/article/076/0004475250",
    tier: "press",
    status: "open",
  },
  {
    id: "r22",
    subject: "euller",
    date: "2026-12-15",
    claim: {
      en: "Euller has been liking many of Daejeon Hana Citizen's recent social media posts. A signal, not a claim: players like posts for all sorts of reasons, and likes can be removed. No Daejeon post about Euller, and no press report of the move, could be found.",
      pt: "Euller tem curtido muitos posts recentes do Daejeon Hana Citizen nas redes sociais. Um sinal, não uma afirmação: jogadores curtem posts por vários motivos, e curtidas podem ser desfeitas. Não encontramos post do Daejeon sobre Euller nem notícia da transferência na imprensa.",
      ko: "에울레르가 대전 하나 시티즌의 최근 SNS 게시물에 '좋아요'를 여러 번 눌렀다. 주장이 아니라 신호다. 선수는 여러 이유로 '좋아요'를 누르고, 취소할 수도 있다. 대전 구단이 에울레르를 언급한 게시물이나 이적 보도는 찾지 못했다.",
      ja: "エウレルが大田ハナシチズンの最近のSNS投稿に何度も「いいね」を押している。主張ではなく兆候にすぎない。選手はさまざまな理由で「いいね」を押すし、取り消すこともできる。エウレルに触れた大田の投稿も、移籍を伝える報道も見つからなかった。",
    },
    source: "Seen by this site's editor on social media (not independently checked)",
    tier: "forum",
    status: "open",
  },
  {
    id: "r17",
    subject: "kim-do-gyun",
    date: "2026-12-15",
    claim: {
      en: "Successor: the club will focus on appointing a new head coach, with a foreign coach discussed as the first priority.",
      pt: "Sucessor: o clube vai se concentrar na escolha do novo técnico, e um estrangeiro é a prioridade em discussão.",
      ko: "후임: 구단은 새 감독 선임에 집중하며 외국인 감독을 최우선으로 거론하고 있다.",
      ja: "後任：クラブは新監督の選定に集中し、外国人監督を最優先に検討しているという。",
    },
    source: "Sports Chosun (via FM Korea)",
    url: "https://www.fmkorea.com/10658669597",
    tier: "press",
    status: "confirmed",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "Seoul E-Land appointed a foreign coach, Japan's Toda Mitsuhiro, on December 30.",
        pt: "O Seoul E-Land contratou um técnico estrangeiro, o japonês Toda Mitsuhiro, em 30 de dezembro.",
        ko: "서울 이랜드는 12월 30일 외국인 감독인 일본의 도다 미츠히로를 선임했다.",
        ja: "ソウルイーランドは12月30日、外国人監督として日本の戸田光洋を招へいした。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r18",
    subject: "kim-do-gyun",
    date: "2026-12-15",
    claim: {
      en: "Successor: Seoul E-Land put foreign coaches first and are also considering a Japanese coach. Time before winter camp is the main constraint.",
      pt: "Sucessor: o Seoul E-Land prioriza estrangeiros e também considera um técnico japonês. O pouco tempo até a pré-temporada é o principal obstáculo.",
      ko: "후임: 서울 이랜드는 외국인 감독을 최우선으로 두고 일본인 감독도 고려 중이다. 동계 전지훈련까지 시간이 부족한 것이 변수다.",
      ja: "後任：ソウルイーランドは外国人監督を最優先にしつつ、日本人監督も検討している。冬季キャンプまでの時間が足りないことが最大の制約だ。",
    },
    source: "Sports Chosun (via FM Korea)",
    url: "https://www.fmkorea.com/10659013152",
    tier: "press",
    status: "confirmed",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "Both halves came true: the club appointed Japan's Toda Mitsuhiro on December 30, before the January 6 camp.",
        pt: "As duas partes se confirmaram: o clube contratou o japonês Toda Mitsuhiro em 30 de dezembro, antes da pré-temporada de 6 de janeiro.",
        ko: "두 내용 모두 맞았다. 구단은 1월 6일 전지훈련 전인 12월 30일 일본인 도다 미츠히로를 선임했다.",
        ja: "どちらも的中した。クラブは1月6日のキャンプ開始を前に、12月30日に日本の戸田光洋を招へいした。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r19",
    subject: "kim-do-gyun",
    date: "2026-12-15",
    claim: {
      en: "Successor: Rui Quinta, Chungbuk Cheongju's Portuguese coach in 2026, as the likely foreign candidate because he already knows K League 2.",
      pt: "Sucessor: Rui Quinta, técnico português do Chungbuk Cheongju em 2026, como provável candidato estrangeiro por já conhecer a K League 2.",
      ko: "후임: 2026시즌 충북청주를 맡은 포르투갈 출신 루이 퀸타 감독이 K리그2를 잘 아는 만큼 유력한 외국인 후보라는 글.",
      ja: "後任：2026年に忠北清州を率いたポルトガル人のルイ・キンタ監督が、Kリーグ2をよく知る有力な外国人候補だという投稿。",
    },
    source: "FM Korea, domestic football board (fan post)",
    url: "https://www.fmkorea.com/10658698206",
    tier: "forum",
    status: "debunked",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "Quinta was appointed by Busan on December 29; Seoul E-Land chose Toda Mitsuhiro.",
        pt: "Quinta foi contratado pelo Busan em 29 de dezembro; o Seoul E-Land escolheu Toda Mitsuhiro.",
        ko: "퀸타는 12월 29일 부산 감독이 됐고, 서울 이랜드는 도다 미츠히로를 택했다.",
        ja: "キンタは12月29日に釜山の監督に就任し、ソウルイーランドは戸田光洋を選んだ。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r20",
    subject: "kim-do-gyun",
    date: "2026-12-15",
    claim: {
      en: "Successor: the Japanese candidate could be Watanabe Susumu, Ulsan HD's tactical coach (a one-word guess in reply to the Japanese-coach report).",
      pt: "Sucessor: o candidato japonês poderia ser Susumu Watanabe, auxiliar tático do Ulsan HD (um palpite de uma palavra em resposta à notícia).",
      ko: "후임: 일본인 후보는 울산 HD 와타나베 스스무 전술코치일 수 있다는 댓글(일본인 감독 보도에 달린 한 단어 추측).",
      ja: "後任：日本人候補は蔚山HDの戦術コーチ、渡邉晋ではないかというコメント（日本人監督の報道に付いた一言の推測）。",
    },
    source: "FM Korea, domestic football board (fan comment)",
    url: "https://www.fmkorea.com/10659030158",
    tier: "forum",
    status: "debunked",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "The Japanese coach was Toda Mitsuhiro, not Watanabe.",
        pt: "O técnico japonês foi Toda Mitsuhiro, não Watanabe.",
        ko: "일본인 감독은 와타나베가 아니라 도다 미츠히로였다.",
        ja: "日本人監督は渡邉晋ではなく戸田光洋だった。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r21",
    subject: "euller",
    date: "2026-12-15",
    claim: {
      en: "Euller \"seems to be going to Daejeon\", according to something the poster saw on FM Korea.",
      pt: "Euller \"parece estar indo para o Daejeon\", segundo algo que o autor viu no FM Korea.",
      ko: "에울레르가 대전으로 가는 것 같다는 글. 근거는 에펨코리아에서 봤다는 것뿐이다.",
      ja: "エウレルは「大田に行くらしい」という投稿。根拠は投稿者がFMコリアで見たという話だけだ。",
    },
    source: "DC Inside, Seoul E-Land gallery (anonymous post)",
    url: "https://gall.dcinside.com/mgallery/board/view/?id=sefc&no=4178",
    tier: "forum",
    status: "open",
  },
  {
    id: "r23",
    subject: "euller",
    date: "2026-12-16",
    claim: {
      en: "Rumoured to be staying at Seoul E-Land. One line in a comment under a forum repost of the Lima exclusive; no source given.",
      pt: "Rumor de que fica no Seoul E-Land. Uma linha num comentário sob a repostagem do exclusivo sobre Lima num fórum; sem fonte.",
      ko: "서울 이랜드에 잔류한다는 루머가 있다는 댓글. 리마 단독 기사를 옮긴 커뮤니티 글에 달린 한 줄이고 근거는 없다.",
      ja: "ソウルイーランドに残留するという噂。リマの独占記事を転載した掲示板の投稿に付いた1行のコメントで、出典はない。",
    },
    source: "Ruliweb sports board (comment by the reposter)",
    url: "https://bbs.ruliweb.com/sports/board/300276/read/3838135",
    tier: "forum",
    status: "open",
  },
  {
    id: "r24",
    subject: "lima",
    subjectName: { en: "Lima (incoming, from Ansan)", pt: "Lima (possível reforço, do Ansan)", ko: "리마 (영입 대상, 안산)", ja: "リマ（獲得候補、安山から）" },
    date: "2026-12-16",
    claim: {
      en: "Exclusive: Seoul E-Land sign Lima, the Brazilian forward who has \"finished adapting\" to K League 2, to form a \"formidable attack\" with Euller and Valdivia. Seen only as a headline reposted to a forum; the article could not be opened from here.",
      pt: "Exclusivo: o Seoul E-Land contrata Lima, atacante brasileiro já \"adaptado\" à K League 2, para formar um \"ataque poderoso\" com Euller e Valdivia. Visto só como manchete repostada num fórum; não foi possível abrir a matéria.",
      ko: "단독: 서울 이랜드가 K리그2 적응을 마친 브라질 출신 공격수 리마를 영입해 에울레르, 발디비아와 막강 공격진을 꾸린다는 보도. 커뮤니티에 옮겨진 제목으로만 확인했고 본문은 열리지 않았다.",
      ja: "独占：ソウルイーランドがKリーグ2に「適応済み」のブラジル人FWリマを獲得し、エウレル、バルディビアと「強力な攻撃陣」を組むという報道。掲示板に転載された見出しでしか確認できず、記事本文は開けなかった。",
    },
    source: "Naver Sports (outlet 076, Sports Chosun), via a Ruliweb repost",
    url: "https://m.sports.naver.com/kfootball/article/076/0004475573",
    tier: "press",
    status: "open",
  },
  {
    id: "r25",
    subject: "kim-do-gyun",
    date: "2026-12-17",
    claim: {
      en: "Successor: a riddle naming no one, with three clues: promotion experience, 2002, and Japan. Readers solved it as Lee Min-sung (2002 World Cup squad, took Daejeon up in 2022, beat Japan in the 2026 Asian Games final). He has been out of work since that final, but no outlet links him to Seoul E-Land, and the poster gives no source.",
      pt: "Sucessor: um enigma sem nomes, com três pistas: experiência de acesso, 2002 e Japão. Os leitores concluíram que é Lee Min-sung (elenco da Copa de 2002, levou o Daejeon à elite em 2022, venceu o Japão na final dos Jogos Asiáticos de 2026). Ele está sem clube desde essa final, mas nenhum veículo o liga ao Seoul E-Land, e o autor não cita fonte.",
      ko: "후임: 이름 없이 '승격 경험, 2002, 일본' 세 가지 힌트만 단 글. 독자들은 이민성(2002 월드컵 멤버, 2022년 대전 승격, 2026 아시안게임 결승 일본전 승리)으로 풀었다. 그는 그 결승 이후 무직이지만 서울 이랜드와 연결한 보도는 없고, 글쓴이도 출처를 밝히지 않았다.",
      ja: "後任：名前を出さず、「昇格経験」「2002」「日本」という3つのヒントだけを示した謎かけの投稿。読者はイ・ミンソン（2002年W杯メンバー、2022年に大田を昇格に導き、2026年アジア大会決勝で日本に勝利）と読み解いた。その決勝以降はフリーの身だが、ソウルイーランドと結びつける報道はなく、投稿者も出典を示していない。",
    },
    source: "FM Korea, domestic football rumour tab (anonymous post)",
    url: "https://www.fmkorea.com/10664742679",
    tier: "forum",
    status: "debunked",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "The readers' answer, Lee Min-sung, was wrong; the club appointed Toda Mitsuhiro. The \"Japan\" clue fits the outcome better than the reading did.",
        pt: "A resposta dos leitores, Lee Min-sung, estava errada; o clube contratou Toda Mitsuhiro. A pista \"Japão\" combina mais com o resultado do que com a leitura.",
        ko: "독자들이 내놓은 답인 이민성은 틀렸다. 구단은 도다 미츠히로를 선임했다. '일본'이라는 힌트는 독자들의 풀이보다 실제 결과에 더 잘 맞는다.",
        ja: "読者の答えだったイ・ミンソンは外れ、クラブは戸田光洋を招へいした。「日本」というヒントのほうが、読み解きよりも結果に合っていた。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r26",
    subject: "gabriel-santos",
    date: "2026-12-16",
    claim: {
      en: "The club wants to move him on and has put him on the transfer list, but no club wants to buy him.",
      pt: "O clube quer negociá-lo e o colocou na lista de transferências, mas nenhum clube quer comprá-lo.",
      ko: "구단은 이적시키고 싶어 이적 명단에 올렸지만 사려는 구단이 없다는 글.",
      ja: "クラブは放出を望んで移籍リストに載せたが、獲得を望むクラブがないという投稿。",
    },
    source: "FM Korea, domestic football rumour tab (poster cites \"a friend of a friend at E-Land Sports\")",
    url: "https://www.fmkorea.com/10663573130",
    tier: "forum",
    status: "open",
  },
  {
    id: "r27",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)", ja: "バルディビア（獲得候補、全南から）" },
    date: "2026-12-17",
    claim: {
      en: "A second outlet writes that Seoul E-Land \"succeeded in signing\" Valdivia on a free transfer after his Jeonnam contract expired (52 goals and 36 assists in four seasons there). Still no club announcement.",
      pt: "Um segundo veículo escreve que o Seoul E-Land \"conseguiu contratar\" Valdivia sem custo após o fim do contrato com o Jeonnam (52 gols e 36 assistências em quatro temporadas). Ainda sem anúncio do clube.",
      ko: "두 번째 매체가 서울 이랜드가 전남과 계약이 끝난 발디비아(네 시즌 52골 36도움)를 이적료 없이 영입하는 데 성공했다고 썼다. 구단 공식 발표는 아직 없다.",
      ja: "2つ目のメディアが、全南との契約が満了したバルディビア（4シーズンで52ゴール36アシスト）をソウルイーランドが移籍金なしで「獲得に成功した」と報じた。クラブの公式発表はまだない。",
    },
    source: "Sports Seoul (Park Jun-beom), via Daum",
    url: "https://v.daum.net/v/20261217072853235",
    tier: "press",
    status: "open",
  },
  {
    id: "r28",
    subject: "euller",
    date: "2026-12-17",
    claim: {
      en: "Euller is drawing interest from K League 1 clubs. No club is named.",
      pt: "Euller desperta interesse de clubes da K League 1. Nenhum clube é citado.",
      ko: "에울레르가 K리그1 팀들의 관심을 받고 있다. 구단 이름은 나오지 않았다.",
      ja: "エウレルにKリーグ1のクラブが関心を示している。クラブ名は出ていない。",
    },
    source: "Sports Seoul (Park Jun-beom), via Daum",
    url: "https://v.daum.net/v/20261217072853235",
    tier: "press",
    status: "open",
  },
  {
    id: "r29",
    subject: "kim-do-gyun",
    date: "2026-12-16",
    claim: {
      en: "Successor: Seoul E-Land want a foreign coach but do not seem to have a shortlist yet. Kim Do-gyun's contract had an extension option that only promotion would have triggered.",
      pt: "Sucessor: o Seoul E-Land quer um técnico estrangeiro, mas não parece ter uma lista de nomes ainda. O contrato de Kim Do-gyun tinha opção de renovação que só o acesso acionaria.",
      ko: "후임: 서울 이랜드는 외국인 감독을 원하지만 아직 후보 리스트가 있는 것 같지는 않다. 김도균 감독 계약에는 승격 시에만 발동되는 연장 옵션이 있었다.",
      ja: "後任：ソウルイーランドは外国人監督を望んでいるが、まだ候補リストはないようだ。キム・ドギュン監督の契約には、昇格した場合にだけ発動する延長オプションがあった。",
    },
    source: "FourFourTwo Korea reporter Jung Ji-hoon on the 브버지 VAR channel, relayed by an FM Korea post",
    url: "https://www.fmkorea.com/10660931237",
    tier: "insider",
    status: "open",
  },
  {
    id: "r30",
    subject: "kim-do-gyun",
    date: "2026-12-15",
    claim: {
      en: "Successor: the candidate is a \"promotion specialist\". The post names no one; readers guessed Nam Ki-il, and two days later some re-read it as Lee Min-sung.",
      pt: "Sucessor: o candidato é um \"especialista em acesso\". O post não cita nomes; os leitores apostaram em Nam Ki-il, e dois dias depois alguns o releram como Lee Min-sung.",
      ko: "후임: 후보는 '승격 청부사'라는 글. 이름은 없다. 독자들은 남기일로 짐작했고, 이틀 뒤 일부는 이민성으로 다시 읽었다.",
      ja: "後任：候補は「昇格請負人」だという投稿。名前はない。読者はナム・ギイルと推測し、2日後には一部がイ・ミンソンと読み直した。",
    },
    source: "FM Korea, domestic football rumour tab (poster cites \"a friend of a friend at E-Land Sports\")",
    url: "https://www.fmkorea.com/10657864731",
    tier: "forum",
    status: "debunked",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "Toda Mitsuhiro has never been a manager, let alone won promotion; the guesses (Nam Ki-il, Lee Min-sung) were wrong.",
        pt: "Toda Mitsuhiro nunca foi técnico principal, muito menos conquistou acesso; os palpites (Nam Ki-il, Lee Min-sung) estavam errados.",
        ko: "도다 미츠히로는 감독 경력도 승격 경험도 없다. 독자들의 추측(남기일, 이민성)은 틀렸다.",
        ja: "戸田光洋は監督経験がなく、昇格請負人でもない。予想されていたナム・ギイルとイ・ミンソンも外れた。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r31",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)", ja: "バルディビア（獲得候補、全南から）" },
    date: "2026-12-24",
    claim: {
      en: "In an interview with the Brazilian outlet E&N, Valdivia says he has a two-year deal with a K League club and wants to play about five more years. He does not name the club.",
      pt: "Em entrevista ao veículo brasileiro E&N, Valdivia diz ter um contrato de dois anos com um clube da K League e quer jogar mais uns cinco anos. Ele não cita o clube.",
      ko: "발디비아가 브라질 매체 E&N 인터뷰에서 K리그 클럽과 2년 계약을 맺었고 5년 정도 더 뛰고 싶다고 말했다. 구단 이름은 밝히지 않았다.",
      ja: "ブラジルのメディアE&Nのインタビューで、バルディビアはKリーグのクラブと2年契約を結び、あと5年ほどプレーしたいと話した。クラブ名は明かしていない。",
    },
    source: "E&N (Brazil), as reported in Korean press via Nate",
    url: "https://sports.news.nate.com/view/20261224n06767",
    tier: "press",
    status: "open",
  },
  {
    id: "r32",
    subject: "valdivia",
    subjectName: { en: "Valdivia (incoming, from Jeonnam)", pt: "Valdivia (possível reforço, do Jeonnam)", ko: "발디비아 (영입 대상, 전남)", ja: "バルディビア（獲得候補、全南から）" },
    date: "2026-12-25",
    claim: {
      en: "ge (Globo) reports the contract terms: one year with Seoul E-Land, plus a second year if targets written into the contract are met. Still no club announcement.",
      pt: "O ge (Globo) informa os termos: um ano com o Seoul E-Land, mais um segundo ano se metas previstas em contrato forem cumpridas. Ainda sem anúncio do clube.",
      ko: "글로부 에스포르치(ge)가 계약 조건을 전했다. 서울 이랜드와 1년 계약에 계약서에 적힌 조건을 채우면 1년 연장된다. 구단 발표는 아직 없다.",
      ja: "ge（グローボ）が契約条件を報じた。ソウルイーランドとの1年契約で、契約書に定めた条件を満たせばもう1年延長される。クラブの発表はまだない。",
    },
    source: "ge (Globo Esporte), as reported by Best Eleven via Daum",
    url: "https://v.daum.net/v/20261225133230432",
    tier: "press",
    status: "open",
  },
  {
    id: "r33",
    subject: "euller",
    date: "2026-12-23",
    claim: {
      en: "Euller will stay at Seoul E-Land, per a YouTube rumour show relayed on FM Korea. The same day Daejeon fans wrote that their club had failed to sign him and was looking for a replacement.",
      pt: "Euller vai ficar no Seoul E-Land, segundo um programa de rumores no YouTube reproduzido no FM Korea. No mesmo dia torcedores do Daejeon escreveram que o clube não conseguiu contratá-lo e procura um substituto.",
      ko: "FM코리아에 올라온 유튜브 이적설 방송 내용에 따르면 에울레르는 서울 이랜드에 잔류한다. 같은 날 대전 팬들은 구단이 영입에 실패해 대체 선수를 찾고 있다고 적었다.",
      ja: "FMコリアに転載されたYouTubeの移籍噂番組によると、エウレルはソウルイーランドに残留する。同じ日、大田のファンはクラブが獲得に失敗して代わりの選手を探していると書き込んだ。",
    },
    source: "FM Korea domestic football board, relaying a YouTube rumour show",
    url: "https://www.fmkorea.com/10684751577",
    tier: "forum",
    status: "open",
  },
  {
    id: "r34",
    subject: "park-chang-hwan",
    date: "2026-12-23",
    claim: {
      en: "Park Chang-hwan is heading to Jeju SK, per a YouTube rumour show (the 썰호정 segment) relayed on FM Korea. Jeju fans in the thread link the fee to an expected sale of one of their own players.",
      pt: "Park Chang-hwan vai para o Jeju SK, segundo um programa de rumores no YouTube (o quadro 썰호정) reproduzido no FM Korea. Torcedores do Jeju no tópico ligam a taxa à venda esperada de um jogador do próprio clube.",
      ko: "FM코리아에 올라온 유튜브 이적설 방송(썰호정) 내용에 따르면 박창환이 제주 SK로 향한다. 댓글의 제주 팬들은 이적료를 자기 팀 선수 판매 대금과 연결했다.",
      ja: "FMコリアに転載されたYouTubeの移籍噂番組（썰호정のコーナー）によると、パク・チャンファンは済州SKへ向かう。スレッドの済州ファンは、移籍金を自クラブの選手の売却見込みと結びつけている。",
    },
    source: "FM Korea domestic football rumour tab, relaying a YouTube rumour show",
    url: "https://www.fmkorea.com/10684879709",
    tier: "forum",
    status: "open",
  },
  {
    id: "r35",
    subject: "kim-do-gyun",
    date: "2026-12-23",
    claim: {
      en: "Successor: Seoul E-Land and Busan are both said to be looking for a foreign coach. Separately, Goal Korea reports on December 24 that Busan are negotiating with Rui Quinta, one of the names on our list.",
      pt: "Sucessor: Seoul E-Land e Busan estariam procurando um técnico estrangeiro. À parte, o Goal Coreia informa em 24 de dezembro que o Busan negocia com Rui Quinta, um dos nomes da nossa lista.",
      ko: "후임: 서울 이랜드와 부산 아이파크 모두 외국인 감독을 물색 중이라고 전해졌다. 별도로 골닷컴은 12월 24일 부산이 우리 후보 명단에 있는 루이 퀸타 감독과 협상 중이라고 보도했다.",
      ja: "後任：ソウルイーランドと釜山がともに外国人監督を探しているという。これとは別に、Goal韓国版は12月24日、釜山が当サイトの候補リストにあるルイ・キンタ監督と交渉中だと報じた。",
    },
    source: "Seoul Economic Daily (Dec 26) and other press round-ups; Goal Korea (Dec 24) on Busan",
    url: "https://v.daum.net/v/20261226063203493",
    tier: "press",
    status: "confirmed",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "Both clubs hired foreign coaches: Busan appointed Quinta on December 29, Seoul E-Land Toda Mitsuhiro on December 30.",
        pt: "Os dois clubes contrataram estrangeiros: o Busan anunciou Quinta em 29 de dezembro, o Seoul E-Land anunciou Toda Mitsuhiro em 30 de dezembro.",
        ko: "두 구단 모두 외국인 감독을 뽑았다. 부산은 12월 29일 퀸타를, 서울 이랜드는 12월 30일 도다 미츠히로를 선임했다.",
        ja: "両クラブとも外国人監督を選んだ。釜山は12月29日にキンタ、ソウルイーランドは12月30日に戸田光洋の就任を発表した。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r36",
    subject: "kim-do-gyun",
    date: "2026-12-28",
    claim: {
      en: "Successor: Seoul E-Land have chosen Kyoto Sanga coach Toda Mitsuhiro, 49, and are settling details; \"appointment is likely\". He would be the first Japanese head coach in K League history. Club staff interviewed several Japanese candidates in Japan.",
      pt: "Sucessor: o Seoul E-Land escolheu Toda Mitsuhiro, 49 anos, auxiliar do Kyoto Sanga, e acerta os detalhes; \"a contratação é provável\". Seria o primeiro técnico japonês da história da K League. Dirigentes entrevistaram vários candidatos japoneses no Japão.",
      ko: "후임: 서울 이랜드가 교토 상가 코치 도다 미츠히로(49)를 낙점하고 세부 사항을 조율 중이며 선임이 유력하다. K리그 최초의 일본인 감독이 된다. 구단 관계자들이 일본에서 일본인 후보 여러 명을 면접했다.",
      ja: "後任：ソウルイーランドは京都サンガのコーチ、戸田光洋（49）に絞り、細部を詰めている。「就任が有力」だという。実現すればKリーグ史上初の日本人監督となる。クラブ関係者は日本で複数の日本人候補と面談した。",
    },
    source: "Sports Chosun (Park Chan-jun, Lee Hyun-seok), exclusive, via Daum",
    url: "https://v.daum.net/v/20261228150027548",
    tier: "press",
    status: "confirmed",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "Official on December 30: Toda Mitsuhiro is the club's ninth head coach, with Sakoi Shinya as assistant.",
        pt: "Oficial em 30 de dezembro: Toda Mitsuhiro é o nono técnico do clube, com Sakoi Shinya como auxiliar.",
        ko: "12월 30일 공식 발표. 도다 미츠히로가 제9대 감독이 됐고 사코이 신야 코치가 함께한다.",
        ja: "12月30日に正式発表。戸田光洋がクラブ第9代監督に就任し、迫井深也がコーチとして支える。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r37",
    subject: "kim-do-gyun",
    date: "2026-12-29",
    claim: {
      en: "Successor: Toda Mitsuhiro will take the Seoul E-Land job; Kyoto, who still had him under contract, agreed to release him. His first job as a manager.",
      pt: "Sucessor: Toda Mitsuhiro vai assumir o Seoul E-Land; o Kyoto, com quem ainda tinha contrato, concordou em liberá-lo. Seu primeiro trabalho como técnico principal.",
      ko: "후임: 도다 미츠히로가 서울 이랜드 감독을 맡는다. 계약이 남아 있던 교토도 합의해 그를 보내기로 했다. 그의 첫 감독직이다.",
      ja: "後任：戸田光洋がソウルイーランドの監督に就任する。契約が残っていた京都も送り出すことで合意した。自身初の監督就任となる。",
    },
    source: "Sponichi (Japan), via Yahoo Japan",
    url: "https://news.yahoo.co.jp/articles/e6b7d3d95d7e2a0fd6456e7eb14dbafcaccebb9b",
    tier: "press",
    status: "confirmed",
    resolution: {
      date: "2026-12-30",
      note: {
        en: "Official on December 30: Toda Mitsuhiro is the club's ninth head coach, with Sakoi Shinya as assistant.",
        pt: "Oficial em 30 de dezembro: Toda Mitsuhiro é o nono técnico do clube, com Sakoi Shinya como auxiliar.",
        ko: "12월 30일 공식 발표. 도다 미츠히로가 제9대 감독이 됐고 사코이 신야 코치가 함께한다.",
        ja: "12月30日に正式発表。戸田光洋がクラブ第9代監督に就任し、迫井深也がコーチとして支える。",
      },
      url: "https://v.daum.net/v/20261230121253365",
    },
  },
  {
    id: "r38",
    subject: "euller",
    date: "2026-12-28",
    claim: {
      en: "Seoul E-Land intend to keep Euller and he intends to stay; Daejeon tried hard but have given up.",
      pt: "O Seoul E-Land quer manter Euller e ele quer ficar; o Daejeon se esforçou, mas desistiu.",
      ko: "서울 이랜드는 에울레르를 잡으려 하고 선수도 남으려 한다. 대전은 공을 들였지만 포기했다.",
      ja: "ソウルイーランドはエウレルを引き留める方針で、本人も残留を望んでいる。大田は熱心に動いたが断念した。",
    },
    source: "FM Korea, summary of the 뽈리K YouTube rumour show",
    url: "https://www.fmkorea.com/10698293659",
    tier: "forum",
    status: "open",
  },
  {
    id: "r39",
    subject: "park-chang-hwan",
    date: "2026-12-28",
    claim: {
      en: "Jeju's signing of Park Chang-hwan is imminent via his release clause; personal terms are agreed.",
      pt: "A contratação de Park Chang-hwan pelo Jeju é iminente, via multa rescisória; os termos pessoais estão acertados.",
      ko: "제주의 박창환 영입이 임박했다. 바이아웃 조항을 통한 이적이고 개인 협상은 끝났다.",
      ja: "済州がバイアウト条項を使ってパク・チャンファンを獲得するのは間近で、個人条件は合意済み。",
    },
    source: "FM Korea, summary of the 뽈리K YouTube rumour show",
    url: "https://www.fmkorea.com/10698293659",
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

export const LAST_CHECKED = "2026-12-30";
