# Next steps

Findings from a review of the whole app on 2026-12-15, at commit d8495f2. Four review agents took part
(learner, clinician-helper, code-reviewer, ui-ux-engineer), and each finding was checked against the code.
None of them is urgent. They're ranked by harm to the people in `PLAN.md`, then by how cheap the fix is.

## To fix

### 1. "Stop for now" doesn't pause the turn

- **Problem:** while the "Stop?" question is showing, the list keeps counting down and taps still
  count. A learner who taps "Keep playing" can be marked on a turn they never saw, which skews the
  comparison. The two buttons also sit on uneven lines.
- **Where:** `src/components/play.tsx`, `StopForNow`. The timers are in `shape-order-turn.tsx`.
- **Fix:** move `asking` up into the round, and show the question in place of the turn. "Keep playing"
  starts the turn fresh, the same way a reload does, by adding 1 to `resumes`. Put both buttons on one row.
- **Effort:** small to medium.
- **Raised by:** learner, ui-ux-engineer.

### 2. The learner is invited to look at their own marks

- **Problem:** the main button on the "All done" screen is "Look at the answers". It shows ✓/✗ and
  "2 of 6", but the plan says the learner never sees a score.
- **Where:** `src/components/play.tsx`, the end screen.
- **Fix:** make "Back to Learning My Way" the main button, and relabel the other one
  "For the grown-up: see the answers".
- **Effort:** small.
- **Raised by:** learner.

### 3. The result doesn't explain turns that don't count

- **Problem:** a helper sees 6 turns but "5 of 5". The "–" mark is explained only by a hover tooltip,
  which doesn't work on a phone. With 8 turns and one set aside, the "too few" text says "A round of 8 or
  12 turns can show a difference", which contradicts what they just did.
- **Where:** `src/components/shape-order-result.tsx`, `explanation()` and `Way`.
- **Fix:**
  - Add one sentence, like the one for flagged answers: "1 turn was set aside because the page was
    left during it. It isn't in the counts above."
  - Word the "too few" text from the actual counts.
  - Show what "–" means as text in `Way`.
  - Show "Nothing" on screen for a turn with no taps, not only to screen readers.
- **Effort:** small.
- **Raised by:** clinician-helper, ui-ux-engineer.

### 4. Some wording claims more than the code does

- **README, line 20:** "so the sound is the only difference" isn't true, because the shapes change on
  every turn. Say instead that both ways get the same lengths at the same points in the round, and
  that the sound is the planned difference.
- **Result screen:** "The gap is at least half the turns" doesn't match `verdict()`, which compares the
  share of right answers each way. Reword it to talk about the shares, and say the line is a design
  choice, not a statistical test.
- **`play.tsx`:** the hint "It takes 8 or 12 to show a difference" promises a result that may not come.
  Try "It takes 8 or 12 turns to compare the two ways."
- **Out of date since hand corrections were removed:**
  - README line 44 says `session.ts` handles "correcting a round".
  - README line 23 says only what was asked and answered is saved, while line 53 says marks are too.
  - The comment in `shape-order.ts` line 68 says "after any corrections".
  - The note in `model.ts` lines 9–10 still mentions corrections.
- **Effort:** small.
- **Raised by:** clinician-helper, code-reviewer.

### 5. Code tidiness

- **A rule file imports a screen file:** `src/lib/csv.ts` imports `shapeList` from
  `@/components/shapes`. Move the shape names and `shapeList` into `src/lib/shapes.ts`.
- **"Didn't remember" is decided twice:** the result screen and the CSV use different rules, so they can
  describe the same turn differently. Put the rule in one function in `marks.ts`, and use it in both.
- **Saves write back an old copy:** `play.tsx` and `shape-order-result.tsx` save the component's copy of
  the round, not the latest data. Add a helper in `session.ts` that applies a change to the latest round,
  and test it. The filter in `leave()` can become `withoutSession`.
- **Rules that live in screens:** `showMs` and `LEAD_IN` in `shape-order-turn.tsx` set the fairness rule
  for how long the list shows. Move them to `shape-order.ts`, and test them.
- **Missing tests:** add a short `session.test.ts`, for `withPlayerNamed` and `withoutPlayer`.
- **Effort:** small to medium.
- **Raised by:** code-reviewer.

## Smaller ideas

- **Shape names:** the learner is never shown which picture is "Arch", "Half circle" or "Cross". Show
  the board once on the intro, with names under each shape. Keep the play board unlabelled.
- **Muted devices:** on a muted device, read-aloud turns quietly become ordinary turns. Move "Check
  the sound" above the turn buttons, with "Did you hear it? If not, turn the sound up."
- **"I don't remember":** it sits close to the bottom row of shapes and ends the turn with one tap.
  Make it work in two steps like "Oops", or add space above it.
- **Unfinished rounds:** they're hard to find again. Add a line above "Start a round" on the home page,
  and show "2 of 4 done" on the Carry on screen.
- **Home page board:** it looks tappable but does nothing. Make it decorative and hidden from screen
  readers, or make the whole board a start button.
- **Skip link:** it has no padding when focused. Add `focus:px-4` in `layout.tsx`.
- **Board hover color:** `hover:bg-[#6d4179]` in `board.tsx` isn't in the theme. Add a theme color.

## Not checked yet

- The phone layout. The browser window wouldn't resize during the review.
- What is heard on read-aloud turns.
- The "sound didn't load" message.
- Leaving the page in the middle of a turn.

## Keep

- No right/wrong feedback during play, "Everyone misses some", and the "Oops" and "Not sure" options.
- Headlines that say "this time", and the line saying it isn't a diagnosis.
- The helper's note, kept apart from the result.
- Rounds saved as a log, with results worked out from it.
- `verdict()` multiplying through to avoid rounding, and `markOf`/`tally` as the single place marks
  are decided.
- The sample, played through the real rules.
- Symbols plus words, never color alone.
- Focus handling, and a turn interrupted by a reload restarting safely.
