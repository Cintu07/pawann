import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { kv } from "@vercel/kv";

// the visitor count. GET only reads it. POST counts the caller, at most once per person:
// - a first party cookie, kept a year, marks a browser that has been counted
// - for a browser that drops cookies, a hash of the day, its network address and its user agent is kept
//   for 48 hours, so refreshes and new tabs that day are not counted again. the address itself is never stored
// - crawlers and link preview fetchers are skipped, and only the page's own script posts here, so a bare
//   request for the html counts nothing
// the old counter (portfolio_visits_fresh) went up on every GET, so every refresh and every tab focus added
// one. the new total starts at 31,202, the number the old site was showing (pavan's figure; the old key read 25,313).

const TOTAL = "visitors:total";
const START = 31202;
const COOKIE = "pv";
const YEAR = 60 * 60 * 24 * 365;
const SEEN_FOR = 60 * 60 * 48;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|slack|embedly|headless|lighthouse|pingdom|curl|wget|python|node-fetch|go-http/i;

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

async function total(): Promise<number> {
  let n = await kv.get<number>(TOTAL);
  if (n == null) {
    // first use: start from the old site's number, once
    await kv.set(TOTAL, START, { nx: true });
    n = (await kv.get<number>(TOTAL)) ?? START;
  }
  return n;
}

export async function GET() {
  try {
    return NextResponse.json({ visitors: await total() }, { headers: noStore });
  } catch {
    return NextResponse.json({ visitors: null }, { headers: noStore });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") ?? "";
    if (!ua || BOT.test(ua)) return NextResponse.json({ visitors: await total(), counted: false }, { headers: noStore });
    if (req.cookies.get(COOKIE)) return NextResponse.json({ visitors: await total(), counted: false }, { headers: noStore });

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
    const day = new Date().toISOString().slice(0, 10);
    const salt = process.env.VISIT_SALT ?? "pawann.dev visitors";
    const seen = "visitors:seen:" + createHash("sha256").update(`${salt}|${day}|${ip}|${ua}`).digest("hex").slice(0, 32);

    await total();   // make sure the carried over total exists before the first increment
    const fresh = await kv.set(seen, 1, { nx: true, ex: SEEN_FOR });
    const visitors = fresh ? await kv.incr(TOTAL) : await total();

    const res = NextResponse.json({ visitors, counted: Boolean(fresh) }, { headers: noStore });
    res.cookies.set(COOKIE, "1", { maxAge: YEAR, httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    return res;
  } catch {
    return NextResponse.json({ visitors: null, counted: false }, { headers: noStore });
  }
}
