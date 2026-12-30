export const ENGLISH_PLAYER_NAMES: Record<string, string> = {
  민성준: "Min Sung-jun",
  박재환: "Park Jae-hwan",
  강민재: "Kang Min-jae",
  박진영: "Park Jin-young",
  오스마르: "Osmar",
  백지웅: "Baek Ji-woong",
  에울레르: "Euller",
  김현: "Kim Hyun",
  아이데일: "John Iredale",
  까리우스: "Alan Cariús",
  변경준: "Byeon Gyeong-jun",
  오인표: "Oh In-pyo",
  강현제: "Kang Hyeon-je",
  강영석: "Kang Young-seok",
  박재용: "Park Jae-yong",
  최랑: "Choi Rang",
  엄예훈: "Eom Ye-hun",
  김주환: "Kim Joo-hwan",
  김오규: "Kim Oh-kyu",
  서진석: "Seo Jin-seok",
  조준현: "Cho Jun-hyun",
  배서준: "Bae Seo-jun",
  윤석주: "Yoon Seok-ju",
  양승민: "Yang Seung-min",
  박선우: "Park Sun-woo",
  정연원: "Jeong Yeon-won",
  김현우: "Kim Hyun-woo",
  박창환: "Park Chang-hwan",
  황재윤: "Hwang Jae-yun",
  손혁찬: "Son Hyuk-chan",
  이주혁: "Lee Ju-hyeok",
  안주완: "Ahn Joo-wan",
  김태산: "Kim Tae-san",
  배진우: "Bae Jin-woo",
  제랄데스: "Francisco Geraldes",
  가브리엘: "Gabriel Santos",
  김우빈: "Kim Woo-bin",
  카이오: "Caio Marcelo",
  홍석준: "Hong Seok-jun",
  김민규: "Kim Min-kyu",
};

const ENGLISH_NATIONALITIES: Record<string, string> = {
  대한민국: "South Korea",
  스페인: "Spain",
  브라질: "Brazil",
  호주: "Australia",
  포르투갈: "Portugal",
};

const ENGLISH_POSITIONS: Record<string, string> = {
  GK: "Goalkeeper",
  DF: "Defender",
  MF: "Midfielder",
  FW: "Forward",
  AM: "Attacker",
  OT: "Staff",
};

