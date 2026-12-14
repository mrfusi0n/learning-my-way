"use client";

import { useState } from "react";
import { isBackwards, SHAPE_COUNT } from "@/lib/backtrack";
import { shuffled } from "@/lib/random";
import { BacktrackBoard } from "./backtrack-board";
import { BacktrackTurn } from "./backtrack-turn";

const randomThree = () =>
  shuffled(Array.from({ length: SHAPE_COUNT }, (_, i) => i), Math.random).slice(0, 3);

/** A single unsaved turn for the home page. */
export function TryIt() {
  const [turn, setTurn] = useState<{ id: number; sequence: number[] } | null>(null);
  const [right, setRight] = useState<boolean | null>(null);

  const begin = () => {
    setRight(null);
    setTurn({ id: (turn?.id ?? 0) + 1, sequence: randomThree() });
  };

  if (turn && right === null) {
    return (
      <BacktrackTurn
        key={turn.id}
        sequence={turn.sequence}
        onAnswer={(answer) => setRight(isBackwards(turn.sequence, answer))}
      />
    );
  }
  return (
    <div>
      <p role="status" className="mb-3 font-display text-2xl font-bold">
        {right === null && "Three shapes light up. Tap them backwards."}
        {right === true && "That’s right."}
        {right === false && "Not quite. The last one goes first."}
      </p>
      <BacktrackBoard lit={right === null ? 6 : null} />
      <button type="button" className="btn btn-main mt-4" onClick={begin}>
        {right === null ? "Start" : "Go again"}
      </button>
    </div>
  );
}
