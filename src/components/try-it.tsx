"use client";

import { useState } from "react";
import { shuffled } from "@/lib/random";
import { isInOrder, SHAPE_COUNT } from "@/lib/twoways";
import { ShapeBoard } from "./board";
import { SampleButton } from "./sample-button";
import { unlockSpeech, useVoice } from "./speech";
import { TwoWaysTurn } from "./two-ways-turn";

type Turn = { shapes: number[]; aloud: boolean };

const randomThree = () =>
  shuffled(Array.from({ length: SHAPE_COUNT }, (_, i) => i), Math.random).slice(0, 3);

/** Two unsaved turns for the home page: one plain, one read aloud. */
export function TryIt() {
  const voice = useVoice();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const [run, setRun] = useState(0);

  function begin() {
    unlockSpeech(voice);
    const plain = { shapes: randomThree(), aloud: false };
    setTurns(voice ? [plain, { shapes: randomThree(), aloud: true }] : [plain]);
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
        <TwoWaysTurn
          key={`${run}-${results.length}`}
          {...current}
          voice={voice ?? null}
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
      <p className="mb-2 text-soft">{voice === null ? "One turn" : "Two turns: one plain, one read aloud"}</p>
      <div role="status" className="mb-3 min-h-[7.5rem] rounded-2xl bg-mist px-5 py-3">
        {!done ? (
          <p className="font-display text-2xl font-bold">
            Read the directions, then tap the shapes in order. Turn the sound on.
          </p>
        ) : (
          <>
            <p className="font-display text-2xl font-bold">
              {turns
                .map((turn, i) => `${turn.aloud ? "Read aloud" : "Not read aloud"}: ${word(results[i])}.`)
                .join(" ")}
            </p>
            <p className="mt-1">
              {voice === null
                ? "This browser has no voice on the device, so there was no turn read aloud."
                : "A real round has six of each, mixed, and shows them side by side."}
            </p>
          </>
        )}
      </div>
      <ShapeBoard />
      <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" className="btn btn-main" disabled={voice === undefined} onClick={begin}>
          {done ? "Go again" : "Try two turns"}
        </button>
        <SampleButton className="btn btn-plain">See a sample result</SampleButton>
      </p>
    </div>
  );
}
