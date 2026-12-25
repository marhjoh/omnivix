import { dayLabel, formatCount } from "@/src/admin/charts/format";
import styles from "@/src/admin/charts/charts.module.css";
import type { Measurement } from "@/src/admin/summary";

/** Needs at least two points. The scale starts at the lowest value, so small steps show. */
export function AreaChart({
  points,
  format = formatCount,
  className = "h-24",
}: {
  points: Measurement[];
  format?: (value: number) => string;
  className?: string;
}) {
  const values = points.map(({ value }) => value);
  const lowest = Math.min(...values);
  const range = Math.max(...values) - lowest || 1;
  const y = (value: number) => 90 - ((value - lowest) / range) * 80;
  const x = (index: number) => (index / (points.length - 1)) * 100;
  const line = values.map((value, index) => `${x(index)},${y(value)}`).join(" ");
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden
      >
        <polygon points={`0,100 ${line} 100,100`} className={styles.area} />
        <polyline points={line} className={styles.line} />
      </svg>
      <ol className="absolute inset-0 flex">
        {points.map(({ day, value }, index) => (
          <li key={day} className={`${styles.hoverColumn} relative flex-1`} tabIndex={0}>
            <span className={styles.guide} style={{ left: `${x(index)}%` }} aria-hidden>
              <span className={styles.dot} style={{ top: `${y(value)}%` }} />
            </span>
            <span
              className={`${styles.tooltip} ${index < points.length / 2 ? "left-full" : "right-full"}`}
            >
              <span className="block font-medium text-text">{dayLabel(day, "day")}</span>
              <span className="block">{format(value)}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
