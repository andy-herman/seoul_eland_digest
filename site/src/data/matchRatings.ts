// Official K League player ratings (10-point scale), Man of the Match and team
// stats for every Seoul E-Land match of 2026, from the K League match centre
// (kleague.com match.do and matchRecord.do, fetched 16 Dec 2026). Only Seoul
// players who played are listed, highest rating first. Rounds 35 to 38 are the
// playoff semi-final, final and the two promotion-relegation legs.
//
// stats: [Seoul, opponent] for possession %, shots, shots on target, corners.
export type RatingTeam = "S" | "O";
export interface MatchRatings {
  mom?: [team: RatingTeam, name: string];
  seoul: [name: string, rating: number][];
  stats: { possession: [number, number]; shots: [number, number]; onTarget: [number, number]; corners: [number, number] };
}

export const matchRatings: Record<number, MatchRatings> = {
  1: {
    mom: ["O", "Park Hyun-bin"], stats: { possession: [42, 58], shots: [11, 13], onTarget: [5, 4], corners: [4, 2] },
    seoul: [["Park Jae-yong", 7.4], ["Euller", 7.2], ["Gabriel", 7.0], ["Park Chang-hwan", 6.8], ["Min Sung-jun", 6.6], ["Oh In-pyo", 6.6], ["Kim Joo-hwan", 6.6], ["Cho Jun-hyun", 6.6], ["Park Jin-young", 6.4], ["Baek Ji-woong", 6.4], ["Kim Hyun", 6.4], ["Kim Oh-kyu", 6.4], ["John Iredale", 6.2], ["Kim Hyun-woo", 6.2], ["Bae Seo-jun", 6.0], ["Lee Ju-hyeok", 6.0]],
  },
  2: {
    mom: ["S", "Euller"], stats: { possession: [47, 53], shots: [12, 8], onTarget: [5, 2], corners: [3, 3] },
    seoul: [["Euller", 7.8], ["Oh In-pyo", 7.4], ["Park Jae-yong", 7.4], ["Park Chang-hwan", 7.4], ["Park Jin-young", 7.2], ["Kim Oh-kyu", 7.2], ["Min Sung-jun", 7.0], ["Gabriel", 7.0], ["Osmar", 6.8], ["Kim Hyun", 6.8], ["Cho Jun-hyun", 6.8], ["Baek Ji-woong", 6.6], ["Choi Rang", 6.6], ["Kim Hyun-woo", 6.6], ["Lee Ju-hyeok", 6.4], ["Park Jae-hwan", 6.2]],
  },
  3: {
    mom: ["O", "Gabriel"], stats: { possession: [48, 52], shots: [13, 13], onTarget: [3, 3], corners: [3, 6] },
    seoul: [["Euller", 7.8], ["Park Jae-yong", 7.6], ["Cho Jun-hyun", 7.2], ["Gabriel", 7.2], ["John Iredale", 6.8], ["Oh In-pyo", 6.8], ["Park Jin-young", 6.6], ["Park Chang-hwan", 6.6], ["Park Jae-hwan", 6.4], ["Kim Oh-kyu", 6.4], ["Baek Ji-woong", 6.2], ["Bae Jin-woo", 6.2], ["Min Sung-jun", 6.0], ["Kim Hyun", 6.0], ["Jeong Yeon-won", 6.0], ["Kim Hyun-woo", 6.0]],
  },
  4: {
    mom: ["O", "Toungara"], stats: { possession: [51, 49], shots: [8, 19], onTarget: [1, 2], corners: [7, 5] },
    seoul: [["Gabriel", 7.2], ["Park Chang-hwan", 7.0], ["Oh In-pyo", 6.8], ["Park Jae-yong", 6.8], ["Kim Oh-kyu", 6.8], ["Min Sung-jun", 6.6], ["Euller", 6.6], ["Kim Hyun", 6.6], ["Seo Jin-seok", 6.6], ["Cho Jun-hyun", 6.6], ["Ahn Joo-wan", 6.6], ["Bae Jin-woo", 6.4], ["Bae Seo-jun", 6.2], ["Park Jin-young", 6.0], ["Baek Ji-woong", 6.0], ["Lee Ju-hyeok", 6.0]],
  },
  5: {
    mom: ["S", "Kang Hyeon-je"], stats: { possession: [36, 64], shots: [13, 20], onTarget: [7, 4], corners: [4, 4] },
    seoul: [["Kang Hyeon-je", 7.6], ["Baek Ji-woong", 7.4], ["Park Jae-hwan", 7.2], ["John Iredale", 7.2], ["Kim Oh-kyu", 7.2], ["Oh In-pyo", 7.0], ["Park Chang-hwan", 7.0], ["Min Sung-jun", 6.8], ["Park Jae-yong", 6.8], ["Seo Jin-seok", 6.8], ["Son Hyuk-chan", 6.8], ["Gabriel", 6.8], ["Kang Min-jae", 6.6], ["Kim Hyun", 6.6], ["Kim Joo-hwan", 6.6], ["Ahn Joo-wan", 6.6]],
  },
  6: {
    mom: ["S", "Park Chang-hwan"], stats: { possession: [42, 58], shots: [18, 8], onTarget: [7, 1], corners: [4, 6] },
    seoul: [["Park Chang-hwan", 8.8], ["Min Sung-jun", 8.6], ["Kim Oh-kyu", 8.4], ["Osmar", 8.2], ["Park Jae-yong", 8.2], ["Seo Jin-seok", 8.2], ["Lee Ju-hyeok", 8.2], ["Oh In-pyo", 8.0], ["Euller", 7.8], ["Kang Hyeon-je", 7.8], ["Son Hyuk-chan", 7.8], ["Gabriel", 7.8], ["Park Jin-young", 7.6], ["Kim Hyun", 7.6], ["Cho Jun-hyun", 7.6], ["Park Jae-hwan", 7.0], ["Baek Ji-woong", 6.8]],
  },
  7: {
    mom: ["S", "Byun Kyung-jun"], stats: { possession: [58, 42], shots: [16, 8], onTarget: [7, 1], corners: [10, 3] },
    seoul: [["Byun Kyung-jun", 8.0], ["Euller", 7.6], ["Oh In-pyo", 7.4], ["Osmar", 7.2], ["Park Chang-hwan", 7.2], ["Kim Oh-kyu", 7.0], ["Bae Seo-jun", 7.0], ["Baek Ji-woong", 6.8], ["Kim Hyun", 6.8], ["Cho Jun-hyun", 6.8], ["Seo Jin-seok", 6.6], ["Min Sung-jun", 6.4], ["Park Jae-yong", 6.4], ["Son Hyuk-chan", 6.4], ["Lee Ju-hyeok", 6.4], ["Kang Hyeon-je", 6.2]],
  },
  8: {
    mom: ["S", "Byun Kyung-jun"], stats: { possession: [59, 41], shots: [12, 4], onTarget: [6, 1], corners: [2, 1] },
    seoul: [["Byun Kyung-jun", 7.8], ["Baek Ji-woong", 7.6], ["Park Chang-hwan", 7.6], ["Osmar", 7.4], ["Euller", 7.4], ["Oh In-pyo", 7.4], ["Kim Oh-kyu", 7.4], ["Cho Jun-hyun", 7.4], ["Son Hyuk-chan", 7.4], ["Min Sung-jun", 7.2], ["Francisco Geraldes", 7.2], ["Kim Hyun", 7.0], ["Kang Hyeon-je", 7.0], ["Park Jae-yong", 7.0], ["Ahn Joo-wan", 6.8], ["Bae Seo-jun", 6.6]],
  },
  9: {
    mom: ["O", "Plana"], stats: { possession: [60, 40], shots: [15, 6], onTarget: [4, 2], corners: [6, 2] },
    seoul: [["Park Jae-yong", 7.2], ["Park Jin-young", 7.0], ["Baek Ji-woong", 7.0], ["Kim Oh-kyu", 7.0], ["Park Chang-hwan", 7.0], ["Son Hyuk-chan", 6.8], ["Euller", 6.6], ["Kim Joo-hwan", 6.6], ["Cho Jun-hyun", 6.6], ["Byun Kyung-jun", 6.4], ["Kang Hyeon-je", 6.4], ["Francisco Geraldes", 6.4], ["Gabriel", 6.4], ["Min Sung-jun", 6.2], ["Kim Hyun", 6.2], ["Lee Ju-hyeok", 6.2]],
  },
  10: {
    mom: ["S", "Park Chang-hwan"], stats: { possession: [47, 53], shots: [9, 11], onTarget: [5, 2], corners: [2, 8] },
    seoul: [["Park Chang-hwan", 8.2], ["Park Jin-young", 7.6], ["Min Sung-jun", 7.2], ["Park Jae-hwan", 7.2], ["Euller", 7.2], ["Baek Ji-woong", 7.0], ["Kang Hyeon-je", 7.0], ["Park Jae-yong", 6.8], ["Son Hyuk-chan", 6.8], ["Seo Jin-seok", 6.6], ["Cho Jun-hyun", 6.6], ["Kim Joo-hwan", 6.4], ["Lee Ju-hyeok", 6.4], ["Byun Kyung-jun", 6.2], ["Kim Oh-kyu", 6.2], ["Bae Seo-jun", 6.0]],
  },
  11: {
    mom: ["O", "Kim Jong-min"], stats: { possession: [53, 47], shots: [15, 5], onTarget: [3, 3], corners: [8, 4] },
    seoul: [["Euller", 6.8], ["Park Jae-hwan", 6.6], ["Alan Carius", 6.2], ["Bae Seo-jun", 6.2], ["Baek Ji-woong", 6.0], ["Byun Kyung-jun", 6.0], ["Kang Young-seok", 6.0], ["Park Chang-hwan", 6.0], ["Kim Hyun", 5.8], ["Kang Hyeon-je", 5.8], ["Park Jae-yong", 5.8], ["Kim Joo-hwan", 5.8], ["Kim Oh-kyu", 5.8], ["Son Hyuk-chan", 5.8], ["Min Sung-jun", 5.6], ["Lee Ju-hyeok", 5.2]],
  },
  12: {
    mom: ["S", "Euller"], stats: { possession: [61, 39], shots: [15, 5], onTarget: [6, 2], corners: [6, 6] },
    seoul: [["Euller", 7.6], ["Baek Ji-woong", 7.2], ["Min Sung-jun", 6.8], ["Oh In-pyo", 6.8], ["Park Jae-yong", 6.8], ["Park Chang-hwan", 6.8], ["Son Hyuk-chan", 6.8], ["Park Jae-hwan", 6.6], ["Kim Hyun", 6.6], ["Byun Kyung-jun", 6.6], ["Kang Hyeon-je", 6.6], ["Kim Oh-kyu", 6.6], ["Seo Jin-seok", 6.6], ["Francisco Geraldes", 6.6], ["John Iredale", 6.4], ["Alan Carius", 6.4]],
  },
  13: {
    mom: ["S", "Park Chang-hwan"], stats: { possession: [45, 55], shots: [10, 10], onTarget: [7, 2], corners: [2, 1] },
    seoul: [["Park Chang-hwan", 7.8], ["Euller", 7.6], ["Park Jae-yong", 7.4], ["Son Hyuk-chan", 7.4], ["Baek Ji-woong", 7.2], ["Oh In-pyo", 7.2], ["Cho Jun-hyun", 7.2], ["Min Sung-jun", 6.8], ["Park Jae-hwan", 6.8], ["Kang Hyeon-je", 6.8], ["Seo Jin-seok", 6.6], ["Park Jin-young", 6.2], ["Kim Oh-kyu", 6.2], ["Alan Carius", 6.0], ["Byun Kyung-jun", 6.0], ["Osmar", 5.6]],
  },
  14: {
    mom: ["S", "Alan Carius"], stats: { possession: [45, 55], shots: [9, 13], onTarget: [5, 3], corners: [1, 4] },
    seoul: [["Min Sung-jun", 7.2], ["Alan Carius", 7.2], ["Baek Ji-woong", 7.0], ["Euller", 7.0], ["Oh In-pyo", 7.0], ["Kim Oh-kyu", 7.0], ["Park Jae-yong", 6.8], ["Park Chang-hwan", 6.8], ["Park Jae-hwan", 6.6], ["Kim Hyun", 6.6], ["Byun Kyung-jun", 6.6], ["Kang Hyeon-je", 6.6], ["Kim Joo-hwan", 6.6], ["Seo Jin-seok", 6.6], ["Cho Jun-hyun", 6.6], ["Son Hyuk-chan", 6.6]],
  },
  15: {
    mom: ["O", "Ménder García"], stats: { possession: [39, 61], shots: [16, 7], onTarget: [6, 4], corners: [5, 4] },
    seoul: [["Kim Hyun", 7.0], ["Park Chang-hwan", 6.8], ["Oh In-pyo", 6.6], ["Min Sung-jun", 6.4], ["Park Jae-hwan", 6.4], ["Park Jin-young", 6.4], ["Seo Jin-seok", 6.4], ["Euller", 6.2], ["Alan Carius", 6.2], ["Kang Hyeon-je", 6.2], ["Kim Oh-kyu", 6.2], ["Francisco Geraldes", 6.2], ["Byun Kyung-jun", 6.0], ["Kim Hyun-woo", 6.0], ["Son Hyuk-chan", 6.0], ["Gabriel", 6.0]],
  },
  16: {
    mom: ["S", "Euller"], stats: { possession: [56, 44], shots: [30, 9], onTarget: [9, 3], corners: [11, 2] },
    seoul: [["Euller", 7.6], ["Oh In-pyo", 7.4], ["Park Jae-yong", 7.2], ["Baek Ji-woong", 7.0], ["Kim Oh-kyu", 7.0], ["Yoon Seok-ju", 7.0], ["Park Chang-hwan", 7.0], ["Min Sung-jun", 6.8], ["Alan Carius", 6.8], ["Kim Hyun-woo", 6.8], ["Ahn Joo-wan", 6.8], ["Gabriel", 6.8], ["Kim Hyun", 6.6], ["Kim Joo-hwan", 6.6], ["Seo Jin-seok", 6.6], ["Lee Ju-hyeok", 6.6]],
  },
  18: {
    mom: ["O", "Frizzo"], stats: { possession: [50, 50], shots: [12, 11], onTarget: [6, 5], corners: [0, 5] },
    seoul: [["Baek Ji-woong", 7.0], ["Euller", 7.0], ["Oh In-pyo", 7.0], ["Park Jae-yong", 7.0], ["Kim Oh-kyu", 6.8], ["Park Chang-hwan", 6.8], ["Min Sung-jun", 6.6], ["Osmar", 6.6], ["Byun Kyung-jun", 6.6], ["Kim Joo-hwan", 6.6], ["Lee Ju-hyeok", 6.6], ["Kim Hyun", 6.4], ["Cho Jun-hyun", 6.4], ["Yoon Seok-ju", 6.4], ["Kim Hyun-woo", 6.4], ["Ahn Joo-wan", 6.2]],
  },
  19: {
    mom: ["S", "Alan Carius"], stats: { possession: [48, 52], shots: [12, 18], onTarget: [7, 5], corners: [6, 4] },
    seoul: [["Alan Carius", 8.6], ["Osmar", 7.8], ["Park Chang-hwan", 7.6], ["Park Jae-yong", 7.4], ["Yoon Seok-ju", 7.2], ["Ahn Joo-wan", 7.2], ["Baek Ji-woong", 7.0], ["Bae Seo-jun", 7.0], ["Euller", 6.8], ["Oh In-pyo", 6.8], ["Min Sung-jun", 6.6], ["Lee Ju-hyeok", 6.6], ["Kim Hyun", 6.4], ["Byun Kyung-jun", 6.4], ["Kang Hyeon-je", 6.4], ["Kim Oh-kyu", 6.4]],
  },
  20: {
    mom: ["S", "Alan Carius"], stats: { possession: [55, 45], shots: [12, 14], onTarget: [6, 4], corners: [3, 6] },
    seoul: [["Alan Carius", 7.4], ["Park Jae-yong", 7.4], ["Osmar", 7.2], ["Baek Ji-woong", 7.2], ["Byun Kyung-jun", 7.2], ["Yoon Seok-ju", 7.2], ["Min Sung-jun", 7.0], ["Oh In-pyo", 7.0], ["Euller", 6.8], ["Kim Oh-kyu", 6.8], ["Kim Joo-hwan", 6.6], ["Bae Seo-jun", 6.6], ["Park Chang-hwan", 6.6], ["Lee Ju-hyeok", 6.6], ["Francisco Geraldes", 6.6], ["Ahn Joo-wan", 6.4]],
  },
  21: {
    mom: ["S", "Min Sung-jun"], stats: { possession: [59, 41], shots: [7, 8], onTarget: [1, 1], corners: [1, 2] },
    seoul: [["Min Sung-jun", 7.2], ["Osmar", 6.8], ["Baek Ji-woong", 6.8], ["Euller", 6.8], ["Ahn Joo-wan", 6.8], ["Alan Carius", 6.6], ["Oh In-pyo", 6.4], ["Park Jae-yong", 6.4], ["Cho Jun-hyun", 6.4], ["Bae Seo-jun", 6.4], ["Yoon Seok-ju", 6.4], ["Lee Ju-hyeok", 6.4], ["Kang Hyeon-je", 6.0], ["Kim Joo-hwan", 6.0], ["Kim Oh-kyu", 6.0], ["Francisco Geraldes", 6.0]],
  },
  22: {
    mom: ["S", "Euller"], stats: { possession: [51, 49], shots: [18, 3], onTarget: [8, 2], corners: [6, 6] },
    seoul: [["Euller", 8.0], ["Osmar", 7.2], ["Oh In-pyo", 7.2], ["Kim Oh-kyu", 7.2], ["Park Chang-hwan", 7.2], ["Baek Ji-woong", 7.0], ["Alan Carius", 6.8], ["Ahn Joo-wan", 6.8], ["Min Sung-jun", 6.6], ["Kim Hyun", 6.6], ["Bae Seo-jun", 6.6], ["Son Hyuk-chan", 6.6], ["Lee Ju-hyeok", 6.6], ["Kang Hyeon-je", 6.4], ["Park Jae-yong", 6.4], ["Yoon Seok-ju", 6.4]],
  },
  23: {
    mom: ["O", "Ryu Won-woo"], stats: { possession: [61, 39], shots: [22, 4], onTarget: [10, 2], corners: [12, 4] },
    seoul: [["Park Jae-yong", 7.2], ["Euller", 7.0], ["Park Chang-hwan", 7.0], ["Osmar", 6.8], ["Oh In-pyo", 6.8], ["Son Hyuk-chan", 6.8], ["Min Sung-jun", 6.6], ["Baek Ji-woong", 6.6], ["Kim Hyun", 6.6], ["Alan Carius", 6.6], ["Kim Oh-kyu", 6.6], ["Ahn Joo-wan", 6.6], ["Gabriel", 6.4], ["Bae Seo-jun", 6.2], ["Yoon Seok-ju", 6.2], ["Lee Ju-hyeok", 6.2]],
  },
  24: {
    mom: ["O", "Lee Kwang-yeon"], stats: { possession: [59, 41], shots: [20, 3], onTarget: [4, 1], corners: [8, 1] },
    seoul: [["Gabriel", 7.0], ["Osmar", 6.8], ["Baek Ji-woong", 6.8], ["Park Chang-hwan", 6.8], ["Caio", 6.8], ["Lee Ju-hyeok", 6.8], ["Ahn Joo-wan", 6.8], ["Yoon Seok-ju", 6.6], ["Son Hyuk-chan", 6.6], ["Kim Hyun", 6.4], ["Kim Oh-kyu", 6.2], ["Min Sung-jun", 6.0], ["Oh In-pyo", 6.0], ["Park Jae-yong", 6.0], ["Hong Seok-jun", 6.0], ["Euller", 5.0]],
  },
  25: {
    mom: ["S", "Ahn Joo-wan"], stats: { possession: [47, 53], shots: [8, 9], onTarget: [3, 1], corners: [11, 2] },
    seoul: [["Ahn Joo-wan", 8.0], ["Osmar", 7.4], ["Euller", 7.4], ["Baek Ji-woong", 7.2], ["Park Chang-hwan", 7.2], ["Min Sung-jun", 7.0], ["Oh In-pyo", 7.0], ["Bae Seo-jun", 7.0], ["Yoon Seok-ju", 7.0], ["Alan Carius", 6.8], ["Park Jae-yong", 6.6], ["Cho Jun-hyun", 6.2], ["Caio", 6.2], ["Hong Seok-jun", 6.2], ["Kim Hyun", 6.0], ["Lee Ju-hyeok", 6.0]],
  },
  26: {
    mom: ["O", "Dubickas"], stats: { possession: [60, 40], shots: [20, 10], onTarget: [7, 6], corners: [11, 2] },
    seoul: [["Min Sung-jun", 6.8], ["Osmar", 6.8], ["Baek Ji-woong", 6.8], ["Euller", 6.8], ["Alan Carius", 6.8], ["Park Chang-hwan", 6.8], ["Oh In-pyo", 6.6], ["Kim Hyun", 6.4], ["Park Jae-yong", 6.4], ["Kim Oh-kyu", 6.4], ["Bae Seo-jun", 6.4], ["Yoon Seok-ju", 6.4], ["Son Hyuk-chan", 6.4], ["Gabriel", 6.4], ["Cho Jun-hyun", 6.2], ["Ahn Joo-wan", 5.8]],
  },
  27: {
    mom: ["S", "Park Jae-yong"], stats: { possession: [54, 46], shots: [20, 15], onTarget: [11, 4], corners: [6, 8] },
    seoul: [["Park Jae-yong", 8.4], ["Osmar", 8.0], ["Yoon Seok-ju", 7.8], ["Euller", 7.6], ["Cho Jun-hyun", 7.6], ["Baek Ji-woong", 7.2], ["Caio", 7.2], ["Min Sung-jun", 7.0], ["Oh In-pyo", 7.0], ["Kim Joo-hwan", 6.8], ["Lee Ju-hyeok", 6.8], ["Alan Carius", 6.6], ["Son Hyuk-chan", 6.6], ["Ahn Joo-wan", 6.6], ["Kim Oh-kyu", 6.4], ["Seo Jin-seok", 6.4]],
  },
  28: {
    mom: ["S", "Euller"], stats: { possession: [56, 44], shots: [20, 12], onTarget: [6, 2], corners: [9, 6] },
    seoul: [["Osmar", 8.0], ["Euller", 8.0], ["Min Sung-jun", 7.6], ["Baek Ji-woong", 7.6], ["Park Jae-yong", 7.6], ["Kim Hyun", 7.4], ["Park Chang-hwan", 7.4], ["Oh In-pyo", 7.2], ["Yoon Seok-ju", 7.2], ["Alan Carius", 7.0], ["Son Hyuk-chan", 7.0], ["Cho Jun-hyun", 6.8], ["Caio", 6.8], ["Ahn Joo-wan", 6.8], ["Kim Joo-hwan", 6.4], ["Lee Ju-hyeok", 6.4]],
  },
  29: {
    mom: ["S", "Euller"], stats: { possession: [49, 51], shots: [15, 9], onTarget: [9, 4], corners: [9, 7] },
    seoul: [["Euller", 7.8], ["Kim Hyun", 7.6], ["Alan Carius", 7.6], ["Oh In-pyo", 7.4], ["Osmar", 7.2], ["Baek Ji-woong", 7.2], ["Park Chang-hwan", 7.2], ["Son Hyuk-chan", 7.2], ["Caio", 7.2], ["Min Sung-jun", 6.8], ["Park Jae-yong", 6.6], ["Yoon Seok-ju", 6.6], ["Seo Jin-seok", 6.4], ["Cho Jun-hyun", 6.4], ["Bae Seo-jun", 6.4], ["Ahn Joo-wan", 6.2]],
  },
  31: {
    mom: ["O", "Gabriel"], stats: { possession: [68, 32], shots: [19, 8], onTarget: [7, 6], corners: [10, 2] },
    seoul: [["Osmar", 7.0], ["Euller", 7.0], ["Cho Jun-hyun", 7.0], ["Kim Hyun", 6.6], ["Oh In-pyo", 6.6], ["Park Jae-yong", 6.4], ["Ahn Joo-wan", 6.4], ["Kim Joo-hwan", 6.2], ["Yoon Seok-ju", 6.2], ["Park Chang-hwan", 6.2], ["Min Sung-jun", 6.0], ["Baek Ji-woong", 6.0], ["Alan Carius", 6.0], ["Bae Seo-jun", 6.0], ["Seo Jin-seok", 5.8], ["Caio", 5.8]],
  },
  32: {
    mom: ["S", "Euller"], stats: { possession: [56, 44], shots: [16, 14], onTarget: [8, 6], corners: [4, 7] },
    seoul: [["Euller", 7.6], ["Min Sung-jun", 7.0], ["Osmar", 7.0], ["Park Jae-yong", 7.0], ["Baek Ji-woong", 6.8], ["Alan Carius", 6.8], ["Kang Hyeon-je", 6.8], ["Yoon Seok-ju", 6.8], ["Kim Hyun", 6.6], ["Oh In-pyo", 6.6], ["Kim Joo-hwan", 6.6], ["Cho Jun-hyun", 6.6], ["Gabriel", 6.6], ["Seo Jin-seok", 6.4], ["Lee Ju-hyeok", 6.4], ["Ahn Joo-wan", 6.4]],
  },
  33: {
    mom: ["S", "Euller"], stats: { possession: [55, 45], shots: [15, 15], onTarget: [8, 2], corners: [5, 9] },
    seoul: [["Euller", 7.2], ["Caio", 7.0], ["Min Sung-jun", 6.8], ["Baek Ji-woong", 6.8], ["Alan Carius", 6.8], ["Oh In-pyo", 6.8], ["Kim Joo-hwan", 6.8], ["Yoon Seok-ju", 6.8], ["Kim Hyun", 6.6], ["Kang Hyeon-je", 6.6], ["Park Jae-yong", 6.6], ["Cho Jun-hyun", 6.6], ["Park Chang-hwan", 6.6], ["Gabriel", 6.6], ["Ahn Joo-wan", 6.4], ["Seo Jin-seok", 6.2]],
  },
  34: {
    mom: ["S", "Kim Hyun"], stats: { possession: [44, 56], shots: [10, 22], onTarget: [5, 6], corners: [2, 12] },
    seoul: [["Kim Hyun", 8.0], ["Son Hyuk-chan", 7.6], ["Min Sung-jun", 7.4], ["Ahn Joo-wan", 7.2], ["Park Jae-hwan", 7.0], ["Osmar", 7.0], ["Kang Hyeon-je", 7.0], ["Seo Jin-seok", 7.0], ["Kim Hyun-woo", 6.8], ["Baek Ji-woong", 6.6], ["Kim Oh-kyu", 6.6], ["Park Chang-hwan", 6.6], ["Alan Carius", 6.4], ["Cho Jun-hyun", 6.4], ["Caio", 6.2], ["Oh In-pyo", 6.0]],
  },
  35: {
    mom: ["S", "Park Chang-hwan"], stats: { possession: [35, 65], shots: [9, 13], onTarget: [4, 4], corners: [2, 8] },
    seoul: [["Park Chang-hwan", 7.4], ["Osmar", 7.2], ["Baek Ji-woong", 7.2], ["Euller", 7.2], ["Park Jae-yong", 7.2], ["Min Sung-jun", 7.0], ["Son Hyuk-chan", 7.0], ["Caio", 7.0], ["Oh In-pyo", 6.8], ["Kim Hyun", 6.6], ["Alan Carius", 6.6], ["Cho Jun-hyun", 6.6], ["Kang Hyeon-je", 6.4], ["Kim Oh-kyu", 6.4], ["Lee Ju-hyeok", 6.2], ["Ahn Joo-wan", 6.2]],
  },
  36: {
    mom: ["O", "Seraphim"], stats: { possession: [65, 35], shots: [13, 9], onTarget: [3, 2], corners: [7, 4] },
    seoul: [["Euller", 6.8], ["Park Chang-hwan", 6.8], ["Baek Ji-woong", 6.6], ["Kim Hyun", 6.6], ["Alan Carius", 6.6], ["Park Jae-yong", 6.6], ["Osmar", 6.4], ["Kang Hyeon-je", 6.4], ["Kim Oh-kyu", 6.4], ["Cho Jun-hyun", 6.4], ["Son Hyuk-chan", 6.4], ["Lee Ju-hyeok", 6.4], ["Kim Min-kyu", 6.4], ["Seo Jin-seok", 6.2], ["Min Sung-jun", 6.0], ["Caio", 6.0]],
  },
  37: {
    mom: ["S", "Lee Ju-hyeok"], stats: { possession: [31, 69], shots: [9, 10], onTarget: [4, 5], corners: [2, 8] },
    seoul: [["Lee Ju-hyeok", 7.2], ["Min Sung-jun", 7.0], ["Kim Oh-kyu", 7.0], ["Seo Jin-seok", 7.0], ["Osmar", 6.8], ["Alan Carius", 6.8], ["Son Hyuk-chan", 6.8], ["Baek Ji-woong", 6.6], ["Euller", 6.6], ["Gabriel", 6.6], ["Kang Hyeon-je", 6.4], ["Park Chang-hwan", 6.4], ["Hong Seok-jun", 6.2], ["Kim Hyun", 6.0], ["Ahn Joo-wan", 6.0]],
  },
  38: {
    mom: ["O", "Van Grunsven"], stats: { possession: [49, 51], shots: [11, 25], onTarget: [3, 6], corners: [7, 11] },
    seoul: [["Osmar", 7.4], ["Seo Jin-seok", 7.4], ["Baek Ji-woong", 7.0], ["Kim Oh-kyu", 7.0], ["Son Hyuk-chan", 7.0], ["Min Sung-jun", 6.8], ["Park Chang-hwan", 6.8], ["Park Jae-hwan", 6.6], ["Euller", 6.6], ["Kim Hyun", 6.6], ["Alan Carius", 6.6], ["Oh In-pyo", 6.6], ["Kang Hyeon-je", 6.6], ["Park Jae-yong", 6.6], ["Hong Seok-jun", 6.6], ["Gabriel", 6.6]],
  },
};

