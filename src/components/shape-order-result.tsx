"use client";

import { type FormEvent, useState } from "react";
import { type Mark, markNames, markOf } from "@/lib/marks";
import type { Felt, Player, Session, Trial } from "@/lib/model";
import { withSession } from "@/lib/session";
import { update } from "@/lib/store";
import { type Count, counts, MIN_COUNTED, type Verdict, verdict } from "@/lib/shape-order";
import { Shape, shapeList, shapes } from "./shapes";

const headlines: Record<Verdict, string> = {
  aloud: "Went better with reading aloud this time",
  plain: "Went better without reading aloud this time",
  close: "Too close to call",
  "too-few": "Not enough answers to compare",
};

/** Worded from the counts, so it stays true when a turn doesn’t count. */
function explanation(result: Verdict, { aloud, plain }: { aloud: Count; plain: Count }): string {
  const sample =
    aloud.counted === plain.counted
      ? `${aloud.counted} answers each way`
      : `${aloud.counted} answers with reading aloud and ${plain.counted} without`;
  switch (result) {
    case "aloud":
    case "plain":
      return `The shares of right answers each way are at least half apart, such as 5 of 6 against 2 of 6. That’s the line this app uses to call a difference, a design choice rather than a statistical test. This round had ${sample}, still a small sample, so try another round on a different day before changing anything.`;
    case "close":
      return `The shares of right answers each way are less than half apart, so this round doesn’t show that reading aloud makes a difference. That’s a common and useful answer. With ${sample}, another round on a different day would make it clearer.`;
    case "too-few":
      return `Each way needs at least ${MIN_COUNTED} answers that count before the two are compared. A round of 8 or 12 turns can show a difference.`;
  }
}

const feltSentences: Record<Felt | "none", string> = {
  aloud: "said reading aloud felt easier.",
  plain: "said it felt easier without reading aloud.",
  same: "said both felt about the same.",
  unsure: "wasn’t sure which felt easier.",
  none: "wasn’t asked which felt easier, because the round stopped early.",
};

/** The two counts side by side, what the learner said, and the helper's note. */
export function ShapeOrderResult({ session, player }: { session: Session; player: Player }) {
  const both = counts(session);
  const result = verdict(both);
  const flagged = session.trials.filter((t) => t.oops).length;
  return (
    <section className="my-8">
      <h2 className="text-3xl">{headlines[result]}</h2>
      <div className="mt-5 grid max-w-xl grid-cols-2 gap-3">
        <Way label="With reading aloud" count={both.aloud} trials={session.trials.filter((t) => t.item.aloud)} />
        <Way label="Without" count={both.plain} trials={session.trials.filter((t) => !t.item.aloud)} />
      </div>
      <p className="mt-5 text-xl">{`${player.name} ${feltSentences[session.felt ?? "none"]}`}</p>
      {flagged > 0 && (
        <p className="mt-2 max-w-prose">
          {`${player.name} said they made a mistake on ${flagged === 1 ? "1 answer" : `${flagged} answers`}, flagged below. Flagged answers still count.`}
        </p>
      )}
      <p className="mt-3 max-w-prose">{explanation(result, both)}</p>
      <p className="mt-3 max-w-prose text-soft">
        This tests one support for one person. It doesn’t say what kind of learner anyone is, and it
        isn’t a diagnosis.
      </p>
      <HelperNote session={session} />
    </section>
  );
}

const symbols: Record<Mark, string> = { correct: "✓", incorrect: "✗", skip: "–" };

function Way({ label, count, trials }: { label: string; count: Count; trials: Trial[] }) {
  return (
    <div className="rounded-2xl border-2 border-ink p-4">
      <h3 className="text-lg">{label}</h3>
      <p className="font-display text-4xl font-bold">{`${count.right} of ${count.counted}`}</p>
      <p aria-hidden="true" className="mt-1 flex gap-1.5 text-lg">
        {trials.map((trial, i) => (
          <span key={i} title={markNames[markOf(trial)]}>
            {symbols[markOf(trial)]}
          </span>
        ))}
      </p>
    </div>
  );
}

function HelperNote({ session }: { session: Session }) {
  const [saved, setSaved] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note")).trim();
    update((data) => withSession(data, { ...session, note }));
    setSaved(true);
  }

  return (
    <form onSubmit={submit} className="mt-6 grid max-w-xl gap-2">
      <label htmlFor="note" className="font-semibold">
        Your note (optional)
      </label>
      <p id="note-hint" className="-mt-2 text-soft">
        What did you see that the counts can’t show? It never changes the result.
      </p>
      <textarea
        id="note"
        name="note"
        aria-describedby="note-hint"
        defaultValue={session.note}
        maxLength={500}
        rows={3}
        className="field"
        onChange={() => setSaved(false)}
      />
      <p className="flex items-center gap-4">
        <button type="submit" className="btn">
          Save note
        </button>
        <span role="status">{saved ? "Saved" : ""}</span>
      </p>
    </form>
  );
}

/** What happened on a turn besides the taps, worded so the symbol isn't the only signal. */
function notes(trial: Trial): string[] {
  const stopped = !trial.oops && trial.answer.length < trial.item.shapes.length;
  return [
    trial.oops && "⚑ Said they made a mistake",
    stopped && "? Said they didn’t remember",
    trial.interrupted && "⏸ Left the page, doesn’t count",
  ].filter((note) => note !== false);
}

/** One turn in the list of answers: which way, what was asked, and what was tapped. */
export function ShapeOrderAnswer({ trial }: { trial: Trial }) {
  const { shapes: asked, aloud } = trial.item;
  return (
    <div>
      <p className="font-semibold">{aloud ? "Read aloud" : "Not read aloud"}</p>
      <p className="text-soft">{`Tap these in order: ${shapeList(asked)}.`}</p>
      <ShapeRow label="Asked" items={asked} />
      <ShapeRow label="Tapped" items={trial.answer} />
      {notes(trial).map((note) => (
        <p key={note} className="mt-1 w-fit rounded-md bg-mist px-2 font-semibold">
          {note}
        </p>
      ))}
    </div>
  );
}

function ShapeRow({ label, items }: { label: string; items: number[] }) {
  return (
    <p className="flex min-h-7 items-center gap-1.5">
      <span className="w-16 shrink-0 text-soft">{label}</span>
      <span className="sr-only">{items.length ? items.map((i) => shapes[i].name).join(", ") : "Nothing"}</span>
      {items.map((shape, i) => (
        <Shape key={i} index={shape} className="size-6" />
      ))}
    </p>
  );
}
