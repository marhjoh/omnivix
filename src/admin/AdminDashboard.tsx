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
  environment,
}: {
  period: AdminPeriod;
  metric: Metric;
  /** Twice the period: the one before it comes first. */
  dailyCounts: DailyCounts[] | null;
  environment: string;
}) {
  return (
    <main className="flex-1 bg-bg px-4 pt-12 pb-20 text-text sm:pt-16">
      <div className="mx-auto max-w-6xl">
        <h1 className="gradient-text text-5xl font-extrabold tracking-[-0.05em] sm:text-6xl">
          Analytics.
        </h1>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-xl border border-border bg-surface p-4">
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-muted">Environment</dt>
              <dd className="mt-0.5 font-medium capitalize">{environment}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Trends compare with</dt>
              <dd className="mt-0.5 font-medium">{period} days before, without today</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <nav aria-label="Period" className="flex flex-wrap gap-2">
              {ADMIN_PERIODS.map((days) => (
                <Link
                  key={days}
                  href={adminHref(days, metric)}
                  aria-current={days === period ? "page" : undefined}
                  className={`btn-secondary ${styles.selected}`}
                >
                  {days} days
                </Link>
              ))}
            </nav>
            {dailyCounts && (
              <a href={`/admin/analytics.csv?days=${period}`} download className="btn-secondary">
                <Download size={16} aria-hidden />
                CSV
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
      <nav aria-label="Chart" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {METRICS.map((tile) => (
          <Link
            key={tile.id}
            href={adminHref(period, tile)}
            scroll={false}
            aria-current={tile.id === metric.id ? "page" : undefined}
            className={`${styles.tile} ${styles.selected} rounded-xl p-4`}
          >
            <span className="block text-sm text-muted">{tile.label}</span>
            <span className="mt-1 flex items-center justify-between gap-2">
              <span className="text-3xl font-semibold tabular-nums">
                {formatCount(tile.count(totals))}
              </span>
              <Trend
                change={changeOf(tile.count(fullDays), tile.count(fullDaysBefore))}
                lowerIsBetter={"lowerIsBetter" in tile}
              />
            </span>
          </Link>
        ))}
      </nav>

      <Card className="mt-6">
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
