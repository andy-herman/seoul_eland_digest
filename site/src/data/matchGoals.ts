// Goals in every Seoul E-Land match of 2026, for the scoresheet at the top of
// each match report. Read from the published match reports in
// src/content/digests (the same text the page carries), so the panel cannot
// say anything the report does not. `min` is left out where the report gives
// no minute; `assist` only where the report names the pass that made the goal.
// Rounds 35 to 38 are the playoff semi-final, final and the two promotion legs.
//
// Format: [team, minute, scorer, assist, kind]
//   team    "S" Seoul E-Land, "O" opponent (an own goal by a Seoul player is "O")
//   minute  "18", "45+2", "93" (extra time), or "" when not reported
//   scorer  name as the report spells it; "" when the report does not name one
//   kind    "pen" penalty, "fk" direct free kick, "og" own goal, "" otherwise
export type GoalKind = "" | "pen" | "fk" | "og";
export type GoalRow = [team: "S" | "O", min: string, scorer: string, assist?: string, kind?: GoalKind];

export const matchGoals: Record<number, GoalRow[]> = {
  1: [["S", "18", "Park Jae-yong", "Gabriel"], ["O", "", "Park Hyun-bin"], ["O", "", "Kang Hyun-muk", "Lee Jun-jae"]],
  2: [["S", "", "", "", "og"]],
  3: [["S", "", "Park Jae-yong", "Euller"], ["O", "", "Kim Min-hyuk"], ["S", "", "John Iredale", "Euller"], ["O", "", "Kim Chan"], ["O", "", "Baek Ga-on"]],
  4: [],
  5: [["S", "14", "Kang Hyeon-je", "Kim Oh-kyu"], ["O", "", "Kim Joo-gong"], ["S", "", "John Iredale", "Kang Hyeon-je"], ["S", "90+", "Baek Ji-woong"]],
  6: [["S", "16", "Lee Ju-hyeok", "Oh In-pyo"], ["S", "", "Osmar", "Park Jae-yong"], ["S", "66", "Park Jae-yong", "Park Chang-hwan"]],
  7: [["O", "25", "Yoo Jae-jun"], ["S", "", "Baek Ji-woong", "Osmar"], ["S", "", "Byun Kyung-jun", "Euller"], ["S", "", "Byun Kyung-jun", "Oh In-pyo"]],
  8: [["S", "", "", "", "og"], ["S", "72", "Byun Kyung-jun", "Park Jae-yong"]],
  9: [["O", "22", "Plana", "", "pen"], ["O", "75", "Demetrius", "Plana"], ["S", "80", "Park Jae-yong", "Byun Kyung-jun"]],
  10: [["S", "14", "Park Chang-hwan", "Kang Hyeon-je"], ["O", "38", "Luan", "Djauma"], ["S", "86", "Euller", "", "pen"]],
  11: [["O", "", "Kim Jong-min"], ["O", "", "", "", "pen"], ["O", "", ""]],
  12: [["O", "", "Choi Chi-woong", "Shin Jin-ho"], ["S", "", "Euller", "Park Chang-hwan"], ["O", "", "Seok Hyun-jun"], ["S", "", "Baek Ji-woong"]],
  13: [["S", "23", "Park Jae-yong"], ["S", "35", "Euller", "", "fk"], ["O", "", "Kim Min-jae"], ["S", "84", "Park Chang-hwan"]],
  14: [["S", "88", "Alan Carius"]],
  15: [["S", "33", "Kim Hyun"], ["O", "62", "Lee Jong-eon"], ["O", "90+", ""]],
  16: [["S", "72", "Park Jae-yong"], ["S", "79", "Euller"], ["O", "85", "Seong Ho-young", "Lee Seung-jae"], ["S", "90+7", "Oh In-pyo"]],
  18: [["O", "45+", "Baek Ji-woong", "", "og"], ["S", "", "Euller", "Park Jae-yong"], ["S", "", "Oh In-pyo", "Lee Ju-hyeok"], ["O", "90+4", "Frizzo", "", "pen"]],
  19: [["O", "13", "Bruno Lamas", "Lee Ji-hoon"], ["S", "16", "Alan Carius", "Bae Seo-jun"], ["S", "", "Osmar", "Alan Carius"], ["S", "", "Ahn Joo-wan", "Park Chang-hwan"], ["S", "", "Park Jae-yong", "Alan Carius"], ["O", "", "Toungara", "Bruno Lamas"], ["O", "90+2", "Lee Sang-jun", "Lee Kyu-min"]],
  20: [["O", "52", "Cristian Renato"], ["S", "72", "Baek Ji-woong"], ["S", "", "Park Jae-yong", "Byun Kyung-jun"]],
  21: [],
  22: [["O", "", "Machop Chol", "Cho Ji-hun"], ["S", "14", "Euller"], ["S", "", "Euller", "", "fk"], ["S", "", "Euller", "", "pen"]],
  23: [["O", "", "Lee Je-ho"], ["S", "59", "Park Jae-yong"]],
  24: [["O", "60", "Jeon Min-gyu"], ["S", "83", "Gabriel", "Yoon Seok-ju"]],
  25: [["S", "45", "Ahn Joo-wan", "Euller"], ["S", "90+", "Ahn Joo-wan", "Osmar"]],
  26: [["O", "9", "Dubickas", "Kim Min-woo"]],
  27: [["S", "29", "Cho Jun-hyun", "Baek Ji-woong"], ["O", "42", "Deckers", "Cesinha"], ["S", "51", "Park Jae-yong", "Baek Ji-woong"]],
  28: [["S", "66", "Euller", "Kim Hyun"]],
  29: [["O", "20", "Woo Je-uk"], ["S", "24", "Park Jae-yong", "Oh In-pyo"], ["S", "28", "Alan Carius", "Park Jae-yong"], ["S", "52", "Euller"], ["S", "60", "Son Hyuk-chan", "Alan Carius"], ["O", "64", "Lee Seung-jae", "Seong Ho-young"], ["S", "85", "Euller", "", "fk"], ["S", "90", "Kim Hyun", "Park Chang-hwan"]],
  31: [["O", "24", "Yoo Dong-gyu", "Gabriel"], ["O", "38", "Gabriel"], ["S", "45+", "Osmar", "Euller"], ["O", "52", "Gabriel", "", "pen"], ["S", "66", "Cho Jun-hyun"], ["O", "90+10", "Vitinho"]],
  32: [["O", "15", "Jeong Ji-yong"], ["S", "42", "Euller", "", "pen"], ["S", "52", "Euller", "", "pen"], ["S", "72", "Park Jae-yong"], ["O", "85", "Ronan", "Valdivia"]],
  33: [["S", "74", "Euller", "Alan Carius"], ["O", "86", "Caio", "", "og"]],
  34: [["S", "31", "Kim Hyun", "Ahn Joo-wan"], ["S", "68", "Kim Hyun", "Son Hyuk-chan"]],
  35: [["O", "11", "Kim Jin-hyuk", "Ahn Hyun-beom"], ["S", "23", "Park Jae-yong", "Euller"]],
  36: [["O", "18", "Seraphim", "Ko Jae-hyun"], ["O", "66", "Ko Jae-hyun", "Seraphim"]],
  37: [["S", "20", "Lee Ju-hyeok"], ["O", "90+3", "Baek Ji-woong", "", "og"]],
  38: [["S", "61", "Seo Jin-seok", "Osmar"], ["O", "90+2", "Baek Ji-woong", "", "og"], ["O", "93", "John Iredale", "Bah Loua"]],
};

