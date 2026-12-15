import { describe, expect, it } from "vitest";
import type { Player, TwoWaysSession } from "./model";
import { answerTwoWays, finishTwoWays, reviewTrial, startTwoWays } from "./session";
import {
  counts,
  isInOrder,
  LENGTHS,
  nextTurn,
  TURNS,
  turnPlan,
  verdict,
} from "./twoways";
import { pickVoice } from "./voice";

const player: Player = { id: "p", name: "P", quickMs: 6000 };
const timing = { ms: 1000, interrupted: false };
const start = (seed = 42) => startTwoWays(player, { id: "s", now: 1, seed });

/** Plays every turn. `right` decides, from the turn's way, whether it's answered correctly. */
function play(right: (aloud: boolean, turn: number) => boolean, seed = 42): TwoWaysSession {
  let session = start(seed);
  for (let item = nextTurn(session); item; item = nextTurn(session)) {
    const answer = right(item.aloud, session.trials.length) ? item.shapes : [...item.shapes].reverse();
    session = answerTwoWays(session, item, answer, timing);
  }
  return session;
}

describe("turns", () => {
  it("are matched: each way gets the same lengths, at the same points", () => {
    for (const seed of [1, 2, 3, 99]) {
      const plan = turnPlan(seed);
      expect(plan).toHaveLength(TURNS);
      const lengths = (aloud: boolean) => plan.filter((t) => t.aloud === aloud).map((t) => t.length);
      expect(lengths(true)).toEqual(LENGTHS);
      expect(lengths(false)).toEqual(LENGTHS);
    }
  });

  it("are mixed, in an order that changes from round to round", () => {
    const orders = new Set([1, 2, 3, 4, 5, 6].map((seed) => turnPlan(seed).map((t) => +t.aloud).join("")));
    expect(orders.size).toBeGreaterThan(1);
  });

  it("never repeat a shape within a turn", () => {
    const session = play(() => true);
    session.trials.forEach(({ item }) => expect(new Set(item.shapes).size).toBe(item.shapes.length));
  });

  it("can be reproduced, but change shapes and keep their kind when a round is resumed", () => {
    const session = { ...start(), trials: play(() => true).trials.slice(0, 5) };
    expect(nextTurn(session)).toEqual(nextTurn(session));
    const resumed = nextTurn({ ...session, resumes: 1 })!;
    expect(resumed.shapes).not.toEqual(nextTurn(session)!.shapes);
    expect(resumed.shapes).toHaveLength(nextTurn(session)!.shapes.length);
    expect(resumed.aloud).toBe(nextTurn(session)!.aloud);
  });

  it("end after the last one, and the round waits for the learner's opinion", () => {
    const session = play(() => true);
    expect(nextTurn(session)).toBeNull();
    expect(session.endedAt).toBeNull();
    expect(finishTwoWays(session, "same", 5)).toMatchObject({ felt: "same", endedAt: 5 });
  });
});

describe("marking", () => {
  it("accepts only the exact order", () => {
    expect(isInOrder([1, 2, 3], [1, 2, 3])).toBe(true);
    expect(isInOrder([1, 2, 3], [3, 2, 1])).toBe(false);
    expect(isInOrder([1, 2, 3], [1, 2])).toBe(false);
  });
});

describe("result", () => {
  const count = (right: number, counted = 6) => ({ right, counted });

  it("calls a difference at a gap of 3 of 6 or more", () => {
    expect(verdict({ aloud: count(5), plain: count(2) })).toBe("aloud");
    expect(verdict({ aloud: count(1), plain: count(6) })).toBe("plain");
  });

  it("calls it too close below that", () => {
    expect(verdict({ aloud: count(5), plain: count(3) })).toBe("close");
    expect(verdict({ aloud: count(6), plain: count(6) })).toBe("close");
  });

  it("doesn't compare when either way has fewer than 4 answers that count", () => {
    expect(verdict({ aloud: count(3, 3), plain: count(0, 6) })).toBe("too-few");
  });

  it("compares shares when answers have been set aside", () => {
    expect(verdict({ aloud: count(4, 4), plain: count(3, 6) })).toBe("aloud");
    expect(verdict({ aloud: count(3, 4), plain: count(2, 6) })).toBe("close");
  });

  it("counts each way separately, from the marks", () => {
    const session = play((aloud) => aloud);
    expect(counts(session)).toEqual({ aloud: count(6), plain: count(0) });
    expect(verdict(counts(session))).toBe("aloud");
  });

  it("follows corrections, so one interrupted turn doesn't decide it", () => {
    // Aloud right except one; plain right on 3 of 6. Gap 2 of 6: too close.
    const session = play((aloud, turn) => (aloud ? turn !== 0 && turn !== 1 : turn % 4 < 2));
    const before = counts(session);
    expect(verdict(before)).toBe("close");
    const missedAloud = session.trials.findIndex((t) => t.item.aloud && t.auto === "incorrect");
    const corrected = reviewTrial(session, missedAloud, "skip", "Interrupted", 3);
    expect(counts(corrected).aloud).toEqual({ right: before.aloud.right, counted: 5 });
    expect(corrected.trials[missedAloud].auto).toBe("incorrect");
  });
});

describe("voice", () => {
  const voice = (voiceURI: string, lang: string, localService: boolean, isDefault = false) => ({
    voiceURI,
    lang,
    localService,
    default: isDefault,
  });

  it("uses only English voices that run on the device", () => {
    expect(pickVoice([voice("online", "en-US", false, true), voice("fr", "fr-FR", true)])).toBeNull();
    expect(pickVoice([voice("online", "en-US", false, true), voice("here", "en-GB", true)])?.voiceURI).toBe("here");
  });

  it("prefers the device's default", () => {
    expect(pickVoice([voice("a", "en-US", true), voice("b", "en-US", true, true)])?.voiceURI).toBe("b");
  });
});
