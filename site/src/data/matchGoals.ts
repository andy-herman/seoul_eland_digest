// Goals in every Seoul E-Land match of 2026, for the scoresheet at the top of
// each match report. Scorer, minute, assist and own goals come from the
// K League match centre (kleague.com match.do / matchInfo.do events, fetched
// 16 Dec 2026); "pen" and "fk" come from our own match reports, which the
// league events do not mark. Rounds 35 and 36 are the playoff semi-final and
// final, 37 and 38 the promotion-relegation legs.
//
// Format: [team, minute, scorer, assist, kind]
//   team    "S" Seoul E-Land, "O" opponent (an own goal by a Seoul player is "O")
//   minute  "18", "45+2", "93" (extra time)
//   scorer  English spelling as our reports use it
//   kind    "pen" penalty, "fk" direct free kick, "og" own goal, "" otherwise
export type GoalKind = "" | "pen" | "fk" | "og";
export type GoalRow = [team: "S" | "O", min: string, scorer: string, assist?: string, kind?: GoalKind];

export const matchGoals: Record<number, GoalRow[]> = {
  1: [["S", "19", "Park Jae-yong", "Gabriel"], ["O", "41", "Park Hyun-bin", "Ilyuchenko"], ["O", "73", "Kang Hyun-muk", "Lee Geon-hee"]],
  2: [["S", "43", "Lee Chan-dong", "", "og"]],
  3: [["S", "45+1", "Park Jae-yong", "Euller"], ["O", "61", "Kim Min-hyuk", "Cristian Renato"], ["S", "67", "John Iredale", "Euller"], ["O", "77", "Kim Chan", "Gabriel"], ["O", "90+2", "Baek Ga-on", "Cristian Renato"]],
  4: [],
  5: [["S", "14", "Kang Hyeon-je", "Kim Oh-kyu"], ["O", "22", "Kim Joo-gong", "Kim Dae-woo"], ["S", "29", "John Iredale", "Kang Hyeon-je"], ["S", "90+10", "Baek Ji-woong"]],
  6: [["S", "16", "Lee Ju-hyeok", "Oh In-pyo"], ["S", "49", "Osmar", "Park Jae-yong"], ["S", "66", "Park Jae-yong", "Park Chang-hwan"]],
  7: [["O", "19", "Yoo Jae-jun"], ["S", "42", "Baek Ji-woong", "Osmar"], ["S", "79", "Byun Kyung-jun", "Euller"], ["S", "84", "Byun Kyung-jun", "Oh In-pyo"]],
  8: [["S", "60", "Im Ji-min", "", "og"], ["S", "72", "Byun Kyung-jun", "Park Jae-yong"]],
  9: [["O", "21", "Plana", "", "pen"], ["O", "79", "Demetrius", "Plana"], ["S", "85", "Park Jae-yong", "Byun Kyung-jun"]],
  10: [["S", "14", "Park Chang-hwan", "Kang Hyeon-je"], ["O", "39", "Luan", "Djauma"], ["S", "86", "Euller", "", "pen"]],
  11: [["O", "29", "Kim Jong-min", "Son Jun-ho"], ["O", "59", "Kim Jong-min", "Kim Ju-sung"], ["O", "71", "Kim Jong-min"]],
  12: [["O", "12", "Choi Chi-woong", "Kim Han-gil"], ["S", "67", "Euller", "Park Chang-hwan"], ["O", "90+3", "Seok Hyun-jun", "Kim Bo-seop"], ["S", "90+9", "Baek Ji-woong", "Euller"]],
  13: [["S", "23", "Park Jae-yong"], ["S", "35", "Euller", "", "fk"], ["O", "62", "Kim Min-jae", "Yoon Min-ho"], ["S", "84", "Park Chang-hwan", "Oh In-pyo"]],
  14: [["S", "88", "Alan Carius"]],
  15: [["S", "33", "Kim Hyun"], ["O", "85", "Lee Jong-eon"], ["O", "90+1", "Ménder García", "Bandeira"]],
  16: [["S", "73", "Park Jae-yong"], ["S", "80", "Euller", "Park Jae-yong"], ["O", "85", "Seong Ho-young", "Lee Seung-jae"], ["S", "90+8", "Oh In-pyo"]],
  18: [["O", "45+1", "Baek Ji-woong", "", "og"], ["S", "52", "Euller", "Park Jae-yong"], ["S", "55", "Oh In-pyo", "Lee Ju-hyeok"], ["O", "90+4", "Frizzo", "", "pen"]],
  19: [["O", "13", "Bruno Lamas", "Lee Ji-hoon"], ["S", "17", "Alan Carius", "Bae Seo-jun"], ["S", "56", "Osmar", "Alan Carius"], ["S", "64", "Ahn Joo-wan", "Park Chang-hwan"], ["S", "73", "Park Jae-yong", "Alan Carius"], ["O", "85", "Toungara", "Bruno Lamas"], ["O", "90+2", "Lee Sang-jun", "Park Chang-woo"]],
  20: [["O", "52", "Cristian Renato", "Gabriel"], ["S", "72", "Baek Ji-woong"], ["S", "84", "Park Jae-yong", "Byun Kyung-jun"]],
  21: [],
  22: [["O", "6", "Machop Chol", "Lima"], ["S", "14", "Euller", "Oh In-pyo"], ["S", "59", "Euller", "", "fk"], ["S", "67", "Euller", "", "pen"]],
  23: [["O", "46", "Lee Je-ho"], ["S", "59", "Park Jae-yong"]],
  24: [["O", "60", "Jeon Min-gyu"], ["S", "83", "Gabriel", "Yoon Seok-ju"]],
  25: [["S", "45", "Ahn Joo-wan", "Euller"], ["S", "45+4", "Ahn Joo-wan", "Osmar"]],
  26: [["O", "9", "Dubickas", "Kim Min-woo"]],
  27: [["S", "29", "Cho Jun-hyun"], ["O", "42", "Deckers", "Cesinha"], ["S", "51", "Park Jae-yong", "Baek Ji-woong"]],
  28: [["S", "66", "Euller", "Kim Hyun"]],
  29: [["O", "20", "Woo Je-uk", "Seong Ho-young"], ["S", "24", "Park Jae-yong", "Oh In-pyo"], ["S", "28", "Alan Carius", "Park Jae-yong"], ["S", "52", "Euller", "Baek Ji-woong"], ["S", "60", "Son Hyuk-chan", "Alan Carius"], ["O", "64", "Lee Seung-jae", "Seong Ho-young"], ["S", "85", "Euller", "", "fk"], ["S", "90", "Kim Hyun", "Park Chang-hwan"]],
  31: [["O", "24", "Yoo Dong-gyu", "Gabriel"], ["O", "38", "Gabriel"], ["S", "45+1", "Osmar", "Euller"], ["O", "52", "Gabriel", "", "pen"], ["S", "66", "Cho Jun-hyun", "Park Jae-yong"], ["O", "90+10", "Vitinho", "Lee Kyu-dong"]],
  32: [["O", "15", "Jeong Ji-yong"], ["S", "42", "Euller", "", "pen"], ["S", "52", "Euller", "", "pen"], ["S", "72", "Park Jae-yong"], ["O", "85", "Ronan", "Valdivia"]],
  33: [["S", "74", "Euller", "Alan Carius"], ["O", "86", "Caio", "", "og"]],
  34: [["S", "31", "Kim Hyun", "Ahn Joo-wan"], ["S", "68", "Kim Hyun", "Son Hyuk-chan"]],
  35: [["O", "11", "Kim Jin-hyuk", "Ahn Hyun-beom"], ["S", "23", "Park Jae-yong", "Euller"]],
  36: [["O", "18", "Seraphim", "Ko Jae-hyun"], ["O", "66", "Ko Jae-hyun", "Seraphim"]],
  37: [["S", "20", "Lee Ju-hyeok"], ["O", "45+3", "Baek Ji-woong", "", "og"]],
  38: [["S", "61", "Seo Jin-seok", "Osmar"], ["O", "90+2", "Van Grunsven", "João Pedro"], ["O", "93", "John Iredale", "Bah Loua"]],
};

