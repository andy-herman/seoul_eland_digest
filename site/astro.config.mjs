import { readdirSync } from "node:fs";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import remarkWikiLink from "remark-wiki-link";
import { visit } from "unist-util-visit";
import shareCards from "./src/integrations/shareCards.mjs";
import { KEEP_TOGETHER, tableLayout } from "./src/lib/tableLayout.mjs";

// The production domain is the default so canonical URLs, OG tags, the sitemap
// and the RSS feed come out right on Vercel builds, where SITE_URL is not set.
const site = process.env.SITE_URL ?? "https://seoulelanddigest.com";
const base = process.env.SITE_BASE?.trim() || "/";
const linkBase = base === "/" ? "" : base.replace(/\/$/, "");

// Only slugs that actually generate a page belong here. Player pages come from
// getOfficialRosterWithPhotos(), so squad members only. Anything listed here
// without a page becomes a link to a 404; anything omitted renders as plain
// text, which is why the manager (Kim Do-gyun) is deliberately absent. Add him
// back the day a staff page exists.
// Players who left mid-season (Francisco Geraldes, Park Jin-young) drop off the
// official roster, so they have no page and are left out here too.
const playerSlugs = new Set([
  "ahn-joo-wan",
  "bae-jin-woo",
  "bae-seo-jun",
  "baek-ji-woong",
  "byeon-gyeong-jun",
  "caio-marcelo",
  "alan-carius",
  "carius",
  "cho-jun-hyun",
  "choi-rang",
  "eom-ye-hun",
  "euller",
  "gabriel",
  "gabriel-santos",
  "hong-seok-jun",
  "hwang-jae-yun",
  "kang-hyeon-je",
  "kang-min-jae",
  "kang-young-seok",
  "kim-hyun",
  "kim-hyun-woo",
  "kim-joo-hwan",
  "kim-min-kyu",
  "kim-oh-kyu",
  "kim-tae-san",
  "kim-woo-bin",
  "lee-ju-hyeok",
  "min-sung-jun",
  "oh-in-pyo",
  "osmar",
  "park-chang-hwan",
  "park-jae-hwan",
  "park-jae-yong",
  "park-sun-woo",
  "seo-jin-seok",
  "son-hyuk-chan",
  "yang-seung-min",
  "yoon-seok-ju",
  "yun-seok-ju",
  "ahn-joo-wan",
  "bae-seo-jun",
  "oh-in-pyo",
]);

const placeSlugs = new Set(["mokdong-stadium"]);
const teamSlugs = new Set([
  "ansan-greeners",
  "busan-ipark",
  "cheonan",
  "chungnam-asan",
  "daegu",
  "gimpo-citizen",
  "gyeongnam",
  "hwaseong-fc",
  "k-league-2-2026",
  "paju-frontier",
  "suwon-bluewings",
  "suwon-fc",
  "yongin",
  "yongin-fc",
]);

// Short forms that appear in the vault prose but are not the page slug.
const playerAliases = new Map([
  ["carius", "alan-carius"],
  ["gabriel", "gabriel-santos"],
  ["yun-seok-ju", "yoon-seok-ju"],
]);

// Preview slugs are read from disk so round previews, the season preview and
// the club report all resolve without anyone maintaining a second list.
function readPreviewSlugs() {
  try {
    return new Set(
      readdirSync(new URL("./src/content/prematch-previews", import.meta.url))
        .filter((f) => f.endsWith(".md"))
        .map((f) => slugify(f)),
    );
  } catch {
    return new Set();
  }
}

