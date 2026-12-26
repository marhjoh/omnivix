# Architecture

Omnivix is a Next.js app on Vercel that turns public GitHub data, blog feeds, typed text and pasted AI usage into downloadable banners. No user accounts are needed.

## Rendering

The studio and the export render the same component, `BannerRenderer`:

```mermaid
flowchart LR
  studio["/studio/[templateId]"] --> artboard["PreviewArtboard<br/>(scaled with CSS)"]
  render["/render/[templateId]<br/>(opened by the export)"] --> banner
  artboard --> banner["BannerRenderer"]
  banner --> renderer["each template's Renderer.tsx"]
```

Two kinds of scaling keep the preview and the export identical:

- **The whole banner:** the preview renders it at its real export size (for example 1584 × 396) and shrinks it with a CSS `transform` to fit the window (`previewScale.ts`).
- **The content inside it:** the GitHub, repos, stats, tech stack, intro, terminal, AI usage, certifications, latest posts and contribution banners lay out their content at a fixed size, then scale it to fit the banner (`FitContent.tsx`). XL fits the banner with a margin, and each smaller size is 80% of the one above. It moves out of the way of the logo and the credit, and shrinks only when there's no room left. The quote banner uses fixed type sizes instead.

YouTube and Reddit crop the banner differently on each device (`views` in `src/banner/formats.ts`). YouTube phones show the middle 1546 × 423, desktop the 2560 × 423 strip it's in, and TVs the whole image. Reddit's app shows the middle half of a 3:1 upload, with its buttons, the avatar and a fade over parts of it. The content, the logo and the credit fit the safe area, the part every device shows clearly (the phone view on YouTube), and the preview shows one view at a time.

## Export flow

```mermaid
sequenceDiagram
  participant Studio
  participant API as POST /api/export
  participant Browser as Playwright
  participant Render as /render/[templateId]

  Studio->>API: template, format, settings, pixel ratio, file type
  alt invalid settings, daily quota used up, or an unusable image
    API-->>Studio: 400 or 429
  end
  API->>API: download linked images, sign settings into a token (HMAC, expires in 2 minutes)
  API->>Browser: open the render URL at the banner's size and pixel ratio
  Browser->>Render: GET ?token=…
  Render-->>Browser: banner, or a marker for an unknown GitHub user or GitHub's limit
  alt marker
    API-->>Studio: 404 or 429
  end
  Browser->>Browser: wait for fonts, images and content sizing
  Browser-->>API: screenshot of .banner-export-root
  API-->>Studio: PNG, or JPEG at 90% quality (lower to fit a platform's upload limit)
```

Two details the diagram doesn't show:

- **The token is stateless,** because the API route and the render page can run on different serverless instances.
- **Images don't go in the token.** That covers backgrounds, logos and the intro banner's photo. Playwright serves an upload or link to the render page from memory (`images.ts`); links are downloaded first, from public https addresses only (`imageLink.ts`).

**Image URLs** (`/banner/<templateId>.png`) use the same render (`renderBanner.ts`). Their settings come from the URL, and Vercel's CDN caches the image for a day.

