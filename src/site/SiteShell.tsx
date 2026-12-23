import type { ReactNode } from "react";
import { SiteHeader } from "@/src/site/SiteHeader";
import { SiteFooter } from "@/src/site/SiteFooter";

/** Wraps a page in the site header and footer. The footer stays at the bottom on short pages. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
