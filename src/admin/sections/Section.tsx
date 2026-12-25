import type { ReactNode } from "react";
import { CollapsibleSection } from "@/src/ui/CollapsibleSection";

export function Section({
  title,
  startsClosed,
  children,
}: {
  title: string;
  startsClosed?: boolean;
  children: ReactNode;
}) {
  return (
    <CollapsibleSection
      title={`${title}.`}
      titleClassName="text-3xl font-extrabold tracking-[-0.04em]"
      startsClosed={startsClosed}
      className="mt-10"
    >
      <div className="grid gap-6 pt-6 md:grid-cols-2">{children}</div>
    </CollapsibleSection>
  );
}

export function Stack({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 content-start gap-6">{children}</div>;
}
