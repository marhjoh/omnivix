"use client";

import type { ReactNode } from "react";
import controls from "@/src/studio/controls.module.css";

export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`settings-${title}`}>
      <h2 id={`settings-${title}`} className={controls.groupTitle}>
        {/* The landing page's heading gradient, on a span so it covers the word, not the row. */}
        <span className="gradient-text">{title}</span>
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
