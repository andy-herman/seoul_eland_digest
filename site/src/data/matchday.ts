// Hand-entered "where to watch" lines for the matchday card, keyed by fixture
// round (see src/data/matches.ts). Fill one in only once the broadcaster is
// confirmed (the K League schedule page lists 중계방송사 per match). When a
// round has no entry the card links to the how-to-watch guide on its own,
// which is better than a wrong channel.
//
// Format (channel names are placeholders, not facts):
//   38: { ko: "채널 A, 채널 B", en: "In Korea: Channel A and Channel B", pt: "Na Coreia: Channel A. Sem transmissão oficial no Brasil" },
import type { Locale } from "../lib/i18n";

export const BROADCASTS: Record<number, Partial<Record<Locale, string>>> = {};
