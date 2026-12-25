import Link from "next/link";
import { Download } from "lucide-react";
import { sumCounts, type DailyCounts } from "@/src/analytics/counters";
import { ADMIN_PERIODS, type AdminPeriod } from "@/src/admin/period";
import { changeOf, chartPoints, METRICS, type Metric } from "@/src/admin/summary";
import { Card } from "@/src/admin/charts/Card";
import { formatCount } from "@/src/admin/charts/format";
import { MetricChart } from "@/src/admin/charts/MetricChart";
import { Trend } from "@/src/admin/charts/Trend";
import { AgentsSection } from "@/src/admin/sections/AgentsSection";
import { DesignSection } from "@/src/admin/sections/DesignSection";
import { ExportsSection } from "@/src/admin/sections/ExportsSection";
import { ProblemsSection } from "@/src/admin/sections/ProblemsSection";
import { ProjectSection } from "@/src/admin/sections/ProjectSection";
import { VisitsSection } from "@/src/admin/sections/VisitsSection";
import styles from "@/src/admin/admin.module.css";

function adminHref(period: AdminPeriod, metric: Metric) {
  return `/admin?days=${period}&metric=${metric.id}`;
}

export function AdminDashboard({
  period,
  metric,
  dailyCounts,
}: {
  period: AdminPeriod;
  metric: Metric;
  /** Twice the period: the one before it comes first. */
  dailyCounts: DailyCounts[] | null;
}) {
  return (
    <main className="flex-1 bg-bg px-4 pt-8 pb-20 text-text sm:pt-10">
      <div className="mx-auto max-w-6xl">
        <div className={styles.toolbar}>
          <h1 className="gradient-text text-4xl font-extrabold tracking-[-0.05em]">Analytics.</h1>
          <div className={styles.controls}>
            <nav aria-label="Period" className={styles.periods}>
              {ADMIN_PERIODS.map((days) => (
                <Link
                  key={days}
                  href={adminHref(days, metric)}
                  aria-current={days === period ? "page" : undefined}
                  className={`${styles.period} ${styles.selected}`}
                >
                  {days} days
                </Link>
              ))}
            </nav>
            {dailyCounts && (
              <a
                href={`/admin/analytics.csv?days=${period}`}
                download
                aria-label="Download CSV"
                className="btn-secondary size-9.5 p-0"
              >
                <Download size={16} aria-hidden />
              </a>
            )}
          </div>
        </div>
        {dailyCounts ? (
          <Analytics period={period} metric={metric} dailyCounts={dailyCounts} />
        ) : (
          <p className="mt-10 text-muted">
            No Redis store is connected, so nothing is counted. Set <code>KV_REST_API_URL</code> and{" "}
            <code>KV_REST_API_TOKEN</code>.
          </p>
        )}
      </div>
    </main>
  );
}

function Analytics({
  period,
  metric,
  dailyCounts,
}: {
  period: AdminPeriod;
  metric: Metric;
  dailyCounts: DailyCounts[];
}) {
  const previous = dailyCounts.slice(0, -period);
  const current = dailyCounts.slice(-period);
  const totals = sumCounts(current);
  // Today is only partly over, so the trend leaves out the last day of both periods.
  const fullDays = sumCounts(current.slice(0, -1));
  const fullDaysBefore = sumCounts(previous.slice(0, -1));
  const { points, daysPerPoint } = chartPoints(current, previous, metric.count);

  return (
    <>
      <nav aria-label="Chart" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {METRICS.map((tile) => (
          <Link
            key={tile.id}
            href={adminHref(period, tile)}
            scroll={false}
            aria-current={tile.id === metric.id ? "page" : undefined}
            // On phones the trend sits beside the number, since the label needs the whole width.
            className={`${styles.tile} ${styles.selected} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-1 gap-y-1 rounded-xl p-3 sm:p-4`}
          >
            <span className="col-span-2 text-sm text-muted sm:col-span-1">{tile.label}</span>
            <span className="col-start-2 row-start-2 sm:row-start-1">
              <Trend
                change={changeOf(tile.count(fullDays), tile.count(fullDaysBefore))}
                lowerIsBetter={"lowerIsBetter" in tile}
              />
            </span>
            <span className="col-start-1 row-start-2 text-3xl font-semibold tabular-nums sm:col-span-2">
              {formatCount(tile.count(totals))}
            </span>
          </Link>
        ))}
      </nav>

      <Card className="mt-4">
        <MetricChart label={metric.label} points={points} daysPerPoint={daysPerPoint} />
      </Card>

      <VisitsSection totals={totals} />
      <ExportsSection totals={totals} />
      <DesignSection totals={totals} />
      <ProblemsSection totals={totals} />
      <AgentsSection totals={totals} />
      <ProjectSection days={current} />
    </>
  );
}
