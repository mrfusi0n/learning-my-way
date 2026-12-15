"use client";

import { useState } from "react";
import { shuffled } from "@/lib/random";
import { isInOrder, SHAPE_COUNT } from "@/lib/shape-order";
import { ShapeBoard } from "./board";
import { SampleButton } from "./sample-button";
import { unlockAudio, useClips } from "./clips";
import { ShapeOrderTurn } from "./shape-order-turn";

type Turn = { shapes: number[]; aloud: boolean };

const randomThree = () =>
  shuffled(Array.from({ length: SHAPE_COUNT }, (_, i) => i), Math.random).slice(0, 3);

/** Two unsaved turns for the home page: one plain, one read aloud. */
export function TryIt() {
  const clips = useClips();
  // If the sound can't load, the try-it still works, with one plain turn.
  const sound = clips !== "failed";
  const [turns, setTurns] = useState<Turn[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const [run, setRun] = useState(0);

  function begin() {
    unlockAudio();
    const plain = { shapes: randomThree(), aloud: false };
    setTurns(sound ? [plain, { shapes: randomThree(), aloud: true }] : [plain]);
    setResults([]);
    setRun(run + 1);
  }

  const current = turns[results.length];
  if (current) {
    return (
      <div>
        <p className="mb-2 text-soft">
          {`Turn ${results.length + 1} of ${turns.length}: ${current.aloud ? "read aloud" : "not read aloud"}`}
        </p>
        <ShapeOrderTurn
          key={`${run}-${results.length}`}
          {...current}
          onAnswer={(answer) => setResults([...results, isInOrder(current.shapes, answer)])}
        />
      </div>
    );
  }

  const done = turns.length > 0;
  const word = (right: boolean) => (right ? "right" : "missed");
  return (
    <div>
      {/* Same line as the turn label, so the board doesn't jump when the turns start. */}
      <p className="mb-2 text-soft">{sound ? "Two turns: one plain, one read aloud" : "One turn"}</p>
      <div role="status" className="mb-3 flex min-h-[14.5rem] flex-col justify-center rounded-2xl bg-mist px-5 py-3">
        {!done ? (
          <p className="font-display text-2xl font-bold">
            Read the list, then tap the shapes in order. Turn the sound on.
          </p>
        ) : (
          <>
            <p className="font-display text-2xl font-bold">
              {turns
                .map((turn, i) => `${turn.aloud ? "Read aloud" : "Not read aloud"}: ${word(results[i])}.`)
                .join(" ")}
            </p>
            <p className="mt-1">
              {!sound
                ? "The sound didn’t load, so there was no turn read aloud."
                : "A real round has six of each, mixed, and shows them side by side."}
            </p>
          </>
        )}
      </div>
      <ShapeBoard />
      <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" className="btn btn-main" disabled={clips === "loading"} onClick={begin}>
          {done ? "Go again" : "Try two turns"}
        </button>
        <SampleButton className="btn btn-plain">See a sample result</SampleButton>
      </p>
    </div>
  );
}