See also: request fields and responses for the [export API](api.md#export-api) and [image URLs](api.md#image-url), and the rate limits and Chromium version in [deployment.md](deployment.md).

## Why two renderers

Link previews are a fixed card, so `next/og` (Satori) draws them without a browser. Banners need Playwright: they measure their content in the DOM and use CSS grid, which Satori doesn't support.

## Theme and saved settings

Everything the visitor chooses is kept in cookies, so the server renders it on the first paint:

- **Theme:** the `omnivix-theme` cookie, applied by an inline script in `<head>`. The studio also reads it on the server, because the preview picks colors in JavaScript.
- **Studio settings:** one cookie per template, plus one for the GitHub username.
- **Background:** a built-in background or link is saved with its position and zoom. An upload isn't saved, because it's too large for a cookie.

## AI usage

No API gives a person's coding agent usage, so the AI usage banner reads the output of [ccusage](https://github.com/ryoppippi/ccusage), which the visitor runs on their own machine and pastes into the studio.

- **Read in the browser:** `ccusage.ts` checks the JSON by hand, because `effect` stays out of the browser. The paste goes in a dialog (`UsageDialog.tsx`), and one it can't read is reported in a toast.
- **Only what the banner draws is kept:** the last 365 days as one level (0-4) per day, the totals and the model and agent shares. `aiUsage.ts` writes them as one short `usage` setting of about 600 characters, so it fits the settings cookie, a studio link and the export token. The JSON itself is never saved or sent.

## Feeds

The latest posts banner reads a blog's RSS or Atom feed. The visitor gives the link, so the server treats the feed as untrusted.

- **Fetched like linked images:** `fetchPublic` (`src/server/publicFetch.ts`) only follows https links to public addresses, redirects included, and stops at a size limit. Feeds also have an 8-second timeout and a 2 MB limit.
- **Parsed on the server:** `fast-xml-parser` reads the XML, and `Schema` checks its shape. Nested DOCTYPE entities aren't expanded, so a "billion laughs" feed can't blow up. Only titles and dates are kept, at most six posts.
- **Profile links:** the studio's dialog turns dev.to, Medium, Hashnode and Substack profile links into their feed links, so the `feed` setting is always a feed link.
- **Cached:** `src/feeds/client.ts` keeps each feed for 30 minutes, and `/api/feed` sends the same time to the CDN. The route is limited per IP.
- **Export:** a feed that can't be read fails before Chromium starts, with the reason as a `422`.

## Code map

Imports between the folders in `src/` only go one way: pages (`studio`, `landing`, `admin`, `site`, `error-pages`) use the export, the settings and the templates, templates use the banner pieces and the data sources, and everything uses the shared helpers. `SRC_IMPORTS` in `eslint.config.mjs` lists what each folder may import, and `pnpm lint` fails on anything else. A template never imports another template; what two share goes in `src/templates/` or `src/banner/`.

### `app/`

Routes only: pages, API handlers and metadata files, listed in [api.md](api.md#routes). Handlers stay thin and call into `src/`. Exception: `fonts.ts`, shared by the root layout and `global-error.tsx`.

### `src/templates/`

One folder per template, with its `definition.ts` (fields and defaults), `schema.ts` (the rules for its settings), `Renderer.tsx` and anything only it uses. `registry.ts` and `schemas.ts` list all templates, and `sharedFields.ts` and `sharedSchemas.ts` hold what several share.

### `src/banner/`

The pieces templates are built from: the frame, the background, the content's placement and scaling (`layout/`, with `FitContent.tsx`), the contribution grid, the cards, and the logo and credit (`overlays/`). `formats.ts` lists the banner formats and the platforms they fit.

### `src/studio/`

The editor: `sidebar/` with its `fields/`, the inputs a banner waits for (`sources/`), the `preview/` and the `export/` panel. API data loads through `data/`.

### `src/settings/`

Where a banner's settings come from and go: the rules for saved and linked values (`savedSettings.ts`), the studio's cookies (`studioCookies.ts`), and studio links and image URLs, which `links.ts` builds and `parseLinkSettings.ts` reads.

### `src/export/`

Server-side export, on Effect. The export API (`exportRoute.ts`) and image URLs (`bannerImageRoute.ts`) share one render (`renderBanner.ts`), with validation in `payload.ts`, signed tokens in `exportToken.ts` and the Playwright capture in `playwright.ts`. A render stops after 45 seconds, and Chromium is closed even when it fails. `apiDocs.ts` writes the export part of `/llms.txt`.

**Invariant:** the render page loads nothing except the app itself and GitHub profile photos. Linked images and feeds are downloaded on the server first.

### `src/github/`

GitHub data, on Effect. `api.ts` sends each GraphQL query with `fetch` and decodes the answer with `Schema`. Its `githubRest` does the same for the REST API, for what GraphQL doesn't give our token: a following count that includes organizations, and a user's public organizations; network errors, timeouts and 5xx answers are tried once more. `client.ts` keeps the results in an Effect `Cache` per kind of data, which also shares concurrent lookups, for the times in `cacheTimes.ts` (browser-safe, as the landing FAQ quotes them). The API routes (`githubRoute.ts`) send the same cache time to Vercel's CDN and limit requests per IP (`src/server/requestLimits.ts`, see [deployment.md](deployment.md#rate-limits)). When GitHub's rate limit is reached, `rateLimit.ts` stops sending requests until it resets. Failures are typed errors (`errors.ts`).

### `src/feeds/`

RSS and Atom feeds for the latest posts banner, on Effect: the cached client (`client.ts`), the parser (`parseFeed.ts`) and the `/api/feed` handler (`feedRoute.ts`). See [Feeds](#feeds).

### `src/icons/`

Brand icons from [Simple Icons](https://simpleicons.org) for the tech stack, intro and certifications banners. Every icon's path is in the `simple-icons` package (about 5 MB), so only the server loads it (`simpleIcons.ts`). The studio gets a search list without paths (`/api/icons/catalog`, built once with the app) and the paths of the icons it shows (`/api/icons?slugs=`). The export reads them on the server.

### `src/analytics/`, `src/admin/`

Omnivix's own counters, one set per day in Upstash Redis (`counters.ts`), kept for 800 days so a year can be compared with the one before. `proxy.ts` counts visits and opened templates without cookies, agents that open a page (`pageView.ts`), and who reads `/llms.txt` (`llmsRead.ts`). The export counts each render (`src/export/exportFields.ts`) and why others were refused (`countRefused`), and the API routes count every named 429 (`countLimitHit`). `series.ts` names the counters, and only values from fixed lists, referring sites, a name from the User-Agent and cleaned failure messages end up in them: no usernames, IPs, text or images. `src/admin/` is the private dashboard at `/admin`.

### `src/landing/`, `src/site/`

The landing page in `src/landing/`. The site's header and footer (`SiteShell.tsx`) and the link-preview images (`og/`) in `src/site/`. The site's name and links are in `src/lib/siteConfig.ts`, since nearly every part of the app reads them. The FAQ in `faq.ts` is the single source for the visible FAQ, the JSON-LD and `/llms.txt`, and the steps in `howItWorks.ts` for "How it works" and `/llms.txt`.

### `src/error-pages/`

What `app/not-found.tsx`, `error.tsx` and `global-error.tsx` render.

### `src/lib/`, `src/ui/`, `src/theme/`

Helpers that know nothing about banners (`lib/`), generic UI pieces (`ui/`, with dialogs, dropdowns and toasts in `overlays/`) and the site's light and dark theme.

### `src/images/`, `src/api/`, `src/server/`

`images/` has the upload limits, the upload processing and the list of file types (`fileTypes.ts`). `api/` has the API's error responses (`errorResponses.ts`) and what the browser reads from them (`apiError.ts`). `server/` is server-only plumbing: Redis, the request limits, safe downloads of visitors' links (`publicFetch.ts`) and the schema fields with their messages (`schemaFields.ts`).

## Names

Each word means one thing, in the code, the URLs, the settings and the UI:

| Word        | Means                                                                               |
| ----------- | ----------------------------------------------------------------------------------- |
| template    | A kind of banner, like `quote`. Its id is also its folder and its URL.              |
| banner      | The image a template draws.                                                         |
| studio      | The page at `/studio/[templateId]`.                                                 |
| settings    | All the values of one banner. One value is a setting.                               |
| field       | The control in the sidebar for one setting. A group is a heading that holds fields. |
| definition  | A template's meta, default settings and fields.                                     |
| schema      | The server's check of a template's settings.                                        |
| dialog      | A modal window.                                                                     |
| format      | The banner's shape and platform, like `header`.                                     |
| file type   | PNG, JPEG or transparent PNG.                                                       |
| overlay     | The logo or the credit, drawn over the content.                                     |
| grid colors | The contribution grid's color preset.                                               |
| theme       | The site's light or dark mode. A banner's own light or dark look is its appearance. |
| analytics   | Omnivix's own counters, shown on `/admin`.                                          |
| stats       | The GitHub numbers on the stats banner.                                             |
| link        | A studio link or an image URL. Both carry settings in the query.                    |
| problem     | Why the preview can't show the banner. An error is something thrown.                |

### `public/`, `scripts/`

Static assets (logos, background photos, landing banners) and the [maintenance scripts](../CONTRIBUTING.md#maintenance-scripts).
