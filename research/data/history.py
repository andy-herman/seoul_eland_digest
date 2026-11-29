"""Historical data for the playoff research (fetched 2026-11-29 via browser).

Sources: ko.wikipedia "K리그 승강 플레이오프" (tie leg scores and venues);
en.wikipedia season pages "YYYY K League Classic/Challenge/1/2" (final tables, K2 playoff matches).
Season records are (P, W, D, L, GF, GA) for the regular season of that league.
"""

# Promotion-relegation ties. leg1 is at the K2 side's ground, leg2 at the K1 side's.
# Scores are (K1 goals, K2 goals) per leg. et2: second leg went to extra time (score includes it).
# pens: shoot-out winner if any. winner: 'K1' or 'K2'.
TIES = [
    dict(y=2013, k1="Gangwon", k1r=(38, 8, 12, 18, 37, 64), k2="Sangju", k2r=(35, 23, 8, 4, 65, 31), legs=[(1, 4), (1, 0)], winner="K2"),
    dict(y=2014, k1="Gyeongnam", k1r=(38, 7, 15, 16, 30, 52), k2="Gwangju", k2r=(36, 13, 12, 11, 40, 35), legs=[(1, 3), (1, 1)], winner="K2"),
    dict(y=2015, k1="Busan", k1r=(38, 5, 11, 22, 30, 55), k2="Suwon FC", k2r=(40, 18, 11, 11, 64, 54), legs=[(0, 1), (0, 2)], winner="K2"),
    dict(y=2016, k1="Seongnam", k1r=(38, 11, 10, 17, 47, 51), k2="Gangwon", k2r=(40, 19, 9, 12, 50, 33), legs=[(0, 0), (1, 1)], winner="K2"),  # away goals
    dict(y=2017, k1="Sangju", k1r=(38, 8, 11, 19, 41, 66), k2="Busan", k2r=(36, 19, 11, 6, 52, 30), legs=[(1, 0), (0, 1)], et2=True, pens="K1", winner="K1"),
    dict(y=2018, k1="FC Seoul", k1r=(38, 9, 13, 16, 40, 48), k2="Busan", k2r=(36, 14, 14, 8, 53, 35), legs=[(3, 1), (1, 1)], winner="K1"),
    dict(y=2019, k1="Gyeongnam", k1r=(38, 6, 15, 17, 43, 61), k2="Busan", k2r=(36, 18, 13, 5, 72, 47), legs=[(0, 0), (0, 2)], winner="K2"),
    dict(y=2021, k1="Gangwon", k1r=(38, 10, 13, 15, 40, 51), k2="Daejeon", k2r=(36, 17, 7, 12, 53, 48), legs=[(0, 1), (4, 1)], winner="K1"),
    dict(y=2022, k1="Gimcheon", k1r=(38, 8, 14, 16, 45, 48), k2="Daejeon", k2r=(40, 21, 11, 8, 70, 45), legs=[(1, 2), (0, 4)], winner="K2"),
    dict(y=2022, k1="Suwon Samsung", k1r=(38, 11, 11, 16, 44, 49), k2="Anyang", k2r=(40, 19, 12, 9, 52, 41), legs=[(0, 0), (2, 1)], et2=True, winner="K1"),
    dict(y=2023, k1="Suwon FC", k1r=(38, 8, 9, 21, 44, 76), k2="Busan", k2r=(36, 20, 10, 6, 50, 29), legs=[(1, 2), (5, 2)], et2=True, winner="K1"),
    dict(y=2023, k1="Gangwon", k1r=(38, 6, 16, 16, 30, 41), k2="Gimpo", k2r=(36, 16, 12, 8, 40, 25), legs=[(0, 0), (2, 1)], winner="K1"),
    dict(y=2024, k1="Daegu", k1r=(38, 9, 13, 16, 45, 52), k2="Chungnam Asan", k2r=(36, 17, 9, 10, 60, 44), legs=[(3, 4), (3, 1)], et2=True, winner="K1"),
    dict(y=2024, k1="Jeonbuk", k1r=(38, 10, 12, 16, 49, 59), k2="Seoul E-Land", k2r=(36, 17, 7, 12, 62, 45), legs=[(2, 1), (2, 1)], winner="K1"),
    dict(y=2025, k1="Jeju", k1r=(38, 10, 9, 19, 40, 53), k2="Suwon Samsung", k2r=(39, 20, 12, 7, 76, 50), legs=[(1, 0), (2, 0)], winner="K1"),
    dict(y=2025, k1="Suwon FC", k1r=(38, 11, 9, 18, 51, 58), k2="Bucheon", k2r=(39, 19, 10, 10, 59, 49), legs=[(0, 1), (2, 3)], winner="K2"),
]

