import { describe, expect, it } from "vitest";
import { isBackwards, longestCorrect, MAX_LENGTH, nextLength, nextSequence } from "./backtrack";
import type { BacktrackSession, Player } from "./model";
import { answerBacktrack, reviewTrial, startBacktrack } from "./session";

const player: Player = { id: "p", name: "P", quickMs: 6000 };
const timing = { ms: 1000, interrupted: false, now: 2 };
const start = () => startBacktrack(player, { id: "s", now: 1, seed: 42 });

/** Plays one turn per entry: true answers correctly, false doesn't. */
function play(results: boolean[]): BacktrackSession {
  return results.reduce((session, right) => {
    const item = nextSequence(session);
    if (!item) throw new Error("The round ended early");
    return answerBacktrack(session, item, right ? [...item].reverse() : item, timing);
  }, start());
}

describe("marking", () => {
  it("accepts only the exact reverse", () => {
    expect(isBackwards([1, 2, 3], [3, 2, 1])).toBe(true);
    expect(isBackwards([1, 2, 3], [1, 2, 3])).toBe(false);
    expect(isBackwards([1, 2, 3], [3, 2])).toBe(false);
  });
});

describe("length of the next sequence", () => {
  it("gives two tries at each length", () => {
    expect(nextLength(play([]).trials)).toBe(2);
    expect(nextLength(play([true]).trials)).toBe(2);
    expect(nextLength(play([true, true]).trials)).toBe(3);
  });

  it("moves on after one miss, and stops after two at the same length", () => {
    expect(nextLength(play([false, true]).trials)).toBe(3);
    const stopped = play([true, true, false, false]);
    expect(nextSequence(stopped)).toBeNull();
    expect(stopped.endedAt).toBe(2);
  });

  it("stops at the maximum length", () => {
    const perfect = play(Array((MAX_LENGTH - 1) * 2).fill(true));
    expect(nextSequence(perfect)).toBeNull();
    expect(longestCorrect(perfect)).toBe(MAX_LENGTH);
  });
});

describe("sequences", () => {
  it("never repeats a shape", () => {
    const item = nextSequence(play(Array(10).fill(true)));
    expect(item).toHaveLength(7);
    expect(new Set(item).size).toBe(7);
  });

  it("can be reproduced, but changes when a round is resumed", () => {
    const session = play(Array(6).fill(true));
    expect(nextSequence(session)).toEqual(nextSequence(session));
    const resumed = nextSequence({ ...session, resumes: 1 });
    expect(resumed).toHaveLength(5);
    expect(resumed).not.toEqual(nextSequence(session));
  });
});

describe("corrections", () => {
  it("change the result but not the automatic mark or the questions asked", () => {
    const session = play([true, true, false, false]);
    const corrected = reviewTrial(session, 2, "correct", "Slipped", 3) as BacktrackSession;
    expect(longestCorrect(session)).toBe(2);
    expect(longestCorrect(corrected)).toBe(3);
    expect(corrected.trials[2].auto).toBe("incorrect");
    expect(nextSequence(corrected)).toBeNull();
  });

  it("can be undone, and the history is kept", () => {
    let session = play([true, true, false, false]);
    session = reviewTrial(session, 2, "correct", "Slipped", 3) as BacktrackSession;
    session = reviewTrial(session, 2, "auto", "Changed my mind", 4) as BacktrackSession;
    expect(longestCorrect(session)).toBe(2);
    expect(session.trials[2].reviews).toHaveLength(2);
  });
});