/** Korean display names for everyone in the table above (Korean press spellings). */
export const goalNamesKo: Record<string, string> = {
  "Ahn Hyun-beom": "안현범", "Ahn Joo-wan": "안주완", "Alan Carius": "까리우스", "Bae Seo-jun": "배서준", "Baek Ga-on": "백가온",
  "Baek Ji-woong": "백지웅", "Bah Loua": "바 루아", Bandeira: "반데이라", "Bruno Lamas": "라마스", "Byun Kyung-jun": "변경준",
  Caio: "카이오", Cesinha: "세징야", "Cho Jun-hyun": "조준현", "Choi Chi-woong": "최치웅", "Cristian Renato": "헤나투",
  Deckers: "데커스", Demetrius: "데메트리우스", Djauma: "디자우마", Dubickas: "두비츠카스", Euller: "에울레르", Frizzo: "프리조",
  Gabriel: "가브리엘", Ilyuchenko: "일류첸코", "Im Ji-min": "임지민", "Jeon Min-gyu": "전민규", "Jeong Ji-yong": "정지용",
  "John Iredale": "아이데일", "João Pedro": "주앙 페드로", "Kang Hyeon-je": "강현제", "Kang Hyun-muk": "강현묵", "Kim Bo-seop": "김보섭",
  "Kim Chan": "김찬", "Kim Dae-woo": "김대우", "Kim Han-gil": "김한길", "Kim Hyun": "김현", "Kim Jin-hyuk": "김진혁",
  "Kim Jong-min": "김종민", "Kim Joo-gong": "김주공", "Kim Ju-sung": "김주성", "Kim Min-hyuk": "김민혁", "Kim Min-jae": "김민재",
  "Kim Min-woo": "김민우", "Kim Oh-kyu": "김오규", "Ko Jae-hyun": "고재현", "Lee Chan-dong": "이찬동", "Lee Geon-hee": "이건희",
  "Lee Je-ho": "이제호", "Lee Ji-hoon": "이지훈", "Lee Jong-eon": "이종언", "Lee Ju-hyeok": "이주혁", "Lee Kyu-dong": "이규동",
  "Lee Sang-jun": "이상준", "Lee Seung-jae": "이승재", Lima: "리마", Luan: "루안", "Machop Chol": "마촙 촐",
  "Ménder García": "가르시아", "Oh In-pyo": "오인표", Osmar: "오스마르", "Park Chang-hwan": "박창환", "Park Chang-woo": "박창우",
  "Park Hyun-bin": "박현빈", "Park Jae-yong": "박재용", Plana: "플라나", Ronan: "호난", "Seo Jin-seok": "서진석",
  "Seok Hyun-jun": "석현준", "Seong Ho-young": "성호영", Seraphim: "세라핌", "Son Hyuk-chan": "손혁찬", "Son Jun-ho": "손준호",
  Toungara: "뚠가라", Valdivia: "발디비아", "Van Grunsven": "반 흐룬스벤", Vitinho: "비티뉴", "Woo Je-uk": "우제욱",
  "Yoo Dong-gyu": "유동규", "Yoo Jae-jun": "유재준", "Yoon Min-ho": "윤민호", "Yoon Seok-ju": "윤석주",
};

