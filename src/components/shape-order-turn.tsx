"use client";

import { useEffect, useRef, useState } from "react";
import { ShapeBoard } from "./board";
import { playDirections, stopAudio } from "./clips";
import { shapes as allShapes } from "./shapes";

const LEAD_IN = 800;

/** How long the directions stay on screen. The same with or without reading aloud. */
export const showMs = (length: number) => 1200 + length * 1400;

type Props = {
  shapes: number[];
  aloud: boolean;
  /**
   * Gets fewer shapes than asked for if the player says they don't remember or made a mistake.
   * `oops` is true when they said they made a mistake.
   */
  onAnswer: (answer: number[], ms: number, oops: boolean) => void;
};

/**
 * One turn: read (and maybe hear) the directions, then tap the shapes, then press Next.
 * There's no undo, since fixing an answer after the fact blurs what's measured. Instead the learner
 * can say they made a mistake: the turn ends, and their taps are kept with a flag for the reviewer.
 * Give it a new `key` for each turn.
 */
export function ShapeOrderTurn({ shapes, aloud, onAnswer }: Props) {
  const [phase, setPhase] = useState<"ready" | "showing" | "answering">("ready");
  const [tapped, setTapped] = useState<number[]>([]);
  const [lit, setLit] = useState<number | null>(null);
  const [oops, setOops] = useState(false);
  const answerFrom = useRef(0);
  const lastTapAt = useRef(0);
  const board = useRef<HTMLDivElement>(null);
  // A string, so the effect below doesn't restart when the parent passes a new array.
  const key = shapes.join();

  useEffect(() => {
    const sequence = key.split(",").map(Number);
    const timers = [
      setTimeout(() => {
        setPhase("showing");
        if (aloud) playDirections(sequence);
      }, LEAD_IN),
      setTimeout(() => {
        answerFrom.current = performance.now();
        setPhase("answering");
      }, LEAD_IN + showMs(sequence.length)),
    ];
    return () => {
      timers.forEach(clearTimeout);
      stopAudio();
    };
  }, [aloud, key]);

  // A tapped shape stays lit for a moment, then fades.
  useEffect(() => {
    if (lit === null) return;
    const timer = setTimeout(() => setLit(null), 150);
    return () => clearTimeout(timer);
  }, [lit, tapped]);

  // Keyboard users land on the board as soon as they can answer.
  useEffect(() => {
    if (phase === "answering") board.current?.querySelector("button")?.focus();
  }, [phase]);

  function tap(shape: number) {
    // Shapes never repeat in a turn, so a second tap on the same one is a bounce.
    if (tapped.at(-1) === shape || tapped.length === shapes.length) return;
    setTapped([...tapped, shape]);
    setLit(shape);
    lastTapAt.current = performance.now();
  }

  function sayOops() {
    lastTapAt.current = performance.now();
    setOops(true);
  }

  const answering = phase === "answering";
  const done = tapped.length === shapes.length;
  const canTap = answering && !done && !oops;
  return (
    <div>
      <p role="status" className="sr-only">
        {oops ? "No problem. On to the next one." : answering ? "Now tap them in order" : phase === "showing" ? "Directions" : "Get ready"}
      </p>
      {/* Tall enough for the longest list, so the board never moves. */}
      <div className="mb-3 flex min-h-[14.5rem] flex-col justify-center rounded-2xl bg-mist px-5 py-3 font-display text-2xl font-bold">
        {phase === "showing" ? (
          <>
            <p>Tap these in order:</p>
            <ul aria-label="Shapes to tap" className="mt-1 leading-snug">
              {shapes.map((shape) => (
                <li key={shape}>{allShapes[shape].name}</li>
              ))}
            </ul>
          </>
        ) : (
          <p>{oops ? "No problem. On to the next one." : answering ? "Now tap them in order" : "Get ready…"}</p>
        )}
      </div>
      {/* Dimmed and covered until the shapes can be tapped. The bar empties as the reading time runs out. */}
      <div ref={board} className={`relative ${answering ? "" : "[&_button]:opacity-40"}`}>
        <ShapeBoard onTap={canTap ? tap : undefined} lit={lit} />
        {!answering && (
          <div aria-hidden="true" className="absolute inset-0 grid place-items-center rounded-3xl">
            <div className="rounded-2xl bg-white px-6 py-4 text-center font-display text-2xl font-bold">
              Get ready…
              <div className="mt-2 h-2 w-40 overflow-hidden rounded-full bg-line">
                {phase === "showing" && (
                  <div
                    className="h-full origin-left rounded-full bg-ink"
                    style={{ animation: `drain ${showMs(shapes.length)}ms linear forwards` }}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Next keeps its place on the right; the links beside it wrap, so a phone never pushes it down. */}
      <div className="mt-3 flex min-h-11 items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5">
          <p className="flex min-h-11 items-center gap-2">
            <span className="sr-only">{`${tapped.length} of ${shapes.length} tapped`}</span>
            {shapes.map((shape, i) => (
              <span
                key={shape}
                aria-hidden="true"
                className={`size-4 rounded-full border-2 border-ink ${i < tapped.length ? "bg-ink" : ""}`}
              />
            ))}
          </p>
          {answering && tapped.length > 0 && !oops && (
            <button type="button" className="btn btn-plain" onClick={sayOops}>
              Oops, I made a mistake
            </button>
          )}
          {canTap && (
            <button
              type="button"
              className="btn btn-plain"
              onClick={() => onAnswer(tapped, performance.now() - answerFrom.current, false)}
            >
              I don’t remember
            </button>
          )}
        </div>
        {(done || oops) && (
          <button
            type="button"
            autoFocus
            className="btn btn-main shrink-0 px-6"
            onClick={() => onAnswer(tapped, lastTapAt.current - answerFrom.current, oops)}
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
