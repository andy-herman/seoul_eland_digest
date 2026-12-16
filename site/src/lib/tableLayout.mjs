// Shared layout rules for every table inside an article body (markdown tables
// through the rehype plugin in astro.config.mjs, preview tables through
// renderTable in prematchPreviews.ts). Decided once, per column, at build time:
//
//   num   every body cell is a number, score, percentage or record
//         ("61%", "1.1 - 1.2", "18-7-7", "+21"): right-aligned,
//         tabular figures, never wrapped
//   wrap  the column holds sentences: allowed to wrap, with a floor on width so
//         a phone never squeezes it to one word per line
//   (none) short labels: kept on one line
//
// The table then scrolls sideways inside its own frame on narrow screens
// instead of crushing the columns. When it has three or more columns and the
// first column is a short label, that column stays pinned while the rest scroll.

const NUMERIC = /^[\s\d.,:%+\-−–/()·]*\d[\s\d.,:%+\-−–/()·]*$/;
// Units that may trail or sit between figures without making the cell prose.
const UNITS = /\b(pts?|points?|pontos?|min|mins|goals?|gols?|xg|xga|w|d|l|v|e|h|a)\b|(?<=\d)(st|nd|rd|th|º|ª)\b\.?|점|위|골|승|무|패|경기|분|도움|회|명|%p/gi;
const DATEISH = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|jan\.|fev|abr|mai|ago|set|out|dez)[a-z.]*\s+\d{1,2}$|^\d{1,2}\s*(월|일)|^\d{1,2}월\s*\d{1,2}일$|^\d{4}-\d{2}-\d{2}$/i;
const WRAP_AT = 30; // characters; past this a column is prose and may wrap

export function isNumericCell(text) {
  const t = String(text).trim();
  if (!t || t === "-" || t === "–" || t === "—") return true; // empty cells do not decide a column
  if (t.length > 16) return false;
  if (DATEISH.test(t)) return false; // dates read left to right, like words
  return NUMERIC.test(t.replace(UNITS, " "));
}

/**
 * @param {string[]} header plain text of the header cells
 * @param {string[][]} body plain text of the body cells, row by row
 * @returns {{ cols: string[], sticky: boolean }} a class per column ("num", "wrap" or "")
 */
export function tableLayout(header, body) {
  const width = Math.max(header.length, ...body.map((r) => r.length), 0);
  const cols = [];
  for (let c = 0; c < width; c += 1) {
    const cells = body.map((r) => String(r[c] ?? "").trim());
    const filled = cells.filter((t) => t && !["-", "–", "—"].includes(t));
    const longest = Math.max(0, ...cells.map((t) => [...t].length));
    if (filled.length > 0 && cells.every(isNumericCell)) cols.push("num");
    else if (longest > WRAP_AT) cols.push("wrap");
    else cols.push("");
  }
  // Row labels may be long ("Clean sheets in his appearances"). They wrap in a
  // narrower column of their own and still stay pinned.
  if (cols[0] === "wrap" && width >= 3) cols[0] = "wrap label";
  const sticky = width >= 3;
  return { cols, sticky };
}

export function plainText(html) {
  return String(html)
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z#0-9]+;/gi, "x")
    .trim();
}

// Scores, records and goal differences ("60-39", "18-7-7", "1.1 - 1.2") must not
// break across lines inside a wrapping cell.
export const KEEP_TOGETHER = /\d(?:[\d.,]*\d)?(?:\s?[-–]\s?\d(?:[\d.,]*\d)?)+/g;

export function keepFiguresTogether(html) {
  return String(html).replace(/(<[^>]*>)|([^<]+)/g, (m, tag, text) =>
    tag ? tag : text.replace(KEEP_TOGETHER, (x) => `<span class="nowrap">${x}</span>`),
  );
}
