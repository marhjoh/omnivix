import { adminPeriod } from "@/src/admin/period";
import { analyticsCsv } from "@/src/admin/analyticsCsv";
import { withNewStars } from "@/src/admin/summary";
import { readCounts } from "@/src/analytics/counters";
import { errorResponse } from "@/src/api/errorResponses";
import type { NextRequest } from "next/server";

/** The dashboard's counters as CSV. proxy.ts checks the admin password first. */
export async function GET(request: NextRequest) {
  const days = adminPeriod(request.nextUrl.searchParams.get("days"));
  // One day more, so the first day's new stars have a day to compare with.
  const dailyCounts = await readCounts(days + 1);
  if (!dailyCounts) return errorResponse("No Redis store is connected.", 404);
  return new Response(analyticsCsv(withNewStars(dailyCounts).slice(1)), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="omnivix-analytics-${days}-days.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