/** Japanese display names for everyone in the table above (prompts/japanese_glossary.json forms). */
export const goalNamesJa: Record<string, string> = {
  "Ahn Hyun-beom": "アン・ヒョンボム", "Ahn Joo-wan": "アン・ジュワン", "Alan Carius": "カリウス", "Bae Seo-jun": "ペ・ソジュン", "Baek Ga-on": "ペク・ガオン",
  "Baek Ji-woong": "ペク・ジウン", "Bah Loua": "バ・ルア", Bandeira: "バンデイラ", "Bruno Lamas": "ブルーノ・ラマス", "Byun Kyung-jun": "ピョン・ギョンジュン",
  Caio: "カイオ", Cesinha: "セシーニャ", "Cho Jun-hyun": "チョ・ジュンヒョン", "Choi Chi-woong": "チェ・チウン", "Cristian Renato": "クリスティアン・レナト",
  Deckers: "デッカース", Demetrius: "デメトリウス", Djauma: "ジザウマ", Dubickas: "ドゥビツカス", Euller: "エウレル",
  Frizzo: "フリッゾ", Gabriel: "ガブリエウ", Ilyuchenko: "イリュチェンコ", "Im Ji-min": "イム・ジミン", "Jeon Min-gyu": "チョン・ミンギュ",
  "Jeong Ji-yong": "チョン・ジヨン", "John Iredale": "アイルデール", "João Pedro": "ジョアン・ペドロ", "Kang Hyeon-je": "カン・ヒョンジェ", "Kang Hyun-muk": "カン・ヒョンムク",
  "Kim Bo-seop": "キム・ボソプ", "Kim Chan": "キム・チャン", "Kim Dae-woo": "キム・デウ", "Kim Han-gil": "キム・ハンギル", "Kim Hyun": "キム・ヒョン",
  "Kim Jin-hyuk": "キム・ジンヒョク", "Kim Jong-min": "キム・ジョンミン", "Kim Joo-gong": "キム・ジュゴン", "Kim Ju-sung": "キム・ジュソン", "Kim Min-hyuk": "キム・ミンヒョク",
  "Kim Min-jae": "キム・ミンジェ", "Kim Min-woo": "キム・ミヌ", "Kim Oh-kyu": "キム・オギュ", "Ko Jae-hyun": "コ・ジェヒョン", "Lee Chan-dong": "イ・チャンドン",
  "Lee Geon-hee": "イ・ゴニ", "Lee Je-ho": "イ・ジェホ", "Lee Ji-hoon": "イ・ジフン", "Lee Jong-eon": "イ・ジョンオン", "Lee Ju-hyeok": "イ・ジュヒョク",
  "Lee Kyu-dong": "イ・ギュドン", "Lee Sang-jun": "イ・サンジュン", "Lee Seung-jae": "イ・スンジェ", Lima: "リマ", Luan: "ルアン",
  "Machop Chol": "マチョプ・チョル", "Ménder García": "メンデル・ガルシア", "Oh In-pyo": "オ・インピョ", Osmar: "オスマル", "Park Chang-hwan": "パク・チャンファン",
  "Park Chang-woo": "パク・チャンウ", "Park Hyun-bin": "パク・ヒョンビン", "Park Jae-yong": "パク・ジェヨン", Plana: "プラナ", Ronan: "ホナン",
  "Seo Jin-seok": "ソ・ジンソク", "Seok Hyun-jun": "ソク・ヒョンジュン", "Seong Ho-young": "ソン・ホヨン", Seraphim: "セラフィン", "Son Hyuk-chan": "ソン・ヒョクチャン",
  "Son Jun-ho": "ソン・ジュンホ", Toungara: "トゥンガラ", Valdivia: "バルディビア", "Van Grunsven": "ファン・フルンスフェン", Vitinho: "ヴィチーニョ",
  "Woo Je-uk": "ウ・ジェウク", "Yoo Dong-gyu": "ユ・ドンギュ", "Yoo Jae-jun": "ユ・ジェジュン", "Yoon Min-ho": "ユン・ミノ", "Yoon Seok-ju": "ユン・ソクジュ",
};

/** Minute as a number for ordering and plotting ("45+2" -> 45.2, "90+" -> 90.5). */
export function minuteValue(min: string): number | undefined {
  const m = /^(\d+)(?:\+(\d*))?$/.exec(min);
  if (!m) return undefined;
  return Number(m[1]) + (m[2] === undefined ? 0 : m[2] === "" ? 0.5 : Math.min(Number(m[2]), 15) / 30);
}
