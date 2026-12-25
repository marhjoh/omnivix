import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount, formatShare } from "@/src/admin/charts/format";
import styles from "@/src/admin/charts/charts.module.css";
import type { LabeledCount } from "@/src/admin/summary";

/** The percentages are of the first step. */
export function Funnel({ title, steps }: { title: string; steps: LabeledCount[] }) {
  const first = steps[0].count;
  const top = (count: number) => 100 - (count / first) * 100;
  return (
    <Card title={title}>
      {first ? (
        <ol className="grid auto-cols-fr grid-flow-col">
          {steps.map(({ label, count }, index) => {
            const next = steps[index + 1]?.count ?? count;
            return (
              <li key={label} className="flex flex-col justify-between">
                <span className="pr-2 text-xs text-muted">{label}</span>
                <span>
                  <span className="mt-1 block text-2xl font-semibold">{formatCount(count)}</span>
                  <span className="block h-4 text-xs text-muted">
                    {index > 0 && formatShare(count, first)}
                  </span>
                  <span className="relative mt-3 block h-28" aria-hidden>
                    <span
                      className={styles.funnelArea}
                      style={{
                        clipPath: `polygon(0 ${top(count)}%, 100% ${top(next)}%, 100% 100%, 0 100%)`,
                      }}
                    />
                    <span className={styles.funnelBar} style={{ top: `${top(count)}%` }} />
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <Empty />
      )}
    </Card>
  );
}
