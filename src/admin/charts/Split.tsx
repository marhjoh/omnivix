import { Card, Empty } from "@/src/admin/charts/Card";
import { formatCount, formatShare } from "@/src/admin/charts/format";
import { Ring } from "@/src/admin/charts/Ring";
import styles from "@/src/admin/charts/charts.module.css";
import type { LabeledCount } from "@/src/admin/summary";

const COLORS = [styles.color1, styles.color2, styles.color3, styles.color4];

export function Split({
  title,
  parts,
}: {
  title: string;
  /** At most four. Their order decides the colors, so keep it the same in every period. */
  parts: LabeledCount[];
}) {
  const shown = parts
    .map((part, index) => ({ ...part, color: COLORS[index] }))
    .filter(({ count }) => count);
  const total = shown.reduce((sum, { count }) => sum + count, 0);
  return (
    <Card title={title}>
      {total ? (
        <div className="flex items-center gap-6">
          <Ring
            className="size-24"
            parts={shown.map(({ count, color }) => ({
              percent: (count / total) * 100,
              className: color,
            }))}
          />
          <ul className="flex-1 space-y-2 text-sm">
            {shown.map(({ label, count, color }) => (
              <li key={label} className="flex items-center gap-2.5">
                <span className={`${styles.swatch} ${color}`} aria-hidden />
                <span className="flex-1">{label}</span>
                <span className="text-muted tabular-nums">{formatShare(count, total)}</span>
                <span className="min-w-12 text-right tabular-nums">{formatCount(count)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Empty />
      )}
    </Card>
  );
}
