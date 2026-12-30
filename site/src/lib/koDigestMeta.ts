// Korean title and description for a round review, shared by the /ko/rounds
// pages and /ko/rss.xml. Search results and feed readers show these, so they
// must be fully Korean.
import { reviewDescription, reviewTitle } from "./matchMeta";

type DigestLike = {
  body?: string;
  data: { round: number; opponent: string; venue?: string; result?: string; date: Date; stage?: string };
};

export function koDigestMeta(entry: DigestLike) {
  // "용인FC 4-2 서울 이랜드 | K리그2 31라운드 리뷰": both clubs, home first, the
  // way Korean searchers type a fixture.
  const title = reviewTitle(entry.data.round, entry.data.opponent, entry.data.venue, entry.data.result, "ko", entry.data.stage);
  const description = reviewDescription(entry.data, entry.body, "ko");
  return { title, feedTitle: title, description };
}

/** Japanese counterpart for the /ja/rounds pages and /ja/rss.xml. */
export function jaDigestMeta(entry: DigestLike) {
  const title = reviewTitle(entry.data.round, entry.data.opponent, entry.data.venue, entry.data.result, "ja", entry.data.stage);
  const description = reviewDescription(entry.data, entry.body, "ja");
  return { title, feedTitle: title, description };
}
