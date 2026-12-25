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
  return (
    <ShowAllRows rows={rows}>
      {(part) => (
        <ul className="text-sm">
          {part.map(([message, count]) => {
            const [kind, detail] = kindAndDetail(message);
            return (
              // On phones the detail wraps to a line of its own.
              <li
                key={message}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-divider py-2"
              >
                {kind && <span className={`${styles.pill} text-muted`}>{kind}</span>}
                <span className="order-last w-full font-mono text-xs wrap-anywhere sm:order-none sm:w-auto sm:flex-1">
                  {detail}
                </span>
                <span className="ml-auto min-w-10 text-right tabular-nums">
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
