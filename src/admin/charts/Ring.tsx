import type { ReactNode } from "react";
import styles from "@/src/admin/charts/charts.module.css";

/** In percent of the circle. */
const GAP = 1.5;

export function Ring({
  parts,
  className,
  children,
}: {
  parts: { percent: number; className: string }[];
  className: string;
  children?: ReactNode;
}) {
  const gap = parts.length > 1 ? GAP : 0;
  return (
    <span className={`relative grid shrink-0 place-items-center ${className}`}>
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={20} cy={20} r={17} className={styles.ringTrack} />
        {parts.map(({ percent, className: color }, index) => {
          const start = parts.slice(0, index).reduce((sum, part) => sum + part.percent, 0);
          return (
            <circle
              key={color}
              cx={20}
              cy={20}
              r={17}
              pathLength={100}
              // A dash of exactly 100 leaves a hairline where the circle closes.
              strokeDasharray={percent === 100 ? undefined : `${Math.max(percent - gap, 0.5)} 100`}
              strokeDashoffset={-start}
              className={`${styles.ringPart} ${color}`}
            />
          );
        })}
      </svg>
      {children}
    </span>
  );
}
