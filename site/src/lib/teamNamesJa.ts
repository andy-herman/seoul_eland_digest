import type { TeamNameStyle } from "./teamNamesKo";

// Japanese press writes Korean clubs as kanji city names with katakana or
// Latin suffixes (水原FC, 安山グリナースFC). Keep in step with
// prompts/japanese_glossary.json.
type TeamJa = { full: string; short: string };

const TEAM_NAMES_JA: Record<string, TeamJa> = {
  "Seoul E-Land FC": { full: "ソウルイーランドFC", short: "ソウルイーランド" },
  "Seoul E-Land": { full: "ソウルイーランドFC", short: "ソウルイーランド" },
  "Ansan Greeners": { full: "安山グリナースFC", short: "安山" },
  "Busan IPark": { full: "釜山アイパーク", short: "釜山" },
  Cheonan: { full: "天安シティFC", short: "天安" },
  "Cheonan City": { full: "天安シティFC", short: "天安" },
  "Cheonan City FC": { full: "天安シティFC", short: "天安" },
  "Chungnam Asan": { full: "忠南牙山FC", short: "忠南牙山" },
  "Chungbuk Cheongju": { full: "忠北清州FC", short: "忠北清州" },
  Daegu: { full: "大邱FC", short: "大邱" },
  "Daegu FC": { full: "大邱FC", short: "大邱" },
  "Gimpo Citizen": { full: "金浦FC", short: "金浦" },
  "Gimpo FC": { full: "金浦FC", short: "金浦" },
  "Gimhae FC": { full: "金海FC2008", short: "金海" },
  "Gimhae FC 2008": { full: "金海FC2008", short: "金海" },
  Gyeongnam: { full: "慶南FC", short: "慶南" },
  "Gyeongnam FC": { full: "慶南FC", short: "慶南" },
  "Hwaseong FC": { full: "華城FC", short: "華城" },
  "Jeonnam Dragons": { full: "全南ドラゴンズ", short: "全南" },
  "Paju Frontier": { full: "坡州フロンティアFC", short: "坡州" },
  "Paju Frontier FC": { full: "坡州フロンティアFC", short: "坡州" },
  "Seongnam FC": { full: "城南FC", short: "城南" },
  "Suwon Bluewings": { full: "水原三星ブルーウィングス", short: "水原三星" },
  "Suwon Samsung": { full: "水原三星ブルーウィングス", short: "水原三星" },
  "Suwon Samsung Bluewings": { full: "水原三星ブルーウィングス", short: "水原三星" },
  "Suwon FC": { full: "水原FC", short: "水原FC" },
  Yongin: { full: "龍仁FC", short: "龍仁" },
  "Yongin FC": { full: "龍仁FC", short: "龍仁" },
  "Ulsan HD": { full: "蔚山HD", short: "蔚山" },
  "FC Seoul": { full: "FCソウル", short: "FCソウル" },
  "Incheon United": { full: "仁川ユナイテッド", short: "仁川" },
  "Gimcheon Sangmu": { full: "金泉尚武FC", short: "金泉" },
  "Gwangju FC": { full: "光州FC", short: "光州" },
  "Jeju SK": { full: "済州SK", short: "済州" },
  "FC Anyang": { full: "FC安養", short: "安養" },
  "Bucheon FC 1995": { full: "富川FC1995", short: "富川" },
  "Jeonbuk Hyundai Motors": { full: "全北現代モータース", short: "全北" },
  "Daejeon Hana Citizen": { full: "大田ハナシチズン", short: "大田" },
  "Pohang Steelers": { full: "浦項スティーラーズ", short: "浦項" },
  "Gangwon FC": { full: "江原FC", short: "江原" },
  "Siheung Citizens": { full: "始興市民", short: "始興" },
  "Ulsan Citizens": { full: "蔚山市民", short: "蔚山市民" },
  "FC Mokpo": { full: "FC木浦", short: "木浦" },
  "Busan Transportation Corp": { full: "釜山交通公社", short: "釜山交通公社" },
  "Jinju Citizens": { full: "晋州市民", short: "晋州" },
  "Gyeongju KHNP": { full: "慶州韓国水力原子力", short: "慶州KHNP" },
  "Yangpyeong FC": { full: "楊平FC", short: "楊平" },
  "Yeoju FC": { full: "驪州FC", short: "驪州" },
  "Dangjin Citizens": { full: "唐津市民", short: "唐津" },
  "Namyangju Citizens": { full: "南楊州市民", short: "南楊州" },
  "Pyeongchang United": { full: "平昌ユナイテッド", short: "平昌" },
  "Changwon FC": { full: "昌原FC", short: "昌原" },
  "Pocheon Citizens": { full: "抱川市民", short: "抱川" },
  "Geoje Citizens": { full: "巨済市民", short: "巨済" },
  "FC Gangneung": { full: "江陵市民", short: "江陵" },
};

const STADIUM_NAMES_JA: Record<string, string> = {
  "Gwangju World Cup Stadium": "光州ワールドカップ競技場",
  "Mokdong Stadium": "木洞総合運動場",
  "Mokdong Sports Complex": "木洞総合運動場",
  "Suwon World Cup Stadium": "水原ワールドカップ競技場",
  "Busan Asiad Main Stadium": "釜山アジアド主競技場",
  "Gwangyang Football Stadium": "光陽サッカー専用球技場",
  "Tancheon Stadium": "炭川総合運動場",
  "Ansan Wa~ Stadium": "安山ワースタジアム",
  "Ansan Wa Stadium": "安山ワースタジアム",
  "Gimpo Salter Soccer Field": "金浦ソルターサッカー場",
  "Gimpo Solteo Football Field": "金浦ソルターサッカー場",
  "Hwaseong Stadium": "華城総合競技タウン",
  "Hwaseong Sports Complex": "華城総合競技タウン",
  "Cheonan Stadium": "天安総合運動場",
  "Daegu iM Bank Park": "大邱iMバンクPARK",
  "Paju Stadium": "坡州スタジアム",
  "Asan Yi Sun-sin Stadium": "李舜臣総合運動場",
  "Gimhae Stadium": "金海総合運動場",
  "Suwon Sports Complex": "水原総合運動場",
  "Busan Gudeok Stadium": "釜山九徳運動場",
  "Cheongju Stadium": "清州総合競技場",
  "Yongin Mireu Stadium": "龍仁ミルスタジアム",
  "Changwon Football Center": "昌原サッカーセンター",
};

export const MASCOTS_JA = { leoul: "レウル", lenyang: "レニャン" } as const;

export function jaTeam(name: string, style: TeamNameStyle = "full") {
  return TEAM_NAMES_JA[name]?.[style] ?? name;
}

export function stadiumJa(name?: string) {
  if (!name) return "会場未定";
  return STADIUM_NAMES_JA[name] ?? name;
}
