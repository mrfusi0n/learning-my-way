import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How it was built",
  description: "The design decisions behind Learning My Way, how AI was used, and what was left out.",
};

type Point = [term: string, text: string];

const decisions: Point[] = [
  [
    "It tests a support, not a kind of learner",
    "Shape order asks whether one change, reading directions aloud, helps one person. It never says “visual learner” or “auditory learner.” Matching teaching to a learning style isn’t supported by research, and the app’s name makes that mistake easy to read into it.",
  ],
  [
    "Both ways get the same turns",
    "Turns come in pairs of the same length, one read aloud and one not, in random order. The directions are a short list of shapes, and they stay on screen for the same time either way, so the sound is the only difference.",
  ],
  [
    "One voice, recorded ahead of time",
    "Browser voices vary from device to device, and some send the words to a server. Instead, a script makes short clips with Kokoro, an open voice model, and the page stitches them together: “Tap these in order:”, then each shape.",
  ],
  [
    "Where the line is drawn",
    "The app calls a difference when the gap is at least half the turns, such as 5 of 6 against 2 of 6. That line is a design choice, not a statistical test. The counts are always shown, and “too close to call” is shown as plainly as a difference.",
  ],
  [
    "The learner gets a say",
    "At the end the learner says which way felt easier. It’s shown next to the counts, not mixed into them. The helper can add a note in their own words, which never changes the result.",
  ],
  [
    "No undo, but the learner can flag a slip",
    "Fixing an answer after the fact blurs what’s being measured. Instead, “Oops, I made a mistake” ends the turn and keeps what was tapped, with a flag. The reviewer sees the flag and decides whether the answer counts.",
  ],
  [
    "People can overrule the score, openly",
    "A reviewer can change any mark and give a reason, so a doorbell during one turn doesn’t decide the result. The automatic mark and every earlier change stay visible.",
  ],
  [
    "A round is a log",
    "The app saves what was asked, what was answered, and the automatic mark. The result and the next turn are both worked out from that log, so a correction updates everything.",
  ],
  [
    "Reloading doesn’t give a second look",
    "A round survives a refresh, but the next turn then has new shapes of the same length and kind. Otherwise a reload would be free extra practice.",
  ],
  [
    "Nothing leaves the browser",
    "There are no accounts, analytics, or database, and the site’s security policy blocks background requests to other sites.",
  ],
];

const leftOut: Point[] = [
  [
    "Norms, percentiles, and labels",
    "Those take real research with real participants. The app compares one person’s turns with their own other turns.",
  ],
  [
    "Claims beyond one round",
    "A result says what happened on one day. It’s a reason to try a support, not proof that it works.",
  ],
  [
    "Full screen reader support for Shape order",
    "The buttons are labeled, but a screen reader would read every turn aloud, leaving nothing to compare.",
  ],
  [
    "Accounts and syncing",
    "Rounds stay on the device they were played on, and anyone can download a copy. A server would mean holding personal data for very little gain.",
  ],
];

const later = [
  "Other supports to compare: one step at a time, larger text, extra time.",
  "A one-page printout to bring to a school or clinician meeting.",
  "A view across several learners for a clinician, which would need accounts and a server.",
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
          <h2 className="text-3xl">Later, maybe</h2>
          <ul className="mt-4 list-disc pl-5">
            {later.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="max-w-prose">
          <h2 className="text-3xl">Keeping it maintainable</h2>
          <p className="mt-4">
            It’s Next.js, TypeScript, and Tailwind, with Zod checking saved data. The rules for
            choosing and marking questions are plain functions with no React in them, so they’re
            easy to test and change. Every push runs type checks, linting, a production build, and
            tests of the rules, a full round, corrections, and common accessibility mistakes.
          </p>
        </section>
      </div>
    </>
  );
}
