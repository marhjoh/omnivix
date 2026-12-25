"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import controls from "@/src/studio/controls.module.css";

export function SettingsSection({
  title,
  startsClosed,
  children,
}: {
  title: string;
  startsClosed: boolean;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`settings-${title}`}>
      <details className={`sliding-details ${controls.group}`} open={!startsClosed}>
        <summary className={controls.groupHeader}>
          <h2 id={`settings-${title}`} className={`gradient-text ${controls.groupTitle}`}>
            {title}
          </h2>
          <ChevronDown className={controls.groupChevron} aria-hidden />
        </summary>
        <div className="space-y-4 pt-4">{children}</div>
      </details>
    </section>
  );
}
