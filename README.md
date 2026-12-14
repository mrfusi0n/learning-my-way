# Learning My Way

My portfolio site, built around a small working assessment app. One person plays a short round,
then someone who knows them reviews every answer and can correct the marks.

- **Backtrack:** shapes light up, and you tap them back in reverse order.
- **Math facts:** twelve questions weighted toward what the player still finds hard, plus a grid
  showing which facts are solid, almost there, or shaky.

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
| `src/lib/backtrack.ts`, `facts.ts` | Rules for each activity: what to ask next, how to mark it |
| `src/lib/session.ts` | Starting, answering, and correcting a round |
| `src/lib/store.ts` | Reading and writing browser storage, backups |
| `src/components/` | Screens |

`src/lib` has no React in it apart from the one hook in `store.ts`.

A session is a log of questions, answers, and marks. Scores and the next question are always worked
out from that log. Please keep it that way: don't save anything that can be calculated.

To add an activity, add its session type to `model.ts`, write its rules beside `facts.ts`, and
handle it in `play.tsx` and `review.tsx`. TypeScript flags most of the places that need a case.
