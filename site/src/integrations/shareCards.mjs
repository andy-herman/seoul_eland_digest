// Per-article share images (Open Graph / Twitter cards), drawn after the build.
//
// BaseLayout points og:image at /og/<page path>.png for every article page that
// does not set its own image. Once Astro has written dist/, this integration
// reads each built page's own meta tags (title, description, date, language),
// draws a 1200x630 card in the Broadsheet style and writes it to that exact
// path. Reading the built HTML means the card always matches what the page
// says, in English, Portuguese, Korean and Japanese, with no second list of articles to
// keep in step.
//
// Text is turned into vector paths by satori, so the PNG does not depend on
// fonts installed on the build machine. The fonts live in scripts/og-fonts/
// (all SIL Open Font License; see the README there).

import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import satori from "satori";
import sharp from "sharp";

const W = 1200;
const H = 630;
const PAPER = "#f5f0e6";
const INK = "#16181d";
const MUTED = "#5d5f66";
const ACCENT = "#b4472b";

const KICKERS = {
  rounds: { en: "Match report", pt: "Relatório da partida", ko: "경기 리뷰", ja: "試合レビュー" },
  previews: { en: "Match preview", pt: "Prévia da partida", ko: "경기 프리뷰", ja: "試合プレビュー" },
  articles: { en: "Analysis", pt: "Análise", ko: "분석", ja: "分析" },
  guides: { en: "Guide", pt: "Guia", ko: "가이드", ja: "ガイド" },
  "korean-cup": { en: "Korean Cup", pt: "Copa da Coreia", ko: "코리아컵", ja: "コリアカップ" },
};
const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};

function decode(text) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");
}

