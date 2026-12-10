import { POST_PAGE } from "@/lib/pink-templates";
import { blogEntries, fill, monthYear, page } from "@/lib/pink-posts";

// one post, in this site's pages. the first visit asks whether to read here or on the blog
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const blog = `https://cintu07.github.io/posts/${encodeURIComponent(slug)}/`;
  const posts = await blogEntries();
  // the blog is the source of truth: if posts.json is unreachable or the post has no html yet, send the reader there
  if (!posts) return Response.redirect(blog, 307);
  const post = posts.find((p) => p.slug === slug);
  if (!post) return new Response(null, { status: 307, headers: { location: "/words" } });
  if (!post.html) return Response.redirect(post.url || blog, 307);
  const standfirst = post.standfirst ? `<div class="standfirst"><p>${post.standfirst}</p></div>` : "";
  return page(fill(POST_PAGE, {
    TITLE: post.title,
    DESCRIPTION: post.description,
    SLUG: post.slug,
    URL: post.url || blog,
    DATE: monthYear(post.date),
    MINUTES: String(post.minutes),
    STANDFIRST: standfirst,
    HTML: post.html,
  }, ["STANDFIRST", "HTML"]));
}
