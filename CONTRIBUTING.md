# Contributing

For setup, see [Getting started](README.md#getting-started). By taking part, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Before you start

Open an issue first for larger changes or new templates, so the direction is agreed early. The issue templates ask for what's needed. Report security problems privately, as described in [SECURITY.md](SECURITY.md).

## Branches and commits

- Branch from `main` with a `feat/`, `fix/`, `docs/`, `refactor/` or `chore/` prefix.
- Use [Conventional Commits](https://www.conventionalcommits.org), e.g. `fix: correct cache duration in the FAQ`.

## Code guidelines

Follow the stack, layout and conventions in [AGENTS.md](AGENTS.md). How the pieces fit together is described in [docs/architecture.md](docs/architecture.md).

With [Claude Code](https://claude.com/claude-code), `/slim-review` and `/detox` find code to simplify or cut.

## Adding a template

1. Add its id to `TEMPLATE_IDS` (`src/templates/types.ts`).
2. In `src/templates/<template-id>/`, add:
   - `schema.ts`: its settings schema, checked by the export API and studio links. Add it to `src/templates/schemas.ts`, which gives its settings type as `TemplateSettings["<template-id>"]`.
   - `definition.ts`: its fields and defaults, typed as `TemplateDefinition<TemplateSettings["<template-id>"]>`. Add it to `src/templates/registry.ts`. Fields every banner shares are in `src/templates/sharedFields.ts`.
   - `Renderer.tsx`: takes `RendererProps<"<template-id>">`. Add it to `RENDERERS` in `src/templates/BannerRenderer.tsx`, the [shared renderer](docs/architecture.md#rendering) for preview and export.
3. Put its fields in the sidebar by adding their keys to a group in `src/studio/sidebar/settingGroups.ts`. Fields without a group fall into "Content".
4. For the landing page, add a 2× export as `public/landing/<template-id>.webp`.
5. For link previews, add a JPEG copy in `src/site/og/banners/`.

## Pull requests

- Keep PRs small and focused, and link related issues: `Closes #` for the ones it finishes, `Refs #` for the rest.
- Add screenshots for UI changes.
- PRs are squash-merged, and the PR title becomes the commit on `main`. Write it as a Conventional Commit; CI checks it.
- If a PR has more than one change for the release notes, list each one in the `BEGIN_COMMIT_OVERRIDE` block of the PR template.
- With Claude Code, `/screenshots` and `/create-pr` take the screenshots and open the PR.

## Releases

Releases are automated with [release-please](https://github.com/googleapis/release-please) and follow [Semantic Versioning](https://semver.org). Your PR title decides the next version: `fix:` bumps the patch, `feat:` the minor, and `feat!:` the major. Other types, like `docs:` and `chore:`, don't trigger a release. Don't edit the version or `CHANGELOG.md` by hand.

## Checks

CI runs these on every pull request, and all must pass before merging. Run them locally before you push:

| Check       | Command             | Tip                                                       |
| ----------- | ------------------- | --------------------------------------------------------- |
| Formatting  | `pnpm format:check` | `pnpm format` fixes it                                    |
| Lint        | `pnpm lint`         | `pnpm lint --fix` fixes simple errors                     |
| Unused code | `pnpm knip`         | `pnpm knip --fix` removes unused exports and dependencies |
| Types       | `pnpm typecheck`    |                                                           |
| Tests       | `pnpm test`         | `pnpm test:watch` reruns as you edit                      |
| Build       | `pnpm build`        | Works without `.env.local`                                |
| Smoke tests | `pnpm test:e2e`     | Runs against the build; needs no GitHub token             |

CodeQL also scans each pull request for security problems; its findings show on the PR.

## Maintenance scripts

| Command                   | What it does                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `pnpm backgrounds`        | Regenerate the background photos from Unsplash (all, or by id)                                                             |
| `pnpm social-preview`     | Regenerate the repository's social preview image                                                                           |
| `pnpm readme-screenshots` | Regenerate the README screenshots from a running `pnpm dev`                                                                |
| `pnpm export-quality`     | Compare JPEG with PNG exports and measure avatar sharpness, against a running `pnpm dev`                                   |
| `pnpm doctor`             | Check React code for effect, state and performance problems with [React Doctor](https://github.com/millionco/react-doctor) |
