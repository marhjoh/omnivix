import type { Metadata } from "next";
import {
  getSiteUrl,
  pageTitle,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OPEN_GRAPH,
} from "@/src/lib/siteConfig";
import { ThemeProvider } from "@/src/theme/ThemeProvider";
import { DEFAULT_THEME } from "@/src/theme/theme";
import { ThemeScript } from "@/src/theme/ThemeScript";
import { inter, quoteFontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: SITE_NAME, template: pageTitle("%s") },
  description: SITE_DESCRIPTION,
  // No url here. Pages without their own, like the 404 page, would claim to be the home page.
  openGraph: SITE_OPEN_GRAPH,
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: [
      {
        url: "/brand/icon-light.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/brand/icon-dark.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: light)",
      },
      { url: "/brand/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/brand/apple-touch-icon.png",
  },
  manifest: "/brand/site.webmanifest",
  // Google Search Console uses this to verify the site. Don't remove it.
  verification: { google: "CH99E0UrpoR3FTE5rj6SxDSvMADkuXfctdmwFNyYhlo" },
};

/**
 * Reads no cookies, so pages that don't need them can be prerendered. THEME_INIT_SCRIPT sets
 * data-theme before first paint, and the CSS follows it. The studio reads the theme cookie itself
 * because its banner preview picks colors in JavaScript.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // THEME_INIT_SCRIPT adds data-theme before React hydrates.
    <html lang="en" className={`${inter.variable} ${quoteFontVariables}`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider initialTheme={DEFAULT_THEME}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
