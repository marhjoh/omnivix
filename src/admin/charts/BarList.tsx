import type { ReactNode } from "react";
import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount, formatShare } from "@/src/admin/charts/format";
import type { Row } from "@/src/admin/summary";
import { EXTRA_ROW } from "@/src/ui/extraRow";
import { ShowAllRows } from "@/src/ui/ShowAllRows";

export function BarList({
  title,
  rows,
  max = Math.max(...rows.map(({ count }) => count)),
  format = formatCount,
  showShares = false,
  rowsShown = 5,
  empty = <Empty />,
}: {
  title: string;
  rows: Row[];
  /** What a full bar stands for. Defaults to the largest row. */
  max?: number;
  format?: (count: number) => string;
  /** Adds each row's share of the rows' total, for rows that are parts of a whole. */
  showShares?: boolean;
  /** The rest wait behind "Show all". */
  rowsShown?: number;
  /** Shown without rows. */
  empty?: ReactNode;
}) {
  const total = rows.reduce((sum, { count }) => sum + count, 0);
  return (
    <Card title={title}>
      {rows.length ? (
        <ShowAllRows count={rows.length} hasExtra={rows.length > rowsShown}>
          <ul className="space-y-2">
            {rows.map(({ label, count, icon, color }, index) => (
              <li
                key={label}
                {...(index >= rowsShown && EXTRA_ROW)}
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
        </ShowAllRows>
      ) : (
        empty
      )}
    </Card>
  );
}
