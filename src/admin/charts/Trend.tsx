import { TrendingDown, TrendingUp } from "lucide-react";
import { formatCount } from "@/src/admin/charts/format";
import type { Change } from "@/src/admin/summary";
import styles from "@/src/admin/charts/charts.module.css";

export function Trend({
  change: { difference, percent },
  lowerIsBetter = false,
}: {
  change: Change;
  lowerIsBetter?: boolean;
}) {
  if (!difference) return null;
  const up = difference > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  // A change under 0.5% rounds to 0%, so the difference says more.
  const amount = percent ? `${Math.abs(percent)}%` : formatCount(Math.abs(difference));
  return (
    <span
      className={`flex items-center gap-1 text-sm font-medium tabular-nums ${up === lowerIsBetter ? styles.bad : styles.good}`}
    >
      <Icon size={16} aria-hidden />
      <span className="sr-only">{up ? "Up" : "Down"}</span>
      {amount}
    </span>
  );
}
