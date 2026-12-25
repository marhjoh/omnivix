import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount, formatShare } from "@/src/admin/charts/format";
import type { LabeledCount } from "@/src/admin/summary";
import { ShowAllRows } from "@/src/ui/ShowAllRows";

/** `color` replaces the bar's blue, and `icon` is an emoji before the label. */
export type BarRow = LabeledCount & { icon?: string; color?: string };

export function BarList({
  title,
  rows,
  max = Math.max(...rows.map(({ count }) => count)),
  format = formatCount,
  showShares = false,
  rowsShown,
}: {
  title: string;
  rows: BarRow[];
  /** What a full bar stands for. Defaults to the largest row. */
  max?: number;
  format?: (count: number) => string;
  /** Adds each row's share of the rows' total, for rows that are parts of a whole. */
  showShares?: boolean;
  /** The rest wait behind "Show all". */
  rowsShown?: number;
}) {
  const total = rows.reduce((sum, { count }) => sum + count, 0);
  return (
    <Card title={title}>
      {rows.length ? (
        <ShowAllRows rows={rows} shown={rowsShown}>
          {(part, isRest) => (
            <ul className={`space-y-2 ${isRest ? "pt-2" : ""}`}>
              {part.map(({ label, count, icon, color }) => (
                <li
                  key={label}
                  className={`grid items-center gap-3 ${showShares ? "grid-cols-[minmax(0,1fr)_minmax(3rem,1fr)_2.5rem_auto]" : "grid-cols-[minmax(0,1fr)_minmax(3rem,1fr)_auto]"}`}
                >
                  <span className="text-sm wrap-break-word">
                    {icon && (
                      <span className="mr-1.5" aria-hidden>
                        {icon}
                      </span>
                    )}
                    {label}
                  </span>
                  <span className="h-2 rounded-r-sm bg-surface-2">
                    <span
                      className="block h-full rounded-r-sm bg-accent"
                      style={{ width: `${(count / max) * 100}%`, background: color }}
                    />
                  </span>
                  {showShares && (
                    <span className="text-right text-sm text-muted tabular-nums">
                      {formatShare(count, total)}
                    </span>
                  )}
                  <span className="min-w-10 text-right text-sm tabular-nums">{format(count)}</span>
                </li>
              ))}
            </ul>
          )}
        </ShowAllRows>
      ) : (
        <Empty />
      )}
    </Card>
  );
}
