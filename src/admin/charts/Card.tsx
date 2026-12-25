import type { ReactNode } from "react";

export function Card({
  title,
  aside,
  className = "",
  children,
}: {
  title?: string;
  /** Sits at the right of the title, like a trend. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`flex flex-col rounded-xl border border-border bg-surface p-4 ${className}`}
    >
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold">{title}</h3>
          {aside}
        </div>
      )}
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
