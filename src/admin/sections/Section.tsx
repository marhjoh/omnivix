import type { ReactNode } from "react";
import { CollapsibleSection } from "@/src/ui/CollapsibleSection";

const COLUMNS = { 2: "md:grid-cols-2", 3: "md:grid-cols-2 lg:grid-cols-3" };

export function Section({
  title,
  columns,
  startsClosed,
  children,
}: {
  title: string;
  /** Pick the one that fills every row with the section's cards. */
  columns: keyof typeof COLUMNS;
  startsClosed?: boolean;
  children: ReactNode;
}) {
  return (
    <CollapsibleSection
      title={title}
      titleClassName="text-xl font-semibold tracking-[-0.02em]"
      startsClosed={startsClosed}
      className="mt-8"
    >
      <div className={`grid gap-4 pt-5 ${COLUMNS[columns]}`}>{children}</div>
    </CollapsibleSection>
  );
}
