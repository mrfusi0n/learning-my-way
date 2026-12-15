"use client";

import { useEffect, useRef, useState } from "react";
import { ShapeBoard } from "./board";
import { directions } from "./shapes";
import { speak, stopSpeaking } from "./speech";

const LEAD_IN = 800;

/** How long the directions stay on screen. The same with or without reading aloud. */
export const showMs = (length: number) => 1200 + length * 1400;

type Props = {
  shapes: number[];
  aloud: boolean;
  /** Needed for turns read aloud. */
  voice: string | null;
  /** Gets fewer shapes than asked for if the player says they don't remember. */
  onAnswer: (answer: number[], ms: number) => void;
};

/** One turn: read (and maybe hear) the directions, then tap the shapes. Give it a new `key` for each turn. */
export function TwoWaysTurn({ shapes, aloud, voice, onAnswer }: Props) {
  const [phase, setPhase] = useState<"ready" | "showing" | "answering">("ready");
  const [tapped, setTapped] = useState<number[]>([]);
  const answerFrom = useRef(0);
  const board = useRef<HTMLDivElement>(null);
  const text = directions(shapes);
  const count = shapes.length;

  useEffect(() => {
    const timers = [
      setTimeout(() => {
        setPhase("showing");
        if (aloud && voice) speak(text, voice);
      }, LEAD_IN),
      setTimeout(() => {
        answerFrom.current = performance.now();
        setPhase("answering");
      }, LEAD_IN + showMs(count)),
    ];
    return () => {
      timers.forEach(clearTimeout);
      stopSpeaking();
    };
  }, [aloud, voice, text, count]);

  // Keyboard users land on the board as soon as they can answer.
  useEffect(() => {
    if (phase === "answering") board.current?.querySelector("button")?.focus();
  }, [phase]);

  function tap(shape: number) {
    // Shapes never repeat in a turn, so a second tap on the same one is a bounce.
    if (tapped.at(-1) === shape || tapped.length === shapes.length) return;
    const answer = [...tapped, shape];
    setTapped(answer);
    if (answer.length === shapes.length) onAnswer(answer, performance.now() - answerFrom.current);
  }

  const answering = phase === "answering";
  return (
    <div>
      <p role="status" className="sr-only">
        {answering ? "Now tap them in order" : phase === "showing" ? "Directions" : "Get ready"}
      </p>
      <p className="mb-3 flex min-h-[7.5rem] items-center rounded-2xl bg-mist px-5 py-3 font-display text-2xl font-bold">
        {phase === "showing" ? text : answering ? "Now tap them in order" : "Get ready…"}
      </p>
      <div ref={board}>
        <ShapeBoard onTap={answering ? tap : undefined} />
      </div>
      <div className="mt-3 flex min-h-11 flex-wrap items-center gap-x-6 gap-y-2">
        <p className="flex items-center gap-2">
          <span className="sr-only">{`${tapped.length} of ${shapes.length} tapped`}</span>
          {shapes.map((shape, i) => (
            <span
              key={shape}
              aria-hidden="true"
              className={`size-4 rounded-full border-2 border-ink ${i < tapped.length ? "bg-ink" : ""}`}
            />
          ))}
        </p>
        {answering && (
          <button
            type="button"
            className="btn btn-plain"
            onClick={() => onAnswer(tapped, performance.now() - answerFrom.current)}
          >
            I don’t remember
          </button>
        )}
      </div>
    </div>
  );
}
