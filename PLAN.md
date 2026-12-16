# Plan

**Status: steps 2 to 5 built, 2026-12-15, for review. Step 1 (putting the site online) is not done.**
The app is Shape order and its review screen. Backtrack and Math facts are gone.

## The idea

Most assessments ask how well someone does under one fixed set of conditions. Learning My Way asks a
smaller question that a family or tutor can act on: **does this one change help this person?**

It does that with two features, and no more.

### 1. Shape order (new)

The learner follows short directions on the shape board: "Tap the star, then the circle, then the
square." Half the turns are plain: the directions show briefly, then disappear. The other half add one
support: the directions are also read aloud. The two kinds are mixed together, matched in length, and
drawn from the same rules.

Afterward the learner says which way felt easier. The result puts the counts side by side:

> With reading aloud: 5 of 6. Without: 2 of 6. Sam said reading aloud felt easier.

The helper can add an optional note beside the counts, for what they saw that the counts can't show:
"Repeated the words under her breath on the quiet turns." It's plain text, with no checklists or
categories, and it never changes the result.

Rules that keep it honest:

- **"Too close to call" is a normal result,** shown as plainly as a difference. Six turns each way is a
  small sample, so the page always shows the counts and suggests repeating on another day.
- **It tests a support, never a type of person.** It must not say "visual learner" or "auditory
  learner." Matching teaching to a learning style is not supported by research, and the app's name
  makes that mistake easy to read into it.
- **No norms, scores against other people, or diagnosis.**

### 2. Second look (exists, gets extended)

Someone who knows the learner goes through every answer and sees what happened. Marks are automatic.
A turn where the page was left doesn't count, so a doorbell during one turn doesn't decide the answer.
Changing marks by hand was removed on 2026-12-15: it was the most complicated control, and the learner's
own "Oops" flag covers most of what it was for.

## Who it's for

| Person | Wants | Gets |
|---|---|---|
| **The helper:** a parent or tutor working one-to-one with someone | To know whether something they could do tomorrow, such as reading directions aloud, is worth doing | One plain comparison, with every answer open to check |
| **The learner:** roughly 8 to 14 | Something short that doesn't feel like a test, and a say in the result | 1 to 3 minutes (4, 8, or 12 turns), no visible clock or score, and their opinion recorded next to the counts |

Two more people shape the details without getting features of their own:

- **A visiting developer or hiring manager** has about three minutes, probably on a phone. They need to
  try it with no setup, see an interesting result, and find the reasoning and code quickly.
- **A clinician** may look at it. Nothing in it should make one wince: no overclaiming, no hidden
  scoring, no invented science.

## What happens to the current activities

- **Backtrack** is replaced by Shape order, which reuses its board, timing, and reload protection.
  Remembering shapes backwards is a common kind of test and gives a helper nothing to act on.
- **Math facts** is removed (2026-12-15). It doubled the screens and the explaining, and pulled
  attention from the main question. It's in the git history if it's ever wanted again.

## The home page is the app (2026-12-15)

The site is called Learning My Way, so the home page is the app itself: its question, a Start
button with an optional nickname, and the shape board. A small "About this site" box says who
made it and links to LinkedIn. Past work is left to the resume, and the main decisions to the README. A home page
that opened with "Ezra Friedlander" made it unclear what the site was.

## Order of work

Each step leaves the site working and fit to show.

1. Put the current site online.
2. Shape order rules in `src/lib`, with tests: matched, mixed turns; marking; when a difference is called.
3. The Shape order screen, replacing the Backtrack try-it on the home page.
4. The result and review, with a sample person for visitors who don't want to play.
5. Remove Backtrack. Update "How it was built" and the README. Check on a phone and with a keyboard.

**Done means** a stranger can go from the home page to a Shape order result in three minutes on a phone.
Then stop.

## Later, maybe

Not on the site. No empty screens or disabled buttons.

- Other supports: one step at a time, larger text, extra time.
- A one-page printout to bring to a school or clinician meeting.
- A clinician view across several learners, which would need accounts and a server.

## Open questions

1. Is Shape order the right main idea, and should it replace Backtrack?
2. Is reading aloud the right first support? It's a familiar accommodation and easy to explain.
3. Browser speech or recorded clips? Browser speech takes less work, but voices vary and some send text
   to a server, which would break "nothing leaves the browser." Suggested: use only voices that run on
   the device, and fall back to recorded clips if those sound poor. Another option: make the clips
   ahead of time with a free voice model that runs on a computer (Kokoro, Apache 2.0), and ship them
   with the site. *Built: clips made ahead of time with Kokoro (voice `af_heart`), stitched on the page.
   Directions are a list ("Tap these in order: star, circle, square"), spoken and shown the same way.*
4. How big must a gap be before the app says a support helped? Suggested start: at least 3 of 6, with
   counts always shown. It's a design choice, not a statistical finding, and the site should say so.
   *Built: a gap of at least half the turns, with at least 4 answers that count each way.*
