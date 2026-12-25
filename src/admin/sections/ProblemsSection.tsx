import { BarList } from "@/src/admin/charts/BarList";
import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount } from "@/src/admin/charts/format";
import styles from "@/src/admin/charts/charts.module.css";
import { Section } from "@/src/admin/sections/Section";
import { rowsOf, type Totals } from "@/src/admin/summary";
import { breakdown, SERIES } from "@/src/analytics/series";
import { ShowAllRows } from "@/src/ui/ShowAllRows";

export function ProblemsSection({ totals }: { totals: Totals }) {
  return (
    <Section title="Problems" columns={2} startsClosed>
      <BarList title="Refused exports" rows={rowsOf(totals, SERIES.refused)} />
      <BarList title="Limit hits" rows={rowsOf(totals, SERIES.limits)} />
      <Card title="Failure messages" className="md:col-span-2">
        <FailureMessages rows={breakdown(totals, SERIES.failureMessage)} />
      </Card>
    </Section>
  );
}

/** "RenderFailed: page.goto: Timeout" is the kind of error, then what happened. */
function kindAndDetail(message: string): [kind: string | null, detail: string] {
  const [, kind, detail] = /^([A-Z][A-Za-z]+)(?:: (.*))?$/.exec(message) ?? [];
  return kind ? [kind, detail ?? ""] : [null, message];
}

function FailureMessages({ rows }: { rows: [string, number][] }) {
  if (!rows.length) return <Empty />;
  const max = rows[0][1];
  return (
    <ShowAllRows rows={rows}>
      {(part) => (
        <ul className="text-sm">
          {part.map(([message, count]) => {
            const [kind, detail] = kindAndDetail(message);
            return (
              <li
                key={message}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-t border-divider py-2 sm:grid-cols-[auto_minmax(0,1fr)_6rem_auto]"
              >
                {kind && (
                  <span className={`${styles.pill} justify-self-start px-2 text-muted`}>
                    {kind}
                  </span>
                )}
                <span className="col-span-2 row-start-2 font-mono text-xs wrap-anywhere sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  {detail}
                </span>
                <span className="hidden h-2 rounded-r-sm bg-surface-2 sm:block" aria-hidden>
                  <span
                    className="block h-full rounded-r-sm bg-accent"
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </span>
                <span className="col-start-2 row-start-1 min-w-10 text-right tabular-nums sm:col-start-4">
                  {formatCount(count)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </ShowAllRows>
  );
}
