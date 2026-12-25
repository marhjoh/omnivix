import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatCount } from "@/src/admin/charts/format";
import type { Change } from "@/src/admin/summary";
import styles from "@/src/admin/charts/charts.module.css";

/** A pill with the change from the period before: green when it's good, red when it isn't. */
export function Trend({
  change: { difference, percent },
  lowerIsBetter = false,
  unit,
}: {
  change: Change;
  lowerIsBetter?: boolean;
  /** Follows a difference that isn't a percent, like "pts" for percentage points. */
  unit?: string;
}) {
  const up = difference > 0;
  const Icon = difference ? (up ? ArrowUpRight : ArrowDownRight) : Minus;
  const tone = difference ? (up === lowerIsBetter ? styles.bad : styles.good) : "text-muted";
  // A change under 0.5% rounds to 0%, so the difference says more.
  const amount = percent
    ? `${Math.abs(percent)}%`
    : [formatCount(Math.abs(difference)), unit].filter(Boolean).join(" ");
  return (
    <span className={`${styles.trend} ${tone}`}>
      <Icon size={14} aria-hidden />
      <span className="sr-only">{difference ? (up ? "Up" : "Down") : "No change"}</span>
      {amount}
    </span>
  );
}