function slugify(name) {
  return name
    .replace(/\.md$/i, "")
    .normalize("NFD") // split accented characters so Cariús slugifies to carius
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const previewSlugs = readPreviewSlugs();

// Returned when a wikilink names something with no page on the site. Those
// render as plain text rather than as a link to a URL that 404s.
const UNRESOLVED = "__unresolved-wikilink__";

function resolveWikiLink(name) {
  const slug = slugify(name);

  if (/^2026-r\d+-seoul-e-land-digest$/.test(slug)) {
    return `rounds/${name.replace(/\.md$/i, "").replace(/ /g, "-").toLowerCase()}`;
  }

  if (previewSlugs.has(slug)) return `previews/${slug}`;
  if (playerAliases.has(slug)) return `players/${playerAliases.get(slug)}`;
  if (playerSlugs.has(slug)) return `players/${slug}`;
  if (placeSlugs.has(slug)) return `places/${slug}`;
  if (teamSlugs.has(slug)) return `teams/${slug === "yongin-fc" ? "yongin" : slug}`;

  return UNRESOLVED;
}

// remark-wiki-link always emits an anchor. Anything we could not resolve gets
// downgraded here to a plain span, which matches how the pre-match preview
// renderer already treats wikilinks.
function remarkUnresolvedWikiLinksAsText() {
  return (tree) => {
    visit(tree, "wikiLink", (node) => {
      if (node.data?.permalink !== UNRESOLVED) return;
      node.data.hName = "span";
      node.data.hProperties = {};
    });
  };
}

// Round digests and Korean Cup pieces open with a "# Title" line, but their page
// templates already render the title as the page's h1. Dropping the markdown
// copy leaves one h1 per page (the digest copy was only hidden with CSS, and the
// Korean Cup copy showed the title twice).
function rehypeDropLeadingH1() {
  return (tree) => {
    const first = tree.children.findIndex((node) => node.type === "element");
    if (first !== -1 && tree.children[first].tagName === "h1") tree.children.splice(first, 1);
  };
}

// Korean content links to the Korean edition wherever it has the page, so the
// HTML that crawlers read already points at /ko/ (players always; rounds and
// previews once their Korean version exists).
function readEditionSlugs(dir) {
  try {
    return new Set(
      readdirSync(new URL(`./src/content/${dir}`, import.meta.url))
        .filter((f) => f.endsWith(".md"))
        .map((f) => (dir.startsWith("digests-") ? f.replace(/\.md$/i, "").replace(/ /g, "-").toLowerCase() : slugify(f))),
    );
  } catch {
    return new Set();
  }
}

function rehypeKoreanEditionLinks() {
  const koRounds = readEditionSlugs("digests-ko");
  const koPreviews = readEditionSlugs("prematch-previews-ko");
  return (tree, file) => {
    const source = String(file.path ?? file.history?.[0] ?? "");
    if (!/[\\/]content[\\/][^\\/]+-ko[\\/]/.test(source)) return;
    visit(tree, "element", (node) => {
      if (node.tagName !== "a" || typeof node.properties?.href !== "string") return;
      const href = node.properties.href;
      if (!href.startsWith(`${linkBase}/`)) return;
      const path = href.slice(linkBase.length);
      const match = path.match(/^\/(players|rounds|previews)\/([^/?#]+)\/?([?#].*)?$/);
      if (!match) return;
      const [, section, slug, rest = ""] = match;
      const hasKorean =
        section === "players" || (section === "rounds" ? koRounds.has(slug) : koPreviews.has(slug));
      if (hasKorean) node.properties.href = `${linkBase}/ko/${section}/${slug}${rest}`;
    });
  };
}

// Japanese content (digests-ja, articles-ja, ...) links to the Japanese edition
// the same way as Korean: players always, rounds and previews once their
// Japanese version exists.
function rehypeJapaneseEditionLinks() {
  const jaRounds = readEditionSlugs("digests-ja");
  const jaPreviews = readEditionSlugs("prematch-previews-ja");
  return (tree, file) => {
    const source = String(file.path ?? file.history?.[0] ?? "");
    if (!/[\\/]content[\\/][^\\/]+-ja[\\/]/.test(source)) return;
    visit(tree, "element", (node) => {
      if (node.tagName !== "a" || typeof node.properties?.href !== "string") return;
      const href = node.properties.href;
      if (!href.startsWith(`${linkBase}/`)) return;
      const path = href.slice(linkBase.length);
      const match = path.match(/^\/(players|rounds|previews)\/([^/?#]+)\/?([?#].*)?$/);
      if (!match) return;
      const [, section, slug, rest = ""] = match;
      const hasJapanese =
        section === "players" || (section === "rounds" ? jaRounds.has(slug) : jaPreviews.has(slug));
      if (hasJapanese) node.properties.href = `${linkBase}/ja/${section}/${slug}${rest}`;
    });
  };
}

// Portuguese content (digests-pt, articles-pt, guides-pt, ...) links to the
// Portuguese edition the same way: players always (every roster player has a
// page under /pt/players), rounds and previews once their Portuguese version
// exists, so the rewrite never points at a page that does not exist. The
// sections are passed as an option on purpose: Astro only re-renders cached
// content when the markdown config it can see changes, so widening or
// narrowing this list must show up in the config, not just in the code.
function rehypePortugueseEditionLinks({ sections = ["players"] } = {}) {
  const ptRounds = readEditionSlugs("digests-pt");
  const ptPreviews = readEditionSlugs("prematch-previews-pt");
  return (tree, file) => {
    const source = String(file.path ?? file.history?.[0] ?? "");
    if (!/[\\/]content[\\/][^\\/]+-pt[\\/]/.test(source)) return;
    visit(tree, "element", (node) => {
      if (node.tagName !== "a" || typeof node.properties?.href !== "string") return;
      const href = node.properties.href;
      if (!href.startsWith(`${linkBase}/`)) return;
      const path = href.slice(linkBase.length);
      const match = path.match(/^\/(players|rounds|previews)\/([^/?#]+)\/?([?#].*)?$/);
      if (!match) return;
      const [, section, slug, rest = ""] = match;
      if (!sections.includes(section)) return;
      const hasPortuguese =
        section === "players" || (section === "rounds" ? ptRounds.has(slug) : ptPreviews.has(slug));
      if (hasPortuguese) node.properties.href = `${linkBase}/pt/${section}/${slug}${rest}`;
    });
  };
}


// Article tables: wrap each one in a frame that scrolls sideways on phones and
// tag its columns (numbers right-aligned on one line, prose columns allowed to
// wrap, a pinned first column on wide tables). The rules live in
// src/lib/tableLayout.mjs so the preview renderer uses the same ones.
function hastText(node) {
  if (node.type === "text") return node.value;
  return (node.children ?? []).map(hastText).join("");
}

const TABLE_LABEL = { en: "Table, scrolls sideways", pt: "Tabela, role para o lado", ko: "표, 옆으로 넘겨 보기", ja: "表、横にスクロールできます" };

function keepTogether(node) {
  node.children = (node.children ?? []).flatMap((child) => {
    if (child.type === "element") {
      keepTogether(child);
      return [child];
    }
    if (child.type !== "text") return [child];
    const out = [];
    let last = 0;
    for (const m of child.value.matchAll(KEEP_TOGETHER)) {
      if (m.index > last) out.push({ type: "text", value: child.value.slice(last, m.index) });
      out.push({ type: "element", tagName: "span", properties: { className: ["nowrap"] }, children: [{ type: "text", value: m[0] }] });
      last = m.index + m[0].length;
    }
    if (last < child.value.length) out.push({ type: "text", value: child.value.slice(last) });
    return out.length ? out : [child];
  });
}

function rehypeTableFrames() {
  return (tree, file) => {
    const source = String(file.path ?? file.history?.[0] ?? "");
    const lang = /[\\/]content[\\/][^\\/]+-ko[\\/]/.test(source)
      ? "ko"
      : /[\\/]content[\\/][^\\/]+-ja[\\/]/.test(source)
        ? "ja"
        : /[\\/]content[\\/][^\\/]+-pt[\\/]/.test(source)
          ? "pt"
          : "en";
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "table" || !parent || index === undefined) return;
      if (parent.properties?.className?.includes?.("table-scroll")) return;
      const rows = [];
      visit(node, "element", (row) => {
        if (row.tagName !== "tr") return;
        rows.push(row.children.filter((c) => c.type === "element" && (c.tagName === "td" || c.tagName === "th")));
      });
      if (rows.length === 0) return;
      const [head, ...body] = rows;
      const { cols, sticky } = tableLayout(head.map(hastText), body.map((r) => r.map(hastText)));
      for (const row of rows) {
        row.forEach((cell, i) => {
          if (!cols[i]) return;
          const existing = cell.properties.className ?? [];
          cell.properties.className = [...(Array.isArray(existing) ? existing : [existing]), ...cols[i].split(" ")];
          // GFM writes alignment as an inline style; our column rules decide instead.
          if (cols[i] === "num") delete cell.properties.align;
          if (cols[i].startsWith("wrap")) keepTogether(cell);
        });
      }
      node.properties.className = ["data-table", ...(sticky ? ["sticky-first"] : [])];
      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties: { className: ["table-scroll", ...(cols.length >= 5 ? ["is-wide"] : [])], tabIndex: 0, role: "region", ariaLabel: TABLE_LABEL[lang] },
        children: [node],
      };
      return "skip";
    });
  };
}

export default defineConfig({
  site,
  base,
  integrations: [shareCards({ base })],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    remarkPlugins: [
      [
        remarkWikiLink,
        {
          pageResolver: (name) => [resolveWikiLink(name)],
          hrefTemplate: (permalink) => `${linkBase}/${permalink}`,
          aliasDivider: "|",
        },
      ],
      remarkUnresolvedWikiLinksAsText,
    ],
    rehypePlugins: [
      rehypeDropLeadingH1,
      rehypeKoreanEditionLinks,
      rehypeJapaneseEditionLinks,
      [rehypePortugueseEditionLinks, { sections: ["players", "rounds", "previews"] }],
      // Bump rules when src/lib/tableLayout.mjs changes: Astro's content cache
      // only re-renders markdown when this config visibly changes.
      [rehypeTableFrames, { rules: 5 }],
    ],
  },
});
