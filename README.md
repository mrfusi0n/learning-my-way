# Learning My Way

**Try it:** https://learning-my-way.vercel.app

A small working app, and my portfolio site. The home page is the app, with a short box saying
who made it and why. The app asks one question a parent or tutor can
act on: does this one change help this person? One person plays a short round, then someone who
knows them looks over every answer and the result.

In **Shape order**, a short list of shapes shows briefly, then you tap them in order. Half the
turns also read the directions aloud. The result puts the two counts side by side, with what the
learner said felt easier.

Everything is saved in the browser. There is no server, account, or tracking. It isn't a
diagnostic tool and has no norms.

I directed the work and Claude Code wrote the code.

## Main decisions

- **Turns come in matched pairs.** Each pair has the same length, one read aloud and one not, in
  random order. Both ways get the same lengths at the same points in the round, so the sound is the
  planned difference. The shapes themselves change every turn.
- **Marks are automatic, and what they miss is shown beside them.** A turn where the page was left
  doesn't count. If the learner said they made a mistake or didn't remember, the answer says so.
- **A round is a log.** Only what was asked, what was answered, and the automatic mark are saved.
  The result is worked out from it and never stored.
- **Nothing leaves the browser.** No accounts, analytics, or database, and the site's security
  policy blocks requests to other sites.

## Run it

Needs Node 22 or later.

```
npm install
npm run dev      # http://localhost:3000
npm run check    # lint, types, tests, production build (same as CI)
```

## Find your way around

| Where | What |
|---|---|
| `src/lib/model.ts` | Saved data: Zod schemas, and the types that come from them |
| `src/lib/shape-order.ts` | The rules: what to ask next, how to mark it, the result |
| `src/lib/session.ts` | Starting, answering, and finishing a round |
| `src/lib/store.ts` | Reading and writing browser storage |
| `src/components/` | Screens |
| `src/components/clips.ts` | Plays the spoken directions by stitching recorded clips |
| `scripts/make_clips.py` | Makes those clips in `public/audio` with Kokoro. Run it only if the wording changes; instructions are at the top. |
| `.claude/agents/` | Review agents for Claude Code, each from one point of view: the learner, a clinician and helper, code, and UI/UX. They report and never edit. |

`src/lib` has no React in it apart from the one hook in `store.ts`.

A session is a log of questions, answers, and marks. Scores and the next question are always worked
out from that log. Please keep it that way: don't save anything that can be calculated.
