import { NextResponse } from "next/server";
import { collectNews } from "@/lib/news-feeds";
import type { NewsPayload } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * One request fans out to every feed. Successful results are cached for ten
 * minutes; if every feed is down we keep serving the last good snapshot and
 * mark it stale instead of showing an empty page.
 */
let cache: { at: number; payload: NewsPayload } | null = null;
const CACHE_MS = 10 * 60 * 1000;

export async function GET() {
  const now = Date.now();

  if (cache && now - cache.at < CACHE_MS) {
    return NextResponse.json({ ...cache.payload, stale: false });
  }

  const payload = await collectNews();
  const reachable = payload.sources.filter((source) => source.ok).length;

  if (reachable === 0) {
    if (cache) {
      return NextResponse.json({ ...cache.payload, stale: true });
    }
    return NextResponse.json(payload, { status: 503 });
  }

  cache = { at: now, payload };
  return NextResponse.json(payload);
}
