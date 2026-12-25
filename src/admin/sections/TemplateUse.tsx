import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount } from "@/src/admin/charts/format";
import { valueLabel } from "@/src/admin/labels";
import { templateUse, type Totals } from "@/src/admin/summary";
import { SERIES } from "@/src/analytics/series";

export function TemplateUse({ totals }: { totals: Totals }) {
  const rows = templateUse(totals);
  const max = Math.max(...rows.flatMap(({ opened, exported }) => [opened, exported]));
  const width = (count: number) => ({ width: `${(count / max) * 100}%` });
  return (
    <Card title="Templates">
      {rows.length ? (
        <table className="w-full text-sm">
          <thead className="text-muted">
            <tr>
              <th className="sr-only">Template</th>
              <td className="w-2/5" />
              <th className="pb-2 pl-3 text-right font-normal whitespace-nowrap">
                <Swatch className="bg-muted/60" /> Opened
              </th>
              <th className="pb-2 pl-3 text-right font-normal whitespace-nowrap">
                <Swatch className="bg-accent" /> Exported
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, opened, exported }) => (
              <tr key={id}>
                <th className="py-1.5 pr-3 text-left font-normal">
                  {valueLabel(SERIES.template, id)}
                </th>
                <td>
                  <span
                    className="mb-0.5 block h-1.5 rounded-r-sm bg-muted/60"
                    style={width(opened)}
                  />
                  <span className="block h-1.5 rounded-r-sm bg-accent" style={width(exported)} />
                </td>
                <td className="pl-3 text-right tabular-nums">{formatCount(opened)}</td>
                <td className="pl-3 text-right tabular-nums">{formatCount(exported)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Empty />
      )}
    </Card>
  );
}

function Swatch({ className }: { className: string }) {
  return <span className={`mr-1 inline-block size-2.5 rounded-[3px] ${className}`} aria-hidden />;
}
