---
name: review-panel
description: Runs the project's review agents (learner, clinician-helper, code-reviewer, ui-ux-engineer) on a change at the same time, then merges their findings into one short ranked list. Reports only; nothing is edited.
argument-hint: "[reviewer names] [what to review]"
disable-model-invocation: true
---

# Review panel

Get several points of view on one change, then give the person one list, not four reports.

Arguments: $ARGUMENTS

## 1. Work out what to review

- If the arguments name a commit, a range, files or a screen, review that.
- Otherwise review the current change: uncommitted work if there is any (`git diff HEAD`), or else
  the last commit.
- Note the list of changed files; every reviewer gets it.

## 2. Choose the reviewers

If the arguments name reviewers, use exactly those. Otherwise pick by what changed:

| Changed | Reviewer |
|---|---|
| Anything a learner sees during a round (`home.tsx`, `play.tsx`, `shape-order-turn.tsx`) | `learner` |
| Results, the review, or any text that makes claims (`shape-order-result.tsx`, `review.tsx`, README) | `clinician-helper` |
| Code in `src/lib`, or how components handle data | `code-reviewer` |
| Anything on screen: components, pages, `globals.css` | `ui-ux-engineer` |

Say in one line which reviewers you chose and why. If a change touches nothing on screen and no
code, say there is nothing for the panel to review and stop.

For `ui-ux-engineer`, check that the site is running first (`http://localhost:3000`, or an address
in the arguments). If it isn't, ask the person to start it or to name an address, and run the others
meanwhile.

## 3. Run them together

Start every chosen reviewer in one message, so they run at the same time. Give each the same brief:
what is being reviewed, the changed files, and one line on what the change is for. Don't add your
own opinions to the brief.

## 4. Merge

- Combine findings that describe the same problem, and note every reviewer that raised it.
- Rank by harm to the people in `PLAN.md`, then by how cheap the fix is.
- Keep at most five. If more were raised, add one line naming the rest.
- Where reviewers disagree (for example, a learner wants encouragement and the clinician wants no
  scores), show the disagreement as its own item instead of picking a side quietly.
- Check each finding against the code before passing it on, and drop any that turn out to be wrong.

## 5. Report

For each finding: what goes wrong and for whom, where, the suggested fix, the effort, and which
reviewers raised it, in plain English. Then one line on what the reviewers said should be kept.

If nothing is worth fixing, say so. That is a good result. End by asking which findings, if any, to
fix. Don't edit anything.