/** Korean names as the K League match centre prints them. */
export const ratingNamesKo: Record<string, string> = {
  "Ahn Joo-wan": "안주완",
  "Alan Carius": "까리우스",
  "Bae Jin-woo": "배진우",
  "Bae Seo-jun": "배서준",
  "Baek Ji-woong": "백지웅",
  "Byun Kyung-jun": "변경준",
  "Caio": "카이오",
  "Cho Jun-hyun": "조준현",
  "Choi Rang": "최랑",
  "Dubickas": "두비츠카스",
  "Euller": "에울레르",
  "Francisco Geraldes": "제랄데스",
  "Frizzo": "프리조",
  "Gabriel": "가브리엘",
  "Hong Seok-jun": "홍석준",
  "Jeong Yeon-won": "정연원",
  "John Iredale": "아이데일",
  "Kang Hyeon-je": "강현제",
  "Kang Min-jae": "강민재",
  "Kang Young-seok": "강영석",
  "Kim Hyun": "김현",
  "Kim Hyun-woo": "김현우",
  "Kim Jong-min": "김종민",
  "Kim Joo-hwan": "김주환",
  "Kim Min-kyu": "김민규",
  "Kim Oh-kyu": "김오규",
  "Lee Ju-hyeok": "이주혁",
  "Lee Kwang-yeon": "이광연",
  "Min Sung-jun": "민성준",
  "Ménder García": "가르시아",
  "Oh In-pyo": "오인표",
  "Osmar": "오스마르",
  "Park Chang-hwan": "박창환",
  "Park Hyun-bin": "박현빈",
  "Park Jae-hwan": "박재환",
  "Park Jae-yong": "박재용",
  "Park Jin-young": "박진영",
  "Plana": "플라나",
  "Ryu Won-woo": "류원우",
  "Seo Jin-seok": "서진석",
  "Seraphim": "세라핌",
  "Son Hyuk-chan": "손혁찬",
  "Toungara": "툰가라",
  "Van Grunsven": "반 흐룬스벤",
  "Yoon Seok-ju": "윤석주",
};
