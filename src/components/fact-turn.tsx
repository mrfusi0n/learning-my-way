"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { question, solve } from "@/lib/facts";
import type { Fact } from "@/lib/model";

type Props = {
  fact: Fact;
  onAnswer: (answer: number | null, ms: number) => void;
};

/**
 * One question. A right answer moves straight on; a miss shows the answer first,
 * because this activity is practice. Give it a new `key` for each question.
 */
export function FactTurn({ fact, onAnswer }: Props) {
  const [text, setText] = useState("");
  const [missed, setMissed] = useState<{ answer: number | null; ms: number } | null>(null);
  const shownAt = useRef(0);
  const { answer } = solve(fact);

  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  function give(given: number | null) {
    const ms = performance.now() - shownAt.current;
    if (given === answer) onAnswer(given, ms);
    else setMissed({ answer: given, ms });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text !== "") give(Number(text));
  }

  if (missed) {
    return (
      <div className="text-center">
        <p role="status" className="py-8 font-display text-5xl font-bold">
          {question(fact)} = <span className="rounded-xl bg-lit px-3">{answer}</span>
        </p>
        <button
          type="button"
          autoFocus
          className="btn btn-main min-w-40"
          onClick={() => onAnswer(missed.answer, missed.ms)}
        >
          Next
        </button>
      </div>
    );
  }

  const type = (digit: string) => setText((now) => (now + digit).slice(0, 3));
  const key = "btn min-h-14 font-display text-2xl";
  return (
    <form onSubmit={submit} className="mx-auto max-w-xs">
      <label htmlFor="answer" className="block py-6 text-center font-display text-6xl font-bold">
        {question(fact)}
      </label>
      {/* inputMode="none" keeps the phone keyboard from covering the number pad. */}
      <input
        id="answer"
        className="field mb-3 w-full text-center font-display text-3xl font-bold"
        inputMode="none"
        autoComplete="off"
        autoFocus
        value={text}
        onChange={(event) => setText(event.target.value.replace(/\D/g, "").slice(0, 3))}
      />
      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <button key={digit} type="button" className={key} onClick={() => type(digit)}>{digit}</button>
        ))}
        <button type="button" className={key} aria-label="Erase" onClick={() => setText(text.slice(0, -1))}>←</button>
        <button type="button" className={key} onClick={() => type("0")}>0</button>
        <button type="submit" className={`${key} btn-main`} disabled={text === ""}>OK</button>
      </div>
      <button type="button" className="btn btn-plain mt-3 w-full" onClick={() => give(null)}>
        I don’t know
      </button>
    </form>
  );
}
