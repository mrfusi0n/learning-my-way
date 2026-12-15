# Learning My Way

A small working app, and my portfolio site. The home page is the app, with a short box saying
who made it and why; my past work is on the About page. The app asks one question a parent or tutor can
act on: does this one change help this person? One person plays a short round, then someone who
knows them reviews every answer and can correct the marks.

In **Shape order**, a short list of shapes shows briefly, then you tap them in order. Half the
turns also read the directions aloud. The result puts the two counts side by side, with what the
learner said felt easier.

Everything is saved in the browser. There is no server, account, or tracking. It isn't a
diagnostic tool and has no norms.

I directed the work and Claude Code wrote the code. The reasoning behind the main decisions is on
the site's "How it was built" page.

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
| `src/lib/session.ts` | Starting, answering, and correcting a round |
| `src/lib/store.ts` | Reading and writing browser storage, backups |
| `src/components/` | Screens |
| `src/components/clips.ts` | Plays the spoken directions by stitching recorded clips |
| `scripts/make_clips.py` | Makes those clips in `public/audio` with Kokoro. Run it only if the wording changes; instructions are at the top. |

`src/lib` has no React in it apart from the one hook in `store.ts`.

A session is a log of questions, answers, and marks. Scores and the next question are always worked
out from that log. Please keep it that way: don't save anything that can be calculated.
