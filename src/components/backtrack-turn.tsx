"use client";

import { useRef, useState } from "react";
import { BacktrackBoard } from "./backtrack-board";
import { usePlayback } from "./use-playback";

type Props = {
  sequence: number[];
  onAnswer: (answer: number[], ms: number) => void;
};

/** One turn: watch the sequence, then tap it back. Give it a new `key` for each turn. */
export function BacktrackTurn({ sequence, onAnswer }: Props) {
  const [watching, setWatching] = useState(true);
  const [tapped, setTapped] = useState<number[]>([]);
  const answerFrom = useRef(0);

  const lit = usePlayback(sequence, watching, () => {
    answerFrom.current = performance.now();
    setWatching(false);
  });

  function tap(shape: number) {
    // Shapes never repeat in a sequence, so a second tap on the same one is a bounce.
    if (tapped.at(-1) === shape || tapped.length === sequence.length) return;
    const answer = [...tapped, shape];
    setTapped(answer);
    if (answer.length === sequence.length) onAnswer(answer, performance.now() - answerFrom.current);
  }

  return (
    <div>
      <p role="status" className="mb-3 font-display text-2xl font-bold">
        {watching ? "Watch" : "Now tap them backwards"}
      </p>
      <BacktrackBoard lit={lit} onTap={watching ? undefined : tap} />
      <p className="mt-3 flex h-6 items-center gap-2">
        <span className="sr-only">{`${tapped.length} of ${sequence.length} tapped`}</span>
        {sequence.map((shape, i) => (
          <span
            key={shape}
            aria-hidden="true"
            className={`size-4 rounded-full border-2 border-ink ${i < tapped.length ? "bg-ink" : ""}`}
          />
        ))}
      </p>
    </div>
  );
}
