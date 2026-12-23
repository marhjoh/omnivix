import { adminPeriod } from "@/src/admin/period";
import { analyticsCsv } from "@/src/admin/analyticsCsv";
import { readCounts } from "@/src/analytics/counters";
import { errorResponse } from "@/src/api/errorResponses";
import type { NextRequest } from "next/server";

/** The dashboard's counters as CSV. proxy.ts checks the admin password first. */
export async function GET(request: NextRequest) {
  const days = adminPeriod(request.nextUrl.searchParams.get("days"));
  const dailyCounts = await readCounts(days);
  if (!dailyCounts) return errorResponse("No Redis store is connected.", 404);
  return new Response(analyticsCsv(dailyCounts), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="omnivix-analytics-${days}-days.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
