# Omnivix

A Next.js app on Vercel that turns public GitHub data, blog feeds, typed text and pasted AI usage into downloadable profile banners. No user accounts.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Stack

Your training data is older than this stack. Check the current docs before using an API from memory; exact versions are in `package.json`.

| Library                     | Docs                                                                           |
| --------------------------- | ------------------------------------------------------------------------------ |
| Next.js 16 (App Router)     | `node_modules/next/dist/docs/` (matches the installed version)                 |
| React 19                    | [react.dev/llms.txt](https://react.dev/llms.txt)                               |
| Tailwind CSS 4              | [tailwindcss.com/docs](https://tailwindcss.com/docs)                           |
| Effect 4 (server only)      | `node_modules/effect/AGENTS.md` and `ai-docs/` (matches the installed version) |
| Vitest 5                    | [vitest.dev/llms.txt](https://vitest.dev/llms.txt)                             |
| Playwright                  | [playwright.dev/docs](https://playwright.dev/docs/intro)                       |
| Upstash Redis and Ratelimit | [upstash.com/docs/llms.txt](https://upstash.com/docs/llms.txt)                 |
| framer-motion               | [motion.dev/llms.txt](https://motion.dev/llms.txt)                             |
| lucide-react                | [lucide.dev/llms.txt](https://lucide.dev/llms.txt)                             |

TypeScript 6 and Node 24. Use `pnpm` only; `pnpm-lock.yaml` is the source of truth. Bump Node in `engines.node`, `.github/workflows/ci.yml` and `@types/node` together.

## Commands

- `pnpm dev`: dev server at http://localhost:3000 (needs `GITHUB_TOKEN` in `.env.local`)
- `pnpm test`: Vitest; tests sit next to the code as `src/**/*.test.ts`
- `pnpm test:e2e`: Playwright smoke tests in `e2e/` against a production build (`pnpm build` first); they fake GitHub's data and feeds, so they need no token
- `pnpm lint`, `pnpm typecheck`, `pnpm knip`, `pnpm format`

## Layout

- `app/`: routes only (pages, API handlers, metadata). Keep handlers thin; logic lives in `src/`.
- `src/studio/`: the editor. `src/templates/`: one folder per banner template. `src/banner/`: shared banner pieces. `src/settings/`: saved settings, studio links and image URLs.
- `src/export/`: server-side PNG/JPEG export. `src/github/`: GitHub GraphQL client and cache. `src/icons/`: Simple Icons for the tech stack, intro and certifications banners. `src/feeds/`: RSS and Atom feeds for the latest posts banner. `src/analytics/`: our own counters, shown by `src/admin/`.
- `src/landing/`, `src/site/`, `src/error-pages/`: the landing page, the site's header and footer, and the 404 and error pages.
- `src/lib/`, `src/ui/`, `src/theme/`, `src/images/`, `src/api/`, `src/server/`: shared helpers, UI pieces, theme, image handling, API errors and server plumbing.

`pnpm lint` fails on an import that goes the wrong way between these folders. `SRC_IMPORTS` in `eslint.config.mjs` lists what each may import; add a new folder there. [docs/architecture.md](docs/architecture.md#code-map) describes each folder.

The studio preview and the export render the same `BannerRenderer`. `POST /api/export` validates the settings, signs them into a short-lived token, opens `/render/[templateId]?token=…` in Playwright and returns a screenshot. Details: [docs/architecture.md](docs/architecture.md), [docs/api.md](docs/api.md), [docs/deployment.md](docs/deployment.md).

## Conventions

- Derive values during render. Don't copy props into state with `useEffect` + `setState`, and don't call `setState` synchronously in an effect (see `src/ui/useDelayedFlag.ts`). Data from our API routes goes through TanStack Query (`src/studio/data/useApiQuery.ts`).
- When a feature is removed or changed, remove it completely: no migration or fallback code for old cookies, links or API values.
- `@sparticuz/chromium` must match the Chromium major that `playwright` targets (`playwright-core/browsers.json`); upgrade both in one PR. Files the export loads at runtime need an `outputFileTracingIncludes` entry in `next.config.ts`.
- New template: follow the steps in [CONTRIBUTING.md](CONTRIBUTING.md#adding-a-template).
- Secrets live in `.env.local` locally and in Vercel environment variables (Production and Preview). Never commit them.

### Effect

The server runs on Effect 4: the export API (`src/export/`), the GitHub client and routes (`src/github/`), the feed client and route (`src/feeds/`), and the settings schemas (`src/templates/schemas.ts`, each template's `schema.ts`, `src/server/schemaFields.ts`).

- Server only: every module that imports `effect` starts with `import "server-only"`, so a browser import fails the build. Never import `effect` from code that runs in the browser: it adds about 50 KB to a page (measured in #205). The studio uses TanStack Query and checks nothing itself: its controls keep settings valid, and the export API checks them. The one exception is pasted ccusage output, which `src/templates/ai-usage/ccusage.ts` checks by hand.
- Most examples online and most AI output are Effect 3. Work from the installed docs: `Effect.catchAll` is now `Effect.catch`, `Effect.either` is `Effect.result`, and errors are `Schema.TaggedError` classes.
- Check a module's `@stability` tag before using it; unstable ones can change in a minor release, which is why the version is pinned.
- Route handlers stay plain Next.js: build one Effect and run it with `Effect.runPromise` at the edge, turning each tagged error into its response there with `Effect.catchTags` (see `src/export/exportRoute.ts`).
- Validate untrusted input (requests, GitHub responses, feeds, links) with `Schema`. Download visitors' links with `fetchPublic` (`src/server/publicFetch.ts`), never plain `fetch`. Give each field its own message (`src/server/schemaFields.ts`), so an issue never repeats the value that failed.
- Resources that must close, like Chromium, use `Effect.acquireRelease` inside `Effect.scoped`, so a timeout or failure still closes them (see `captureBanner`).

### UI

- No `title` tooltips. Icon-only buttons get an `aria-label`; problems show as a toast or a preview state.
- Selected or "on" controls show it with an accent (blue) frame, tint or check; their text and icons keep the normal text color.
- Color changes on hover, focus and selection fade like `.btn` in `app/globals.css` (`var(--hover-fade)`). Put hover rules in `:where(...)` so they never outrank selected or focus states.

### Writing

Use one word per concept, from the [names in docs/architecture.md](docs/architecture.md#names): settings, not state; dialog, not modal; format for a banner's shape and file type for PNG or JPEG.

In titles and buttons, "Set" is for a single value, also when it replaces one (Set username), and "Add" is for an item in a list (Add icons).

American English everywhere: code, comments, UI copy, docs, commits and PRs (customize, color, center, behavior, canceled).

### Comments

- Comment why, not what: a constraint, a workaround or a decision the code can't show. Prefer a clearer name or simpler code over a comment, and no comment over one that repeats the code.
- Write like you'd explain it to a colleague: plain, short sentences. Avoid packed "X, so Y; Z" chains and abstract phrasing ("the response its failure becomes").
- Doc comments (`/** */`) are for callers of exported code: what it does and anything surprising. Don't restate the name or the types.
- Link the source for a workaround or a library quirk instead of explaining it at length.
- No history ("moved from", "now uses") or roadmap notes; that belongs in commits and issues.

## Git and pull requests

Follow [CONTRIBUTING.md](CONTRIBUTING.md#branches-and-commits) for branches, commits, PR titles and releases. Each branch gets a Vercel preview, and `main` deploys to production.

- Write issues and PRs with the templates in `.github/`: `ISSUE_TEMPLATE/task.md` or `bug.md`, and `pull_request_template.md`. Keep their headings and drop only the sections they mark as optional.
- A PR that changes the UI includes screenshots under "Screenshots". Capture them with Playwright at 2× from `pnpm build` and `pnpm start --port <free port>`, in light and dark when the change shows in both. Save them outside the repo. Put them in a Markdown table, one image per cell (such as Dark | Light), so they show small side by side.
- Attach images with `gh pr create` or `gh pr edit` and `--attach` (gh 2.99 or later). Write `![alt](./shot.webp)` in a `--body-file` and pass `--attach ./shot.webp`, and gh swaps the path for the uploaded image. Don't commit screenshots or push them to a branch.

## Checks

CI runs the [checks in CONTRIBUTING.md](CONTRIBUTING.md#checks) on every PR.

Run them once, when a change is finished and before suggesting a commit, not after every edit:

1. `pnpm format`
2. `pnpm lint`, `pnpm knip`, `pnpm typecheck` and `pnpm test`
3. `pnpm build`, only when the change touches routes, components, `app/` or config. Skip it for docs-only or test-only changes. It needs no `.env.local`.
4. `pnpm test:e2e` after a build, when the change touches the studio, the export or `app/`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
