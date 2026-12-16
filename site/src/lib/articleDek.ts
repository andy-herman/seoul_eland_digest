// The standfirst under an article headline comes from the `description`
// frontmatter, which is also the search snippet. Many descriptions are simply
// the opening paragraph, sometimes cut off with "...". Printing that above the
// same paragraph reads as filler, so the page only shows the standfirst when it
// says something the opening does not.

function plain(text: string): string {
  return text
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function openingParagraph(body: string): string {
  const blocks = body
    .replace(/^---[\s\S]*?---\s*/, "")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b && !/^(#|!\[|<|\||>|-{3,}|\*\*[^*]+\*\*$)/.test(b));
  return blocks[0] ?? "";
}

export function showDek(description: string | undefined, body: string | undefined): boolean {
  if (!description?.trim()) return false;
  if (!body) return true;
  const dek = plain(description).replace(/(\.\.\.|…)$/, "").trim();
  const lead = plain(openingParagraph(body));
  if (!dek || !lead) return true;
  const probe = dek.slice(0, Math.min(80, dek.length));
  return !lead.startsWith(probe);
}
