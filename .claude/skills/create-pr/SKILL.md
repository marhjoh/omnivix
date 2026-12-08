---
name: create-pr
description: Open a PR for the current branch from the PR template, with the screenshots uploaded.
disable-model-invocation: true
allowed-tools: Bash(git status:*), Bash(git branch:*), Bash(git log:*), Bash(git diff:*), Bash(git fetch:*), Bash(git rev-parse:*), Bash(git ls-remote:*), Bash(gh pr view:*), Bash(gh pr list:*), Bash(gh issue list:*), Bash(gh issue view:*), Read, Grep, Glob
---

# Create a PR

Follow "Git and pull requests" in `AGENTS.md` and "Pull requests" and "Releases" in `CONTRIBUTING.md`.

## 1. Check the branch

- `git branch --show-current` and `git status --short`.
  - On `main`: say so and stop.
  - Uncommitted changes: the user commits themselves. Ask whether they want to commit first or go on without them.
- `git fetch origin`. The base is `main`.
- `gh pr view --json url,title,body`: if the branch already has a PR, ask whether to update it instead.

## 2. Read the change

- `git log --oneline origin/main..HEAD` and `git diff --stat origin/main...HEAD`.
- Read the whole diff, in parts if it's large, and the files around it when the diff doesn't explain why.
- Look for a matching issue with `gh issue list --search "<keywords>"`.
- Note which checks under "Checks" in `AGENTS.md` the change needs.

## 3. Ask briefly

One round of AskUserQuestion, 1–4 questions, only about what the code doesn't say:

- **Why**: the problem the change solves.
- **Issue**: which issue it closes or refers to, with the match from step 2 first.
- **Screenshots** (UI changes only): take them with `/screenshots`, use your own files, or skip.
- **Checks**: run the ones from step 2 now, or skip.

## 4. Write the draft

**Title:** lowercase, no period. Pick the type by the release it should trigger. Add a scope only when the change
stays in one area.

**Body:** remove the template's HTML comments. Drop the `Closes #` line when there's no issue. An image is
`![<what it shows>](./<file>.webp)` until step 6 uploads it.

Keep it short and concrete: no filler and no marketing.

## 5. Show and confirm

Show the title and body, and ask with AskUserQuestion: **Create the PR?** (Create / Create as draft / Change /
Cancel). On "Change", adjust and show it again.

## 6. Create

Only once the user has said yes:

1. If the branch isn't on origin (`git ls-remote --heads origin <branch>` is empty): `git push -u origin HEAD`.
2. Write the body to `body.md` in a new temp folder with the images, and run `gh pr create --base main` (add
   `--draft` if asked) or `gh pr edit`.
3. Show the link, and say which images weren't uploaded, if any.
