export function formatCount(count: number): string {
  return count.toLocaleString("en-US");
}

export function formatShare(count: number, total: number): string {
  return `${Math.round((count / total) * 100)}%`;
}

/** At most one decimal. */
export function formatPercent(percent: number): string {
  return `${Math.round(percent * 10) / 10}%`;
}

export function dayLabel(day: string, unit: "day" | "week"): string {
  const date = new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  return unit === "day" ? date : `Week of ${date}`;
}