# K League 2 single-match playoffs (semi-playoff / playoff). Home side is the higher seed; a draw sends it through.
# (year, home, home record, away, away record, hg, ag)
K2PO = [
    (2014, "Gangwon", (36, 16, 6, 14, 48, 50), "Gwangju", (36, 13, 12, 11, 40, 35), 0, 1),
    (2014, "Ansan", (36, 16, 11, 9, 58, 48), "Gwangju", (36, 13, 12, 11, 40, 35), 0, 3),
    (2015, "Suwon FC", (40, 18, 11, 11, 64, 54), "Seoul E-Land", (40, 16, 13, 11, 69, 58), 3, 3),
    (2015, "Daegu", (40, 18, 13, 9, 67, 47), "Suwon FC", (40, 18, 11, 11, 64, 54), 1, 2),
    (2016, "Gangwon", (40, 19, 9, 12, 50, 33), "Busan", (40, 19, 7, 14, 52, 39), 1, 0),
    (2016, "Bucheon", (40, 19, 10, 11, 49, 33), "Gangwon", (40, 19, 9, 12, 50, 33), 1, 2),
    (2017, "Asan", (36, 15, 9, 12, 44, 37), "Seongnam", (36, 13, 14, 9, 38, 30), 1, 0),
    (2017, "Busan", (36, 19, 11, 6, 52, 30), "Asan", (36, 15, 9, 12, 44, 37), 3, 0),
    (2018, "Daejeon", (36, 15, 8, 13, 47, 44), "Gwangju", (36, 11, 15, 10, 51, 41), 1, 0),
    (2018, "Busan", (36, 14, 14, 8, 53, 35), "Daejeon", (36, 15, 8, 13, 47, 44), 3, 0),
    (2019, "Anyang", (36, 15, 10, 11, 63, 50), "Bucheon", (36, 14, 9, 13, 49, 51), 1, 1),
    (2019, "Busan", (36, 18, 13, 5, 72, 47), "Anyang", (36, 15, 10, 11, 63, 50), 1, 0),
    (2020, "Gyeongnam", (27, 10, 9, 8, 40, 37), "Daejeon", (27, 11, 6, 10, 36, 35), 1, 1),
    (2020, "Suwon FC", (27, 17, 3, 7, 52, 28), "Gyeongnam", (27, 10, 9, 8, 40, 37), 1, 1),
    (2021, "Daejeon", (36, 17, 7, 12, 53, 48), "Jeonnam", (36, 13, 13, 10, 38, 33), 0, 0),
    (2021, "Anyang", (36, 17, 11, 8, 51, 37), "Daejeon", (36, 17, 7, 12, 53, 48), 1, 3),
    (2022, "Bucheon", (40, 17, 10, 13, 52, 44), "Gyeongnam", (40, 16, 8, 16, 60, 61), 2, 3),
    (2022, "Anyang", (40, 19, 12, 9, 52, 41), "Gyeongnam", (40, 16, 8, 16, 60, 61), 0, 0),
    (2023, "Gyeongnam", (36, 15, 12, 9, 54, 42), "Bucheon", (36, 16, 9, 11, 45, 35), 0, 0),
    (2023, "Gimpo", (36, 16, 12, 8, 40, 25), "Gyeongnam", (36, 15, 12, 9, 54, 42), 2, 1),
    (2024, "Jeonnam", (36, 16, 9, 11, 61, 50), "Busan", (36, 16, 8, 12, 55, 45), 0, 0),
    (2024, "Seoul E-Land", (36, 17, 7, 12, 62, 45), "Jeonnam", (36, 16, 9, 11, 61, 50), 2, 2),
    (2025, "Seoul E-Land", (39, 17, 14, 8, 64, 43), "Seongnam", (39, 17, 13, 9, 46, 32), 0, 1),
    (2025, "Bucheon", (39, 19, 10, 10, 59, 49), "Seongnam", (39, 17, 13, 9, 46, 32), 0, 0),
]
