import { describe, expect, it } from "vitest";
import { allFacts, buildDeck, DECK_SIZE, factKey, factStatus, nextFact, question, solve, trialsByFact } from "./facts";
import type { Fact, FactTrial, Operation, Player } from "./model";
import { answerFact, startFacts } from "./session";

const player: Player = { id: "p", name: "P", quickMs: 6000 };
const timing = { ms: 1000, interrupted: false, now: 2 };
const fact: Fact = { op: "multiply", a: 7, b: 8 };
const trial = (over: Partial<FactTrial> = {}): FactTrial => ({
  item: fact, answer: 56, auto: "correct", ms: 2000, interrupted: false, reviews: [], ...over,
});

describe("questions", () => {
  it.each<[Operation, string, number]>([
    ["add", "7 + 8", 15],
    ["subtract", "15 − 8", 7],
    ["multiply", "7 × 8", 56],
    ["divide", "56 ÷ 8", 7],
  ])("%s", (op, text, answer) => {
    expect(question({ ...fact, op })).toBe(text);
    expect(solve({ ...fact, op }).answer).toBe(answer);
  });
});

describe("status of a fact", () => {
  it("needs two quick, correct answers in a row to be solid", () => {
    expect(factStatus([], 6000)).toBe("new");
    expect(factStatus([trial()], 6000)).toBe("almost");
    expect(factStatus([trial(), trial()], 6000)).toBe("solid");
    expect(factStatus([trial(), trial({ ms: 9000 })], 6000)).toBe("almost");
  });

  it("is shaky after a recent miss and recovers", () => {
    const miss = trial({ auto: "incorrect", answer: 54 });
    expect(factStatus([trial(), miss], 6000)).toBe("shaky");
    expect(factStatus([miss, trial(), trial()], 6000)).toBe("solid");
  });

  it("respects corrections and ignores answers marked as not counting", () => {
    const miss = trial({ auto: "incorrect", answer: 65 });
    const typo = { ...miss, reviews: [{ mark: "correct" as const, reason: "Typo", at: 1 }] };
    const ignored = { ...miss, reviews: [{ mark: "skip" as const, reason: "Interrupted", at: 1 }] };
    expect(factStatus([trial(), typo], 6000)).toBe("solid");
    expect(factStatus([trial(), trial(), ignored], 6000)).toBe("solid");
  });

  it("doesn't trust the time of an interrupted answer", () => {
    expect(factStatus([trial(), trial({ interrupted: true })], 6000)).toBe("almost");
  });
});

describe("deck", () => {
  it("puts shaky facts in and includes a couple of known ones", () => {
    const history = new Map<string, FactTrial[]>();
    const all = allFacts("multiply", 10);
    const shaky = all.slice(0, 3);
    const solid = all.slice(50, 60);
    shaky.forEach((f) => history.set(factKey(f), [trial({ item: f, auto: "incorrect" })]));
    solid.forEach((f) => history.set(factKey(f), [trial({ item: f }), trial({ item: f })]));
    const keys = buildDeck("multiply", 10, history, 6000, 3).map(factKey);
    expect(keys).toHaveLength(DECK_SIZE);
    expect(new Set(keys).size).toBe(DECK_SIZE);
    expect(keys).toEqual(expect.arrayContaining(shaky.map(factKey)));
    expect(keys.filter((key) => solid.map(factKey).includes(key))).toHaveLength(2);
  });

  it("handles a table smaller than a full deck", () => {
    expect(buildDeck("add", 3, new Map(), 6000, 1)).toHaveLength(9);
  });
});

describe("a round", () => {
  it("asks each missed fact once more, then ends", () => {
    let session = startFacts(player, [], "add", 5, { id: "s", now: 1, seed: 9 });
    const missed = session.deck[4];
    for (let i = 0; i < DECK_SIZE; i++) {
      const item = nextFact(session)!;
      session = answerFact(session, item, i === 4 ? null : solve(item).answer, timing);
    }
    expect(session.endedAt).toBeNull();
    expect(nextFact(session)).toEqual(missed);
    session = answerFact(session, missed, null, timing);
    expect(nextFact(session)).toBeNull();
    expect(session.endedAt).toBe(2);
    expect(trialsByFact([session], "p").get(factKey(missed))).toHaveLength(2);
    expect(trialsByFact([session], "someone-else").size).toBe(0);
  });
});
