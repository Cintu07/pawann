import { WORDS_PAGE } from "@/lib/pink-templates";
import { blogEntries, esc, fill, monthYear, page } from "@/lib/pink-posts";

// every post on the blog, newest first, each opening at /words/<slug>
export async function GET() {
  const posts = await blogEntries();
  if (!posts) return Response.redirect("https://cintu07.github.io/", 307);
  const rows = [...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((p, i) =>
      `<li><a class="row" href="/words/${encodeURIComponent(p.slug)}"><span class="no">${String(i + 1).padStart(2, "0")}</span>` +
      `<span class="t light">${esc(p.title)}</span><span class="d">${esc(monthYear(p.date))}</span></a></li>`)
    .join("");
  return page(fill(WORDS_PAGE, { POSTS: rows }, ["POSTS"]));
}
