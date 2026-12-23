"use client";

import { useTransition, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/src/ui/Spinner";
import { useDelayedFlag } from "@/src/ui/useDelayedFlag";
import landingStyles from "@/src/landing/landing.module.css";

const MOUSE_QUERY = "(hover: hover) and (pointer: fine)";

/**
 * A template card's link to the studio. With a mouse it opens inside the app, because browsers show
 * the URL as the tab's title while they load a new page.
 *
 * On touch screens it stays a plain link, so the history entry is added on the tap. The router adds
 * it once the studio has rendered, and on iPhone Back skips entries added that late.
 */
export function ShowcaseLink({
  href,
  title,
  children,
}: {
  href: string;
  title: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [opening, startOpening] = useTransition();
  const showSpinner = useDelayedFlag(opening);

  function openInApp(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!window.matchMedia(MOUSE_QUERY).matches) return;
    event.preventDefault();
    startOpening(() => router.push(href));
  }

  return (
    <a
      href={href}
      onClick={openInApp}
      className={`group min-w-0 focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg focus-visible:outline-hidden ${landingStyles.showcaseTile}`}
    >
      {children}
      <p className="flex items-center justify-between gap-2 px-4 py-3.5 text-sm font-semibold tracking-tight text-text">
        {title}
        {showSpinner && <Spinner label="Opening" className="text-muted" />}
      </p>
    </a>
  );
}
