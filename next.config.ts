import type { NextConfig } from "next";

const BLOG = "https://cintu07.github.io";

// the site's pages are static html built by portfolio-mocks/tools/pink.py into public/site. these rewrites
// serve them at clean urls, ahead of the old app routes. /sandbox, /lab and /api stay next.js.
const PAGES = ["now", "made", "open-source"];   // /words and /words/<slug> are routes, filled from the blog

// files whose contents never change under the same name are cached for a year. the drawings, the track
// and the share card can change, so browsers keep them a month and refresh in the background after that
const YEAR = "public, max-age=31536000, immutable";
const MONTH = "public, max-age=2592000, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: YEAR }] },
      // the pages link it as style.css?v=<hash of the css>, so a new stylesheet gets a new address
      { source: "/site/style.css", headers: [{ key: "Cache-Control", value: YEAR }] },
      { source: "/art/:path*", headers: [{ key: "Cache-Control", value: MONTH }] },
      { source: "/bg-music.mp3", headers: [{ key: "Cache-Control", value: MONTH }] },
      { source: "/og-royal.png", headers: [{ key: "Cache-Control", value: MONTH }] },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/site/index.html" },
        ...PAGES.map((page) => ({ source: `/${page}`, destination: `/site/${page}/index.html` })),
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  // the writing lives on the blog for now. temporary, so the /blog pages
  // here can come back by deleting these two entries.
  async redirects() {
    return [
      // pawann.dev is the address. the vercel one serves the same pages, and two copies of a page split
      // its ranking, so every request there is sent to the same path on pawann.dev.
      {
        source: "/:path*",
        has: [{ type: "host", value: "pawann.vercel.app" }],
        destination: "https://pawann.dev/:path*",
        permanent: true,
      },
      { source: "/blog", destination: `${BLOG}/`, permanent: false },
      { source: "/blog/:slug", destination: `${BLOG}/posts/:slug/`, permanent: false },
      // the old pages, now part of the pink site
      { source: "/experience", destination: "/now", permanent: false },
      { source: "/projects", destination: "/made", permanent: false },
    ];
  },
};

export default nextConfig;