export function getEnglishPlayerName(koreanName: string) {
  return ENGLISH_PLAYER_NAMES[koreanName] ?? koreanName;
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getPlayerSlug(koreanName: string) {
  return slugify(getEnglishPlayerName(koreanName));
}

export function getEnglishNationality(nationality: string | null) {
  if (!nationality) {
    return "—";
  }

  return ENGLISH_NATIONALITIES[nationality] ?? nationality;
}

export function getEnglishPosition(position: string | null) {
  if (!position) {
    return "Player";
  }

  return ENGLISH_POSITIONS[position] ?? position;
}

// Portuguese labels for the /pt/ squad page. Position terms match the ones
// the Season Review hub already uses.
const PORTUGUESE_NATIONALITIES: Record<string, string> = {
  대한민국: "Coreia do Sul",
  스페인: "Espanha",
  브라질: "Brasil",
  호주: "Austrália",
  포르투갈: "Portugal",
};

const PORTUGUESE_POSITIONS: Record<string, string> = {
  GK: "Goleiro",
  DF: "Defensor",
  MF: "Meio-campista",
  FW: "Atacante",
  AM: "Atacante",
  OT: "Comissão técnica",
};

export function getPortugueseNationality(nationality: string | null) {
  if (!nationality) {
    return "-";
  }

  return PORTUGUESE_NATIONALITIES[nationality] ?? nationality;
}

export function getPortuguesePosition(position: string | null) {
  if (!position) {
    return "Jogador";
  }

  return PORTUGUESE_POSITIONS[position] ?? position;
}

const KOREAN_POSITIONS: Record<string, string> = {
  GK: "골키퍼",
  DF: "수비수",
  MF: "미드필더",
  FW: "공격수",
  AM: "공격수",
  OT: "코칭스태프",
};

export function getKoreanNationality(nationality: string | null) {
  return nationality || "-";
}

export function getKoreanPosition(position: string | null) {
  if (!position) {
    return "선수";
  }

  return KOREAN_POSITIONS[position] ?? position;
}

const KOREAN_PLAYER_NAMES_BY_ENGLISH = Object.fromEntries(
  Object.entries(ENGLISH_PLAYER_NAMES).map(([ko, en]) => [en, ko]),
) as Record<string, string>;

const KOREAN_PLAYER_NAME_ALIASES: Record<string, string> = {
  "Alan Carius": "까리우스",
  "Alan Cariús": "까리우스",
  Carius: "까리우스",
  Euller: "에울레르",
  Osmar: "오스마르",
  Gabriel: "가브리엘",
  "Gabriel Santos": "가브리엘",
  Caio: "카이오",
  "Caio Marcelo": "카이오",
  "Francisco Geraldes": "제랄데스",
  Geraldes: "제랄데스",
  "John Iredale": "아이데일",
  Iredale: "아이데일",
  "Byun Kyung-jun": "변경준",
  "Byeon Gyeong-jun": "변경준",
  "Yun Seok-ju": "윤석주",
  "Yoon Seok-ju": "윤석주",
  "Jo Jun-hyun": "조준현",
  "Cho Jun-hyun": "조준현",
  "Lee Ju-hyuk": "이주혁",
  "Lee Ju-hyeok": "이주혁",
};

export function koreanPlayerName(englishName: string) {
  return KOREAN_PLAYER_NAME_ALIASES[englishName] ?? KOREAN_PLAYER_NAMES_BY_ENGLISH[englishName] ?? englishName;
}

// Japanese edition: Korean players in katakana with a middle dot, foreign
// players by the short name Korean and Japanese media use. Keep in step with
// prompts/japanese_glossary.json.
const JAPANESE_PLAYER_NAMES_BY_KOREAN: Record<string, string> = {
  민성준: "ミン・ソンジュン",
  박재환: "パク・ジェファン",
  강민재: "カン・ミンジェ",
  박진영: "パク・ジニョン",
  오스마르: "オスマル",
  백지웅: "ペク・ジウン",
  에울레르: "エウレル",
  김현: "キム・ヒョン",
  아이데일: "アイルデール",
  까리우스: "カリウス",
  변경준: "ピョン・ギョンジュン",
  오인표: "オ・インピョ",
  강현제: "カン・ヒョンジェ",
  강영석: "カン・ヨンソク",
  박재용: "パク・ジェヨン",
  최랑: "チェ・ラン",
  엄예훈: "オム・イェフン",
  김주환: "キム・ジュファン",
  김오규: "キム・オギュ",
  서진석: "ソ・ジンソク",
  조준현: "チョ・ジュンヒョン",
  배서준: "ペ・ソジュン",
  윤석주: "ユン・ソクジュ",
  양승민: "ヤン・スンミン",
  박선우: "パク・ソヌ",
  정연원: "チョン・ヨンウォン",
  김현우: "キム・ヒョヌ",
  박창환: "パク・チャンファン",
  황재윤: "ファン・ジェユン",
  손혁찬: "ソン・ヒョクチャン",
  이주혁: "イ・ジュヒョク",
  안주완: "アン・ジュワン",
  김태산: "キム・テサン",
  배진우: "ペ・ジヌ",
  제랄데스: "ジェラウデス",
  가브리엘: "ガブリエウ",
  김우빈: "キム・ウビン",
  카이오: "カイオ",
  홍석준: "ホン・ソクジュン",
  김민규: "キム・ミンギュ",
};

/** Japanese display name for a player, from the English or the Korean name. */
export function japanesePlayerName(name: string) {
  return JAPANESE_PLAYER_NAMES_BY_KOREAN[koreanPlayerName(name)] ?? JAPANESE_PLAYER_NAMES_BY_KOREAN[name] ?? name;
}

const JAPANESE_POSITIONS: Record<string, string> = {
  GK: "GK",
  DF: "DF",
  MF: "MF",
  FW: "FW",
  AM: "FW",
  OT: "コーチングスタッフ",
};

const JAPANESE_NATIONALITIES: Record<string, string> = {
  대한민국: "韓国",
  스페인: "スペイン",
  브라질: "ブラジル",
  호주: "オーストラリア",
  포르투갈: "ポルトガル",
};

export function getJapaneseNationality(nationality: string | null) {
  if (!nationality) return "-";
  return JAPANESE_NATIONALITIES[nationality] ?? nationality;
}

export function getJapanesePosition(position: string | null) {
  if (!position) return "選手";
  return JAPANESE_POSITIONS[position] ?? position;
}
