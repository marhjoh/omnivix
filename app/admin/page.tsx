import type { Metadata } from "next";
import { AdminDashboard } from "@/src/admin/AdminDashboard";
import { adminPeriod } from "@/src/admin/period";
import { metricById, withNewStars } from "@/src/admin/summary";
import { SiteShell } from "@/src/site/SiteShell";
import { readCounts } from "@/src/analytics/counters";

export const metadata: Metadata = { title: "Analytics" };

/** Only reachable with the admin password, which proxy.ts checks on every request. */
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string | string[]; metric?: string | string[] }>;
}) {
  const query = await searchParams;
  const period = adminPeriod(query.days);
  // Twice the period, to compare it with the one before.
  const dailyCounts = await readCounts(period * 2);
  return (
    <SiteShell>
      <AdminDashboard
        period={period}
        metric={metricById(query.metric)}
        dailyCounts={dailyCounts && withNewStars(dailyCounts)}
        environment={process.env.VERCEL_ENV || "development"}
      />
    </SiteShell>
  );
}
