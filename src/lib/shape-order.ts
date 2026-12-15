import { tally } from "./marks";
import type { Session } from "./model";
import { seeded, shuffled } from "./random";

export const SHAPE_COUNT = 8;

/**
 * How many turns a round can have, and the list lengths each way gets. Every size is a full
 * round, but 4 turns is only 2 each way, so it shows the counts without calling a difference.
 */
export const LENGTHS = {
  4: [3, 4],
  8: [3, 4, 4, 5],
  12: [3, 3, 4, 4, 5, 5],
} as const;
export type RoundSize = keyof typeof LENGTHS;
export const ROUND_SIZES = [4, 8, 12] as const satisfies RoundSize[];

/** Each way needs at least this many answers that count before the two are compared. */
export const MIN_COUNTED = 4;

/**
 * How far apart the two ways must be, as a share of the turns, before the app calls
 * a difference: 3 of 6. This is a design choice, not a statistical test.
 */
export const CLEAR_GAP = 0.5;

type Turn = { length: number; aloud: boolean };

/**
 * Length and way of every turn, from the seed alone. Turns come in pairs of the same
 * length, one read aloud and one not, in random order within the pair. So both ways
 * get the same lengths at the same point in the round, and tiredness or warming up
 * falls on both equally.
 */
export function turnPlan(seed: number, turns: RoundSize): Turn[] {
  const random = seeded(seed);
  return LENGTHS[turns].flatMap((length) => {
    const aloudFirst = random() < 0.5;
    return [
      { length, aloud: aloudFirst },
      { length, aloud: !aloudFirst },
    ];
  });
}

/**
 * The next turn, or null when all turns are done. `resumes` changes the shapes but
 * not the length or the way, so reloading gives a fresh turn of the same kind rather
 * than a second look at the same one.
 */
export function nextTurn(
  session: Pick<Session, "seed" | "resumes" | "trials" | "turns">,
): { shapes: number[]; aloud: boolean } | null {
  const turn = turnPlan(session.seed, session.turns)[session.trials.length];
  if (!turn) return null;
  const random = seeded(session.seed + session.trials.length * 101 + session.resumes * 7919);
  const all = Array.from({ length: SHAPE_COUNT }, (_, i) => i);
  return { shapes: shuffled(all, random).slice(0, turn.length), aloud: turn.aloud };
}

export function isInOrder(shapes: readonly number[], answer: readonly number[]): boolean {
  return shapes.length === answer.length && shapes.every((shape, i) => shape === answer[i]);
}

export type Count = { right: number; counted: number };

/** Right answers and answers that count, for each way, after any corrections. */
export function counts(session: Pick<Session, "trials">): { aloud: Count; plain: Count } {
  return {
    aloud: tally(session.trials.filter((trial) => trial.item.aloud)),
    plain: tally(session.trials.filter((trial) => !trial.item.aloud)),
  };
}

/** Which way went better, if the gap is clear. "close" is a normal result, not a failure. */
export type Verdict = "aloud" | "plain" | "close" | "too-few";

export function verdict({ aloud, plain }: { aloud: Count; plain: Count }): Verdict {
  if (aloud.counted < MIN_COUNTED || plain.counted < MIN_COUNTED) return "too-few";
  // The gap between the two shares, multiplied through so 3 of 6 lands exactly on the line.
  const gap = aloud.right * plain.counted - plain.right * aloud.counted;
  const line = CLEAR_GAP * aloud.counted * plain.counted;
  if (gap >= line) return "aloud";
  if (-gap >= line) return "plain";
  return "close";
}
