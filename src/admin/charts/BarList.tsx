import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount } from "@/src/admin/charts/format";
import type { LabeledCount } from "@/src/admin/summary";

export function BarList({ title, rows }: { title: string; rows: LabeledCount[] }) {
  const max = Math.max(...rows.map(({ count }) => count));
  return (
    <Card title={title}>
      {rows.length ? (
        <ul className="space-y-2">
          {rows.map(({ label, count }) => (
            <li
              key={label}
              className="grid grid-cols-[minmax(0,2fr)_minmax(3rem,3fr)_auto] items-center gap-3"
            >
              <span className="text-sm wrap-break-word">{label}</span>
              <span className="h-2 rounded-r-sm bg-surface-2">
                <span
                  className="block h-full rounded-r-sm bg-accent"
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </span>
              <span className="min-w-10 text-right text-sm tabular-nums">{formatCount(count)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty />
      )}
    </Card>
  );
}
