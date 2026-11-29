import { getPosts } from "@/lib/blog";
import Home from "./HomeClient";

// each page names its own canonical; one set in the root layout would be inherited by every page
export const metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  // the home page only lists titles and dates. handing the client component the
  // whole post objects serialised every post's full text into this page's html.
  const posts = (await getPosts()).map(({ title, slug, date }) => ({ title, slug, date }));
  // react puts a <link> rendered here into <head> of the server html, on this page only
  return (
    <>
      <link rel="me" href="https://portfolios.here/pawan-kalyan" />
      <Home posts={posts} />
    </>
  );
}
