import { BarList } from "@/src/admin/charts/BarList";
import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount } from "@/src/admin/charts/format";
import { Section } from "@/src/admin/sections/Section";
import { rowsOf, type Totals } from "@/src/admin/summary";
import { breakdown, SERIES } from "@/src/analytics/series";
import { EXTRA_ROW } from "@/src/ui/extraRow";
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

const MESSAGES_SHOWN = 5;

function FailureMessages({ rows }: { rows: [string, number][] }) {
  if (!rows.length) return <Empty />;
  return (
    <ShowAllRows count={rows.length} hasExtra={rows.length > MESSAGES_SHOWN}>
      <table className="w-full text-left text-sm">
        <thead className="text-muted">
          <tr>
            <th className="pb-2 font-normal">Message</th>
            <th className="pb-2 text-right font-normal">Count</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([message, count], index) => (
            <tr
              key={message}
              className="border-t border-divider"
              {...(index >= MESSAGES_SHOWN && EXTRA_ROW)}
            >
              <td className="py-2 pr-4 font-mono text-xs wrap-anywhere">{message}</td>
              <td className="py-2 text-right tabular-nums">{formatCount(count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ShowAllRows>
  );
}
