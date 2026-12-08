---
name: screenshots
description: Take light and dark screenshots of what the branch changes in the UI, for the PR's "Screenshots" section.
disable-model-invocation: true
---

# Screenshots

Follow the screenshot rules in "Git and pull requests" in `AGENTS.md`.

1. **Pick the views.** Find the pages and states the branch changes (`git diff --stat origin/main...HEAD -- app src`).
   Suggest 1–4 views, including states like an error or an empty preview, and let the user pick with AskUserQuestion
   (multiSelect).
2. **Start the app** in the background. The studio needs `GITHUB_TOKEN` in `.env.local` for GitHub data.
3. **Take the screenshots** with a Node script (`.mjs`) in a new temp folder. Load `playwright` and `sharp` from the
   repo with `createRequire(join(<repo>, "package.json"))`. The script can't import the repo's TypeScript, so copy the
   cookies, the studio wait, the viewport and the WebP options from `scripts/readme-screenshots.mts`. Name the files
   `<view>-dark.webp` and `<view>-light.webp`.
4. **Look at each image** before showing the paths, and take it again if it shows loading or the wrong state. Stop
   the server when you're done.
