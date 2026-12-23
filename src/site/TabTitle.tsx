"use client";

import { useSyncExternalStore } from "react";

const noChanges = () => () => {};

/**
 * Next adds a page's title a moment after the page itself, and until then the tab shows the URL.
 * This one arrives with the page. The server's HTML already has the title, so it's left out there.
 */
export function TabTitle({ title }: { title: string }) {
  const inBrowser = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  return inBrowser && <title>{title}</title>;
}
