import { finalMark } from "./marks";
import type { BacktrackSession } from "./model";
import { seeded, shuffled } from "./random";

export const SHAPE_COUNT = 8;
export const START_LENGTH = 2;
export const MAX_LENGTH = 7;
export const TRIES_PER_LENGTH = 2;

/**
 * Length of the next sequence, or null when the round is over. Two tries at each
 * length; missing both ends the round, so nobody sits through a string of failures.
 *
 * Uses automatic marks on purpose. A later correction changes the result, but it
 * can't change which questions were asked.
 */
export function nextLength(trials: BacktrackSession["trials"]): number | null {
  const last = trials.at(-1);
  if (!last) return START_LENGTH;
  const length = last.item.length;
  const tries = trials.filter((trial) => trial.item.length === length);
  if (tries.length < TRIES_PER_LENGTH) return length;
  if (tries.every((trial) => trial.auto === "incorrect")) return null;
  return length < MAX_LENGTH ? length + 1 : null;
}

/**
 * The next sequence. `resumes` is part of the seed so that reloading the page gives
 * a fresh sequence of the same length, not a second look at the same one.
 */
export function nextSequence(
  session: Pick<BacktrackSession, "seed" | "resumes" | "trials">,
): number[] | null {
  const length = nextLength(session.trials);
  if (length === null) return null;
  const random = seeded(session.seed + session.trials.length * 101 + session.resumes * 7919);
  const shapes = Array.from({ length: SHAPE_COUNT }, (_, i) => i);
  return shuffled(shapes, random).slice(0, length);
}

export function isBackwards(sequence: readonly number[], answer: readonly number[]): boolean {
  return (
    sequence.length === answer.length &&
    sequence.every((shape, i) => shape === answer[answer.length - 1 - i])
  );
}

/** Longest sequence with at least one correct try, or 0. */
export function longestCorrect(session: BacktrackSession): number {
  return Math.max(
    0,
    ...session.trials
      .filter((trial) => finalMark(trial) === "correct")
      .map((trial) => trial.item.length),
  );
}
