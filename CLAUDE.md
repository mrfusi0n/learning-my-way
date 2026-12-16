@AGENTS.md

# Learning My Way

Ezra Friedlander's portfolio site, built around one small working app about learning. Read `PLAN.md` for
the scope, the people it serves, and the decisions made so far. Read `README.md` for the code layout.

## The point of this project

**This is a portfolio project.** It isn't trying to be the world's best learning
assessment app. Its job is to show, in a few minutes, how Ezra thinks about a product and builds software.

Before adding anything, ask: would a hiring manager or developer visiting for three minutes notice it, and
think better of the work? If not, leave it out. When a choice is between more and better, choose better.

- **One or two small, unusual, useful ideas, finished well.** No growing list of activities.
- **It must really be useful** to the people in `PLAN.md`. A demo that only looks useful shows poor judgment.
- **Say when to stop.** If the work drifts past the plan, or polish stops paying off, tell Ezra plainly.
- **Always ready to show.** Keep `main` working, since someone could open the site or the repo any day.

## Honesty

- Never invent metrics, users, testimonials, research, or clinical claims. Sample data is labeled as invented.
- No norms, diagnoses, percentiles, or "learning styles." Show raw counts and say when a sample is small.
- The site says that Ezra directed the work and Claude Code wrote the code. Keep that true and visible.
- Don't add claims about Ezra's skills or work history without checking them with him.

## Working with Ezra

- Keep replies short and in plain English. Lead with the answer. He'll ask if he wants more detail.
- State any assumption he didn't make, in one line, before building on it.
- **Discuss before building.** Liking an idea or answering a question isn't a go-ahead. Build when he clearly
  says so.
- Be direct about weak ideas. He prefers an honest argument to reassurance.

## Code

- He should be able to explain every file in an interview. Prefer plain, short code over clever code, and
  avoid new dependencies unless they clearly earn their place.
- Rules live in `src/lib` as plain functions with tests. Screens live in `src/components`.
- Save the log of what happened; work out everything else from it.
- The user's data never leaves the browser: no accounts, and no requests to other sites. Page visits are
  counted (page, country, device) with the round id stripped; never send names, answers or saved rounds.
- Every screen works on a phone and by keyboard, and color is never the only signal.
- Run `npm run check` before calling work done, and look at the changed screens in a browser.
  On Windows, run it from PowerShell. From Git Bash the path starts with a lowercase `c:`, Vitest
  loads twice, and every test file fails with "failed to find the current suite".
- Review agents for the learner, clinician and helper, code, and UI/UX are in `.claude/agents/`, and
  `/review-panel` runs several at once. They're slow, so don't start them unasked: after a change people
  will see, offer the ones that fit in one line, and let Ezra decide.

## Writing on the site

- Plain, specific, and brief. No marketing language.
- In anything written in Ezra's voice, avoid "own" and its forms (owned, ownership). Say what he did.

## Git

- Work on `main`. The history is part of the portfolio: small commits, one decision each, with the reason in
  the message.
- Nothing private goes in files or commit messages.
