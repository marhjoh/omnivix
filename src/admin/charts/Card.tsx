import type { ReactNode } from "react";

export function Card({
  title,
  className = "",
  children,
}: {
  title?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`rounded-xl border border-border bg-surface p-5 ${className}`}>
      {title && <h3 className="mb-4 text-base font-semibold">{title}</h3>}
      {children}
    </section>
  );
}

export function Empty() {
  return <p className="text-sm text-muted">None in this period.</p>;
}

export function NotMeasured() {
  return <p className="text-sm text-muted">Not measured in this period.</p>;
}