/** Korean display names for everyone in the table above (Korean press spellings). */
export const goalNamesKo: Record<string, string> = {
  "Park Jae-yong": "박재용", Gabriel: "가브리엘", Euller: "에울레르", "John Iredale": "아이데일", "Kang Hyeon-je": "강현제",
  "Kim Oh-kyu": "김오규", "Baek Ji-woong": "백지웅", "Lee Ju-hyeok": "이주혁", "Oh In-pyo": "오인표", Osmar: "오스마르",
  "Park Chang-hwan": "박창환", "Byun Kyung-jun": "변경준", "Alan Carius": "까리우스", "Kim Hyun": "김현", "Bae Seo-jun": "배서준",
  "Ahn Joo-wan": "안주완", "Yoon Seok-ju": "윤석주", "Cho Jun-hyun": "조준현", "Son Hyuk-chan": "손혁찬", Caio: "카이오",
  "Seo Jin-seok": "서진석",
  "Park Hyun-bin": "박현빈", "Kang Hyun-muk": "강현묵", "Lee Jun-jae": "이준재", "Kim Min-hyuk": "김민혁", "Kim Chan": "김찬",
  "Baek Ga-on": "백가온", "Kim Joo-gong": "김주공", "Yoo Jae-jun": "유재준", Plana: "플라나", Demetrius: "데메트리우스",
  Luan: "루안", Djauma: "디자우마", "Kim Jong-min": "김종민", "Choi Chi-woong": "최치웅", "Shin Jin-ho": "신진호",
  "Seok Hyun-jun": "석현준", "Kim Min-jae": "김민재", "Lee Jong-eon": "이종언", "Seong Ho-young": "성호영", "Lee Seung-jae": "이승재",
  Frizzo: "프리조", "Bruno Lamas": "라마스", "Lee Ji-hoon": "이지훈", Toungara: "뚠가라", "Lee Sang-jun": "이상준",
  "Lee Kyu-min": "이규민", "Cristian Renato": "헤나투", "Machop Chol": "마촙 촐", "Cho Ji-hun": "조지훈", "Lee Je-ho": "이제호",
  "Jeon Min-gyu": "전민규", Dubickas: "두비츠카스", "Kim Min-woo": "김민우", Deckers: "데커스", Cesinha: "세징야",
  "Woo Je-uk": "우제욱", "Yoo Dong-gyu": "유동규", Vitinho: "비티뉴", "Jeong Ji-yong": "정지용", Ronan: "호난",
  Valdivia: "발디비아", "Kim Jin-hyuk": "김진혁", "Ahn Hyun-beom": "안현범", Seraphim: "세라핌", "Ko Jae-hyun": "고재현",
  "Bah Loua": "바 루아",
};

/** Minute as a number for ordering and plotting ("45+2" -> 45.2, "90+" -> 90.5). */
export function minuteValue(min: string): number | undefined {
  const m = /^(\d+)(?:\+(\d*))?$/.exec(min);
  if (!m) return undefined;
  return Number(m[1]) + (m[2] === undefined ? 0 : m[2] === "" ? 0.5 : Math.min(Number(m[2]), 15) / 30);
}
