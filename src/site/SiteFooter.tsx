import Link from "next/link";
import packageJson from "@/package.json";
import { SITE_LINKS } from "@/src/lib/siteConfig";
import { SITE_NAV_LINKS } from "@/src/site/siteNavLinks";
import { ThemedLogo } from "@/src/theme/ThemedBrand";
import { HoverHighlightGroup, HoverHighlightItem } from "@/src/ui/HoverHighlight";
import { highlightItemBaseClass } from "@/src/ui/classNames";

/** The deployed version, from package.json, and its release notes. */
const APP_VERSION = packageJson.version;
const APP_RELEASE_URL = `${SITE_LINKS.repo}/releases/tag/v${APP_VERSION}`;

/** Brighter than the header's muted links, with the same 9px side padding. */
const footerLinkClass = `${highlightItemBaseClass} w-auto px-[9px] text-text/90 hover:text-text`;

export function SiteFooter() {
  return (
    <footer className="border-t border-border/50 bg-surface/20 px-4 py-10 sm:py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-between">
        <Link
          href="/"
          className="flex h-8 shrink-0 items-center transition-opacity duration-(--hover-fade) hover:opacity-85 sm:h-9"
        >
          <ThemedLogo />
        </Link>
        {/* Same rounded links and sliding hover/focus highlight as the site header. */}
        <HoverHighlightGroup
          as="nav"
          layoutId="footer-highlight"
          className="flex max-w-2xl flex-wrap items-center justify-center gap-x-1.5 gap-y-2 text-sm text-muted sm:-mr-[9px] sm:justify-end"
          aria-label="Footer"
        >
          <span className="flex items-center">
            <span className="pr-1">Maintained by</span>
            <HoverHighlightItem id="maintainer">
              <a
                href={SITE_LINKS.maintainerProfile}
                target="_blank"
                rel="noopener noreferrer"
                className={footerLinkClass}
              >
                @{SITE_LINKS.maintainerHandle}
              </a>
            </HoverHighlightItem>
          </span>
          {SITE_NAV_LINKS.map((link) => (
            <HoverHighlightItem key={link.id} id={link.id}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={footerLinkClass}
              >
                {link.icon}
                {link.label}
              </a>
            </HoverHighlightItem>
          ))}
          <HoverHighlightItem id="version">
            <a
              href={APP_RELEASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${footerLinkClass} tabular-nums`}
              aria-label={`Release notes for v${APP_VERSION}`}
            >
              v{APP_VERSION}
            </a>
          </HoverHighlightItem>
        </HoverHighlightGroup>
      </div>
    </footer>
  );
}