function meta(html, attr, name) {
  const re = new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`);
  const match = html.match(re);
  return match ? decode(match[1]) : undefined;
}

function formatDate(iso, locale) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "";
  if (locale === "ko") return `${y}년 ${m}월 ${d}일`;
  if (locale === "ja") return `${y}年${m}月${d}日`;
  if (locale === "pt") return `${d} ${MONTHS.pt[m - 1]} ${y}`;
  return `${MONTHS.en[m - 1]} ${d}, ${y}`;
}

// "Gyeongnam FC 0-2 Seoul E-Land: K League 2 Round 34 Report" reads better as a
// scoreline headline under a "K League 2 Round 34 Report" kicker. Only match
// pages are split; article titles keep their colon.
export function splitTitle(title, section) {
  if (section !== "rounds" && section !== "previews") return { headline: title };
  const parts = title.split(/ \| |: /);
  if (parts.length < 2) return { headline: title };
  const [headline, ...rest] = parts;
  return { headline, kicker: rest.join(": ") };
}

// Korean and Japanese are set with full-width glyphs and need the CJK sizes,
// no uppercase or letter spacing, and line breaks only between words.
const isCjk = (locale) => locale === "ko" || locale === "ja";

function headlineSize(text, locale) {
  const n = [...text].length;
  if (isCjk(locale)) return n <= 18 ? 76 : n <= 30 ? 64 : n <= 48 ? 54 : 46;
  return n <= 36 ? 80 : n <= 60 ? 68 : n <= 95 ? 56 : 48;
}

const el = (type, style, children) => ({ type, props: { style, children } });

// Keep "E-Land", "Jae-yong" and "0-2" on one line: the card fonts map U+2011
// (non-breaking hyphen) to their ordinary hyphen glyph.
const keepHyphens = (text) => text.replace(/([\p{L}\p{N}])-(?=[\p{L}\p{N}])/gu, "$1\u2011");

// The page description often opens with a generated line that repeats the
// headline or the date ("Gyeongnam FC 0-2 Seoul E-Land, K League 2 Round 34,
// November 29, 2026."). Drop that sentence and keep whole sentences that fit in
// two lines. If the description was already cut mid-sentence, end on a whole
// word with an ellipsis.
export function trimDek(dek, headline, locale = "en") {
  if (!dek) return undefined;
  // Japanese has no spaces between words, so a line holds fewer characters.
  const limit = locale === "ja" ? 64 : locale === "ko" ? 92 : 150;
  const sentences = dek.match(/[^.!?。！？]+[.!?。！？]+(?:\s+|$)|[^.!?。！？]+$/g) ?? [];
  const first = sentences[0] ?? "";
  if (first.includes(headline) || /20\d\d/.test(first)) sentences.shift();
  let out = "";
  for (const sentence of sentences) {
    const complete = /[.!?。！？]\s*$/.test(sentence) && !/…\s*$/.test(sentence);
    if (complete && (out + sentence).length <= limit) {
      out += sentence;
      continue;
    }
    if (!out) {
      const words = sentence.replace(/…\s*$/, "").trim().slice(0, limit);
      const cut = words.lastIndexOf(" ");
      out = `${(cut > 30 ? words.slice(0, cut) : words).replace(/[,;:、]$/, "")}…`;
    }
    break;
  }
  out = out.trim();
  return out.length >= (locale === "ja" ? 20 : 30) ? out : undefined;
}

export function cardTree({ headline: rawHeadline, kicker, dek: rawDek, date, locale, mark, crests }) {
  const headline = keepHyphens(rawHeadline);
  const trimmed = trimDek(rawDek, rawHeadline, locale);
  const dek = trimmed && keepHyphens(trimmed);
  const serif = locale === "ko" ? "Gowun Batang" : locale === "ja" ? "Noto Serif JP" : "Newsreader";
  const size = headlineSize(headline, locale);
  const showDek = dek && [...headline].length <= (isCjk(locale) ? 30 : 60);
  // Satori sizes boxes without subtracting padding, so the margins are laid out
  // as an explicit inner frame instead.
  return el("div", { width: W, height: H, display: "flex", background: PAPER, fontFamily: locale === "ja" ? "Pretendard, Noto Serif JP" : "Pretendard" }, [
    el(
    "div",
    { width: W - 140, height: H - 106, marginLeft: 70, marginTop: 56, display: "flex", flexDirection: "column" },
    [
      el("div", { display: "flex", width: "100%", alignItems: "flex-start", justifyContent: "space-between" }, [
        el(
          "div",
          { display: "flex", color: ACCENT, fontSize: 24, letterSpacing: isCjk(locale) ? 0 : 3, textTransform: isCjk(locale) ? "none" : "uppercase", maxWidth: crests ? 820 : 900 },
          kicker,
        ),
        crests
          ? el(
              "div",
              { display: "flex", alignItems: "center", marginTop: -14 },
              [
                { type: "img", props: { src: crests[0], width: 76, height: 76, style: { objectFit: "contain" } } },
                el("div", { display: "flex", margin: "0 12px", fontFamily: "Newsreader", fontWeight: 600, fontSize: 24, color: MUTED }, "v"),
                { type: "img", props: { src: crests[1], width: 76, height: 76, style: { objectFit: "contain" } } },
              ],
            )
          : { type: "img", props: { src: mark, width: 64, height: 64, style: { marginTop: -8 } } },
      ]),
      el(
        "div",
        { display: "flex", marginTop: 22, fontFamily: `${serif}, Gowun Batang, Pretendard, Noto Serif JP`, fontWeight: 600, fontSize: size, lineHeight: 1.06, letterSpacing: isCjk(locale) ? -1 : -1.5, color: INK, maxWidth: 1040, wordBreak: isCjk(locale) ? "keep-all" : "normal" },
        headline,
      ),
      showDek
        ? el(
            "div",
            { display: "block", marginTop: 22, fontFamily: `${serif}, Gowun Batang, Pretendard, Noto Serif JP`, fontWeight: 600, fontSize: 30, lineHeight: 1.35, color: "#33353c", maxWidth: 1000, lineClamp: 2, wordBreak: isCjk(locale) ? "keep-all" : "normal" },
            dek,
          )
        : el("div", { display: "flex" }, ""),
      el("div", { display: "flex", flexGrow: 1 }, ""),
      el("div", { display: "flex", height: 7, borderTop: `2px solid ${INK}`, borderBottom: `2px solid ${INK}` }, ""),
      el("div", { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 20 }, [
        el("div", { display: "flex", fontFamily: "Newsreader", fontWeight: 700, fontSize: 34, color: INK }, "Seoul E-Land Digest"),
        el("div", { display: "flex", fontSize: 22, color: MUTED }, `${date}${date ? "  ·  " : ""}${locale.toUpperCase()}`),
      ]),
    ],
    ),
  ]);
}

async function loadAssets(root) {
  const fontDir = join(root, "scripts/og-fonts");
  const font = (file) => readFile(join(fontDir, file));
  const fonts = [
    { name: "Newsreader", data: await font("Newsreader-SemiBold.ttf"), weight: 600, style: "normal" },
    { name: "Newsreader", data: await font("Newsreader-Bold.ttf"), weight: 700, style: "normal" },
    { name: "Gowun Batang", data: await font("GowunBatang-Bold.ttf"), weight: 600, style: "normal" },
    { name: "Pretendard", data: await font("Pretendard-Bold.ttf"), weight: 400, style: "normal" },
    { name: "Noto Serif JP", data: await font("NotoSerifJP-Bold.ttf"), weight: 600, style: "normal", lang: "ja-JP" },
  ];
  const markPng = await sharp(join(root, "../brand/leopard-stencil-navy-1024.png")).resize(128, 128).png().toBuffer();
  return { fonts, mark: `data:image/png;base64,${markPng.toString("base64")}` };
}

// Crests are rasterised once each (SVG or PNG from site/public) to 152px PNG
// data URIs, trimmed to their own outline so every badge sits at the same size.
const crestCache = new Map();
async function crestData(root, path) {
  if (!crestCache.has(path)) {
    crestCache.set(
      path,
      (async () => {
        try {
          const png = await sharp(join(root, "public", path), { density: 300 })
            .trim()
            .resize(152, 152, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .png()
            .toBuffer();
          return `data:image/png;base64,${png.toString("base64")}`;
        } catch {
          return undefined;
        }
      })(),
    );
  }
  return crestCache.get(path);
}

export async function renderCard(data, assets) {
  const svg = await satori(cardTree({ ...data, mark: assets.mark }), { width: W, height: H, fonts: assets.fonts });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer();
}

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

export default function shareCards({ base = "/" } = {}) {
  const basePath = base.replace(/\/$/, "");
  return {
    name: "seoul-eland-share-cards",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const root = fileURLToPath(new URL("../..", import.meta.url));
        const assets = await loadAssets(root);
        const jobs = [];
        for await (const file of htmlFiles(outDir)) {
          const html = await readFile(file, "utf8");
          const image = meta(html, "property", "og:image");
          if (!image) continue;
          const imagePath = new URL(image).pathname;
          const relative = imagePath.startsWith(`${basePath}/og/`) ? imagePath.slice(basePath.length) : undefined;
          if (!relative) continue;
          const locale = (html.match(/<html lang="([a-z]{2})/)?.[1] ?? "en").replace(/[^a-z]/g, "");
          const pagePath = relative.replace(/^\/og/, "").replace(/\.png$/, "");
          const section = pagePath.replace(/^\/(pt|ko|ja)\//, "/").split("/")[1];
          const { headline, kicker } = splitTitle(meta(html, "property", "og:title") ?? "", section);
          const crestPaths = meta(html, "name", "share-crests")?.split("|");
          const crests = crestPaths?.length === 2 ? await Promise.all(crestPaths.map((p) => crestData(root, p))) : undefined;
          jobs.push({
            out: join(outDir, relative),
            data: {
              crests: crests?.every(Boolean) ? crests : undefined,
              headline,
              kicker: kicker ?? KICKERS[section]?.[locale] ?? "Seoul E-Land Digest",
              dek: meta(html, "name", "description"),
              date: formatDate(meta(html, "property", "article:published_time"), locale),
              locale,
            },
          });
        }
        let done = 0;
        const worker = async () => {
          for (let job = jobs.shift(); job; job = jobs.shift()) {
            await mkdir(dirname(job.out), { recursive: true });
            await writeFile(job.out, await renderCard(job.data, assets));
            done += 1;
          }
        };
        await Promise.all(Array.from({ length: 4 }, worker));
        logger.info(`${done} share cards written to /og/`);
      },
    },
  };
}
