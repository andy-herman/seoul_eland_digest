import type { APIContext } from "astro";
import { safeGetCollection } from "../../lib/safeContent";
import { getPreMatchPreviews } from "../../lib/prematchPreviews";
import { jaDigestMeta } from "../../lib/koDigestMeta";

type FeedItem = { title: string; link: string; pubDate: Date; description: string; category: string };
function escapeXml(value: string) { return value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;").replace(/'/g,"&apos;"); }
export async function GET(context: APIContext) {
  const site = (context.site ?? new URL("https://seoulelanddigest.com")).href.replace(/\/$/, "");
  const digests = await safeGetCollection("digestsJa");
  const digestItems: FeedItem[] = digests.map((digest) => { const slug = digest.id.replace(/\.md$/, ""); const meta = jaDigestMeta(digest); return { title: meta.feedTitle, link: `${site}/ja/rounds/${slug}`, pubDate: digest.data.date, description: meta.description, category: "match-report" }; });
  const previewItems: FeedItem[] = getPreMatchPreviews("ja").filter((preview)=>preview.data.date).map((preview)=>({ title: preview.title, link: `${site}/ja/previews/${preview.slug}`, pubDate: new Date(`${preview.data.date}T00:00:00Z`), description: preview.description, category: "preview" })).filter((item)=>!Number.isNaN(item.pubDate.getTime()));
  const guides = await safeGetCollection("guidesJa");
  const guideItems: FeedItem[] = guides.map((guide)=>({ title: guide.data.title, link: `${site}/ja/guides/${guide.id.replace(/\.md$/,"")}`, pubDate: guide.data.date, description: guide.data.description, category: "guide" }));
  const articles = await safeGetCollection("articlesJa");
  const articleItems: FeedItem[] = articles.map((article)=>({ title: article.data.title, link: `${site}/ja/articles/${article.id.replace(/\.md$/,"")}`, pubDate: article.data.date, description: article.data.description, category: "article" }));
  const items = [...digestItems, ...previewItems, ...guideItems, ...articleItems].sort((a,b)=>b.pubDate.getTime()-a.pubDate.getTime());
  const itemXml = items.map((item)=>`    <item>\n      <title>${escapeXml(item.title)}</title>\n      <link>${escapeXml(item.link)}</link>\n      <guid isPermaLink="true">${escapeXml(item.link)}</guid>\n      <pubDate>${item.pubDate.toUTCString()}</pubDate>\n      <description>${escapeXml(item.description)}</description>\n      <category>${escapeXml(item.category)}</category>\n    </item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>Seoul E-Land Digest 日本語版</title>\n    <link>${escapeXml(site)}/ja/</link>\n    <atom:link href="${escapeXml(site)}/ja/rss.xml" rel="self" type="application/rss+xml" />\n    <description>ソウルイーランドFCの試合レビュー、プレビュー、ガイドを日本語で。</description>\n    <language>ja</language>\n    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n${itemXml}\n  </channel>\n</rss>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
