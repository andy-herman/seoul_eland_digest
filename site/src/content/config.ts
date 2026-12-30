import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const digestSchema = z.object({
  date: z.coerce.date(),
  round: z.number(),
  team: z.string().default("Seoul E-Land FC"),
  season: z.coerce.number(),
  opponent: z.string(),
  venue: z.enum(["home", "away", "neutral"]).default("home"),
  result: z.string(), // e.g. "W 2-1"
  // Playoff reviews keep a numeric `round` (35 semi-final, 36 final) for sorting
  // and set `stage`, which the pages show in place of "Round N".
  stage: z.string().optional(),
  tags: z.array(z.string()).default([]),
  // Optional hand-written "At a glance" bullets, shown above the report.
  summary: z.array(z.string()).optional(),
});

const digests = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/digests" }),
  schema: digestSchema,
});

const digestsPt = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/digests-pt" }),
  schema: digestSchema,
});

const digestsKo = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/digests-ko" }),
  schema: digestSchema,
});

const digestsJa = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/digests-ja" }),
  schema: digestSchema,
});

const players = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/players" }),
  schema: z
    .object({
      name_en: z.string().optional(),
      name_kr: z.string().optional(),
      position: z.string().optional(),
      number: z.number().optional(),
    })
    .passthrough(),
});

const places = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/places" }),
  schema: z
    .object({
      city: z.string().optional(),
      capacity: z.number().optional(),
    })
    .passthrough(),
});

const koreanCupSchema = z.object({
  title: z.string(),
  order: z.number().default(0),
  description: z.string().default(""),
  date: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
});

const koreanCup = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/korean-cup" }),
  schema: koreanCupSchema,
});

const koreanCupPt = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/korean-cup-pt" }),
  schema: koreanCupSchema,
});

const koreanCupKo = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/korean-cup-ko" }),
  schema: koreanCupSchema,
});

const koreanCupJa = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/korean-cup-ja" }),
  schema: koreanCupSchema,
});

const guideSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  category: z.string().default("guide"),
  /** Date of the last substantive revision; shown as "Updated" beside the first-published date. */
  updated: z.coerce.date().optional(),
  /** Optional illustration under public/, for cards and the homepage. */
  art: z.string().optional(),
  artAlt: z.string().optional(),
  artCredit: z.string().optional(),
  order: z.number().default(0),
  tags: z.array(z.string()).default([]),
});

const guides = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides" }),
  schema: guideSchema,
});

const guidesPt = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides-pt" }),
  schema: guideSchema,
});

const guidesKo = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides-ko" }),
  schema: guideSchema,
});

const guidesJa = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides-ja" }),
  schema: guideSchema,
});

const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  /** Series the piece belongs to, e.g. "Season Review" or "Chasing K1 Weekly". */
  series: z.string().default("Feature"),
  /** Date of the last substantive revision of an evergreen piece; shown beside the publish date. */
  updated: z.coerce.date().optional(),
  /** Roster slug of the featured player; renders the squad card at the top. */
  player: z.string().optional(),
  /** Short label shown on the card and list, e.g. "Part 1". */
  part: z.string().optional(),
  /** Optional custom Open Graph preview image path under public/. */
  ogImage: z.string().optional(),
  /** Optional illustration under public/, shown beside the piece on the homepage. */
  art: z.string().optional(),
  artAlt: z.string().optional(),
  /** Credit line under the image, e.g. "Illustration: Seoul E-Land Digest" or a photographer. */
  artCredit: z.string().optional(),
  order: z.number().default(0),
  tags: z.array(z.string()).default([]),
});

const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles" }),
  schema: articleSchema,
});

const articlesPt = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles-pt" }),
  schema: articleSchema,
});

const articlesKo = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles-ko" }),
  schema: articleSchema,
});

const articlesJa = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles-ja" }),
  schema: articleSchema,
});

export const collections = {
  digests,
  digestsPt,
  digestsKo,
  digestsJa,
  players,
  places,
  koreanCup,
  koreanCupPt,
  koreanCupKo,
  koreanCupJa,
  guides,
  guidesPt,
  guidesKo,
  guidesJa,
  articles,
  articlesPt,
  articlesKo,
  articlesJa,
};
