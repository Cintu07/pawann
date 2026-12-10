import { POSTS_TAG, POSTS_URL } from "@/lib/blog";

// the blog's posts.json carries each post's markdown and the html the blog renders from it.
// /words and /words/[slug] read the html, so a post looks here the way it does there, with the
// same figures, tables and highlighted code, inside this site's pages.
export type BlogEntry = {
  slug: string;
  title: string;
  date: string;
  description: string;
  minutes: number;
  url: string;
  standfirst?: string;
  html?: string;
};

export async function blogEntries(): Promise<BlogEntry[] | null> {
  try {
    const res = await fetch(POSTS_URL, { next: { revalidate: 300, tags: [POSTS_TAG] } });
    if (!res.ok) return null;
    const list = (await res.json()) as BlogEntry[];
    return Array.isArray(list) && list.length ? list : null;
  } catch {
    return null;
  }
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const monthYear = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).toLowerCase();

/** fills %%KEY%% in a template. values in `raw` go in as they are, the rest are escaped */
export function fill(template: string, values: Record<string, string>, raw: string[] = []) {
  return template.replace(/%%([A-Z]+)%%/g, (whole, key: string) =>
    key in values ? (raw.includes(key) ? values[key] : esc(values[key])) : whole);
}

export function page(html: string, status = 200) {
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate" },
  });
}

export { esc };
