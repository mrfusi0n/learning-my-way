import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How it was built",
  description: "The design decisions behind Learning My Way, how AI was used, and what was left out.",
};

type Point = [term: string, text: string];

const decisions: Point[] = [
  [
    "A round is a log",
    "The app saves what was asked, what was answered, and the automatic mark. Scores, the next question, and the math grid are all worked out from that log, so a correction updates everything and nothing falls out of step.",
  ],
  [
    "People can overrule the score, openly",
    "A reviewer can change any mark and give a reason. The automatic mark and every earlier change stay visible. A correction never alters which questions were asked.",
  ],
  [
    "Reloading doesn’t give a second look",
    "A round survives a refresh, but Backtrack then shows a new sequence of the same length. Otherwise a reload would be free extra practice.",
  ],
  [
    "Rounds stay short",
    "Two misses at the same length end a Backtrack round. Math rounds are twelve questions plus one more try at each miss, weighted toward what needs work, with a couple of known facts mixed in.",
  ],
  [
    "The clock is out of sight",
    "Answers are timed, but the player never sees it. What counts as quick is set for each person, and a time is flagged if they left the page.",
  ],
  [
    "Nothing leaves the browser",
    "There are no accounts, analytics, or database. The site’s security policy also tells the browser to block background requests to other sites.",
  ],
];

const leftOut: Point[] = [
  [
    "Norms, percentiles, and labels",
    "Those take real research with real participants. The app compares a person only with their own earlier rounds.",
  ],
  [
    "Claims that it trains memory",
    "Practice makes people better at the game itself. I don’t claim more than that.",
  ],
  [
    "Full screen reader support for Backtrack",
    "The buttons are labeled, but the task is visual. Reading the shapes aloud would turn it into a different test, with results that can’t be compared.",
  ],
  [
    "Accounts and syncing",
    "A backup file moves rounds between devices. A server would mean holding personal data for very little gain.",
  ],
];

function Points({ items }: { items: Point[] }) {
  return (
    <dl className="mt-5 grid gap-x-12 gap-y-6 md:grid-cols-2">
      {items.map(([term, text]) => (
        <div key={term}>
          <dt className="font-display text-xl font-bold">{term}</dt>
          <dd className="mt-1">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function HowPage() {
  return (
    <>
      <div className="bg-blush">
        <div className="wrap py-12">
          <h1 className="text-5xl">How it was built</h1>
          <p className="mt-4 max-w-prose text-xl">
            I directed this and Claude Code wrote the code. I wanted something small that shows how
            I work, and that would be useful at a kitchen table as well as in a demo.
          </p>
        </div>
      </div>
      <div className="wrap grid gap-14 py-12">
        <section>
          <h2 className="text-3xl">Decisions worth explaining</h2>
          <Points items={decisions} />
        </section>
        <section>
          <h2 className="text-3xl">Left out on purpose</h2>
          <Points items={leftOut} />
        </section>
        <section className="max-w-prose">
          <h2 className="text-3xl">Keeping it maintainable</h2>
          <p className="mt-4">
            It’s Next.js, TypeScript, and Tailwind, with Zod checking saved data. The rules for
            choosing and marking questions are plain functions with no React in them, so they’re
            easy to test and change. Every push runs type checks, linting, a production build, and
            tests of the rules, both activities, corrections, and common accessibility mistakes.
          </p>
        </section>
      </div>
    </>
  );
}
