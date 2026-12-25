---
name: choices
description: Turn small open items from a plan or issue into one page of choices, with real screenshots of each option, that the user fills out and pastes back. Then build what they chose.
argument-hint: "[plan file, issue or topic]"
disable-model-invocation: true
---

# Choices

The user decides faster by comparing finished options than by reading a list of ideas. Make one page with every small
decision, and don't change any code until they have answered.

The source is $ARGUMENTS, or `ISSUE-PLAN.md` when nothing is given.

## 1. Pick the items

- Update `main` first and check each item against the code. A merged PR may already have settled it.
- Take the ones that are small to build. List the bigger ones in your reply, not on the page.
- Sort them:
  - **Looks:** a choice you have to see. Needs a screenshot of each option.
  - **Wording:** the exact text of each option, with a picture of where it shows.
  - **Fixes:** bugs with one clear solution. Show before and after. The user only says fix, leave or later.

## 2. Write the options

- Two or three per question. The first is always what the site does today.
- Pick one yourself and say why in the question or the option. "As today" is a fine pick.
- Say what the item changes for people who already use Omnivix, such as banners embedded in a README.
- Check facts in new copy (limits, setting names, cache times) against the code or the official docs.

## 3. Take the screenshots

- Run `pnpm build` and `pnpm start --port <free port>`, and load `playwright` and `sharp` like `/screenshots` does.
- Apply each option to the real page with `page.evaluate`, or with a settings cookie or studio link. Don't draw mockups.
- Use the same view and size for every option in a question. Save WebP files in a new temp folder, outside the repo.
- For the admin page, run the app against a pretend store with example numbers, and say so on the page.
- Look at every image. Stop the server when you're done.

## 4. Make the page

Copy [template.html](template.html) next to the images and replace the placeholders in `TITLE`, `KEY`, `LOOKS`,
`WORDING` and `FIXES`. The rest of the page works as it is: your pick is preselected, every question has "Decide later"
and room for a note, answers are remembered, and "Copy my choices" gives the user text to paste.

Open it with Playwright at 1200 and 390 px: no script errors, no missing images, no sideways scroll. Then create it as a
private artifact, or give the user the file's path if there are no artifact tools.

Reply with the link, the one or two choices that need the closest look, and what you left out.

**Updating the page:** keep the ids and `KEY`, so the user's answers stay. Remove questions that are settled.

## 5. Build the answers

When the user pastes their choices, a note under one changes or narrows that choice:

- **A new option or "Fix":** build it on one branch and run the checks in `AGENTS.md`.
- **"As today", "Keep" or "Leave":** it's decided. Take it off the plan as settled, without a code change.
- **"Decide later":** leave it open in the plan, and don't build it or ask again.
