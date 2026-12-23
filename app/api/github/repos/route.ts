import type { NextRequest } from "next/server";
import { TTL_SHORT } from "@/src/github/cacheTimes";
import { getRepoLists } from "@/src/github/client";
import { githubRoute } from "@/src/github/githubRoute";
import { countLimitHit } from "@/src/analytics/series";

export function GET(request: NextRequest) {
  return githubRoute(request, {
    failure: "Couldn't load repositories from GitHub.",
    ttlMs: TTL_SHORT,
    load: getRepoLists,
    onLimitHit: countLimitHit,
  });
}
