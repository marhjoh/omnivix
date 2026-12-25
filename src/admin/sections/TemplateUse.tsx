import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount } from "@/src/admin/charts/format";
import { valueLabel } from "@/src/admin/labels";
import { templateUse, type Totals } from "@/src/admin/summary";
import { SERIES } from "@/src/analytics/series";

// On phones each name gets its own line above its bars, so the bars keep their width.
const ROW = "grid grid-cols-[minmax(0,1fr)_5rem_5.5rem] items-center sm:table-row";

export function TemplateUse({ totals }: { totals: Totals }) {
  const rows = templateUse(totals);
  const max = Math.max(...rows.flatMap(({ opened, exported }) => [opened, exported]));
  const width = (count: number) => ({ width: `${(count / max) * 100}%` });
  return (
    <Card title="Templates" className="md:col-span-2">
      {rows.length ? (
        <table className="block w-full text-sm sm:table">
          <thead className="block text-muted sm:table-header-group">
            <tr className={ROW}>
              <th className="sr-only">Template</th>
              <td className="sm:w-1/2" />
              <th className="pb-2 pl-3 text-right font-normal whitespace-nowrap">
                <Swatch className="bg-muted/60" /> Opened
              </th>
              <th className="pb-2 pl-3 text-right font-normal whitespace-nowrap">
                <Swatch className="bg-accent" /> Exported
              </th>
            </tr>
          </thead>
          <tbody className="block sm:table-row-group">
            {rows.map(({ id, opened, exported }) => (
              <tr key={id} className={ROW}>
                <th className="col-span-3 pt-2.5 pb-1 text-left font-normal sm:py-1.5 sm:pr-3">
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
