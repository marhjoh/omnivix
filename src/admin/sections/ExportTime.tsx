import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount, formatShare } from "@/src/admin/charts/format";
import styles from "@/src/admin/charts/charts.module.css";
import { durationPercentile, type Totals } from "@/src/admin/summary";
import { DURATION_BUCKETS, SERIES } from "@/src/analytics/series";

export function ExportTime({ totals }: { totals: Totals }) {
  const buckets = DURATION_BUCKETS.map((bound, index) => ({
    from: DURATION_BUCKETS[index - 1] ?? 0,
    bound,
    count: totals[`${SERIES.duration}:${bound}`] ?? 0,
  }));
  const total = buckets.reduce((sum, { count }) => sum + count, 0);
  const max = Math.max(...buckets.map(({ count }) => count));
  return (
    <Card title="Export time">
      {total ? (
        <>
          <dl className="space-y-2 text-sm">
            <Figure label="Median" seconds={durationPercentile(totals, 0.5)} />
            <Figure label="95th percentile" seconds={durationPercentile(totals, 0.95)} />
          </dl>
          <ol className="mt-5 flex min-h-28 flex-1 border-b border-divider-strong">
            {buckets.map(({ from, bound, count }, index) => (
              <li
                key={bound}
                className={`${styles.hoverColumn} ${styles.timeColumn} relative flex flex-1 items-end justify-center px-px`}
                tabIndex={0}
              >
                <span
                  className="w-full max-w-6 rounded-t-sm bg-accent"
                  style={{ height: `${(count / max) * 100}%` }}
                  aria-hidden
                />
                <span
                  className={`${styles.tooltip} ${index < buckets.length / 2 ? "left-full" : "right-full"}`}
                >
                  <span className="block font-medium text-text">
                    {from}-{bound} s
                  </span>
                  <span className="block">
                    {formatCount(count)}{" "}
                    <span className="text-muted">({formatShare(count, total)})</span>
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <div className="relative mt-1.5 h-4 text-xs text-muted tabular-nums" aria-hidden>
            {[0, ...DURATION_BUCKETS].map((bound, index) => (
              <span
                key={bound}
                className="absolute -translate-x-1/2"
                style={{ left: `${(index / buckets.length) * 100}%` }}
              >
                {bound}
              </span>
            ))}
          </div>
        </>
      ) : (
        <Empty />
      )}
    </Card>
  );
}

/** Only the time bucket is stored, not the exact time. */
function Figure({ label, seconds }: { label: string; seconds: number | null }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="tabular-nums">≤ {seconds} s</dd>
    </div>
  );
}
