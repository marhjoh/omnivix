import type { NextRequest } from "next/server";
import { feedRoute } from "@/src/feeds/feedRoute";
import { countLimitHit } from "@/src/analytics/series";

export function GET(request: NextRequest) {
  return feedRoute(request, countLimitHit);
}
