# Plan

**Status (2026-12-15):** built and online at https://learning-my-way.vercel.app. The app is Shape order
and its review screen. Earlier activities, Backtrack and Math facts, were removed to keep one clear idea.

## The idea

Most assessments ask how well someone does under one fixed set of conditions. Learning My Way asks a
smaller question that a family or tutor can act on: **does this one change help this person?**

**Shape order.** The learner follows short directions on the shape board: "Tap these in order: star,
circle, square." Half the turns also read the directions aloud. The two kinds are mixed together and
matched in length. Afterward the learner says which way felt easier, and the result puts the counts
side by side:

> With reading aloud: 5 of 6. Without: 2 of 6. Sam said reading aloud felt easier.

**The review.** Someone who knows the learner looks over every answer and the result, and can add a
note in their own words. Marks are automatic. A turn where the page was left doesn't count, and the
learner's "Oops, I made a mistake" flag is shown beside the answer without changing it.

Rules that keep it honest:

- **"Too close to call" is a normal result,** shown as plainly as a difference. The counts are always
  shown, and a 4-turn round never calls a difference.
- **It tests one support for one person.** No norms, scores against other people, or diagnosis.

## Who it's for

| Person | Wants | Gets |
|---|---|---|
| **The helper:** a parent or tutor working one-to-one with someone | To know whether something they could do tomorrow, such as reading directions aloud, is worth doing | One plain comparison, with every answer open to check |
| **The learner:** roughly 8 to 14 | Something short that doesn't feel like a test, and a say in the result | 1 to 3 minutes (4, 8, or 12 turns), no visible clock or score, and their opinion recorded next to the counts |

Two more people shape the details without getting features of their own:

- **A visiting developer or hiring manager** has about three minutes, probably on a phone. They need to
  try it with no setup, see a result, and find the reasoning and code quickly.
- **A clinician** may look at it. Nothing in it should make one wince: no overclaiming, no hidden
  scoring, no invented science.

## Decisions made along the way

- **Recorded clips, not browser speech.** Browser voices vary, and some send text to a server. Clips are
  made ahead of time with Kokoro, an open voice model, and stitched together on the page.
- **Where the line is drawn.** A difference is called when the gap is at least half the turns, with at
  least 4 answers that count each way. That's a design choice, not a statistical test.
- **The home page is the app.** A short box says who made it. Past work is left to the resume.
- **No hand corrections.** Changing marks by hand was the most complicated control, and the learner's
  own flag covers most of what it was for.

## Later, maybe

Not on the site.

- Other supports: one step at a time, larger text, extra time.
- A one-page printout to bring to a school or clinician meeting.
- A clinician view across several learners, which would need accounts and a server.
