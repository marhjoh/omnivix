export const SITE_NAME = "Omnivix";

export function pageTitle(title: string): string {
  return `${title} | ${SITE_NAME}`;
}

export const ERROR_PAGE_TITLE = pageTitle("Something broke");

/** The wordmark's size. Keep it in sync with the viewBox of public/brand/logo*.svg. */
export const BRAND_LOGO_SIZE = { width: 865, height: 171 } as const;

/** The brand file to show on a `background` of this theme. The "light" artwork is for dark ones. */
export function brandSrc(name: "logo" | "icon", background: "light" | "dark"): string {
  return `/brand/${name}-${background === "dark" ? "light" : "dark"}.svg`;
}

export const SITE_TAGLINE = "Create profile banners you actually want to use";

/** The best-known platforms, for copy that can't list all of them. */
export const SITE_PLATFORMS = "LinkedIn, X, Bluesky, Twitch";

export const SITE_DESCRIPTION = `Create ${SITE_PLATFORMS} and other banners from your GitHub profile, tech stack, blog posts or a favorite quote. Free, no sign-up.`;

/**
 * Open Graph defaults. Next replaces the layout's `openGraph` with a page's own instead of merging
 * them, so pages that set their own (with their `url`) spread this first.
 */
export const SITE_OPEN_GRAPH = {
  type: "website",
  siteName: SITE_NAME,
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
} as const;

export const SITE_LICENSE = { name: "MIT", url: "https://opensource.org/licenses/MIT" } as const;

/**
 * Base URL for metadata, which needs absolute URLs. Vercel sets VERCEL_PROJECT_PRODUCTION_URL
 * (hostname only) on every deployment, previews included.
 */
export function getSiteUrl(): URL {
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (productionHost) {
    return new URL(`https://${productionHost}`);
  }
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}

export const SITE_LINKS = {
  /** The production site, for text that must name it in every environment. */
  site: "https://omnivix.vercel.app",
  maintainerHandle: "marhjoh",
  maintainerProfile: "https://github.com/marhjoh",
  repo: "https://github.com/marhjoh/omnivix",
  newIssue: "https://github.com/marhjoh/omnivix/issues/new/choose",
  buyMeACoffee: "https://buymeacoffee.com/marhjoh",
} as const;
