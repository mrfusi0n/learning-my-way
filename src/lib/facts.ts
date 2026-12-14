import { finalMark } from "./marks";
import type { Fact, FactsSession, FactTrial, Operation, Session } from "./model";
import { seeded, shuffled } from "./random";

export const DECK_SIZE = 12;

export const operations: Record<Operation, { name: string; sign: string }> = {
  add: { name: "Adding", sign: "+" },
  subtract: { name: "Subtracting", sign: "−" },
  multiply: { name: "Multiplying", sign: "×" },
  divide: { name: "Dividing", sign: "÷" },
};

/**
 * Subtraction and division are the add and multiply tables read backwards, so
 * every operation fits the same grid and no answer is negative or a fraction.
 */
export function solve({ op, a, b }: Fact): { left: number; right: number; answer: number } {
  switch (op) {
    case "add":
      return { left: a, right: b, answer: a + b };
    case "multiply":
      return { left: a, right: b, answer: a * b };
    case "subtract":
      return { left: a + b, right: b, answer: a };
    case "divide":
      return { left: a * b, right: b, answer: a };
  }
}

export function question(fact: Fact): string {
  const { left, right } = solve(fact);
  return `${left} ${operations[fact.op].sign} ${right}`;
}

export const factKey = ({ op, a, b }: Fact) => `${op}:${a}:${b}`;

export function allFacts(op: Operation, max: number): Fact[] {
  const numbers = Array.from({ length: max }, (_, i) => i + 1);
  return numbers.flatMap((a) => numbers.map((b) => ({ op, a, b })));
}

export type FactStatus = "new" | "shaky" | "almost" | "solid";

/** Judged on the last two counted answers: both right and quick is solid, any miss is shaky. */
export function factStatus(trials: readonly FactTrial[], quickMs: number): FactStatus {
  const recent = trials.filter((trial) => finalMark(trial) !== "skip").slice(-2);
  if (recent.length === 0) return "new";
  if (recent.some((trial) => finalMark(trial) === "incorrect")) return "shaky";
  const quick = recent.every((trial) => trial.ms <= quickMs && !trial.interrupted);
  return recent.length === 2 && quick ? "solid" : "almost";
}

/** One person's answers grouped by fact, oldest first. */
export function trialsByFact(sessions: readonly Session[], playerId: string) {
  const grouped = new Map<string, FactTrial[]>();
  const mine = sessions
    .filter((s): s is FactsSession => s.activity === "facts" && s.playerId === playerId)
    .sort((x, y) => x.startedAt - y.startedAt);
  for (const trial of mine.flatMap((session) => session.trials)) {
    const key = factKey(trial.item);
    grouped.set(key, [...(grouped.get(key) ?? []), trial]);
  }
  return grouped;
}

/**
 * Picks a short deck: mostly facts that need work, some new ones, and a couple
 * already known so that a round is never all struggle.
 */
export function buildDeck(
  op: Operation,
  max: number,
  history: ReadonlyMap<string, FactTrial[]>,
  quickMs: number,
  seed: number,
): Fact[] {
  const random = seeded(seed);
  const buckets: Record<FactStatus, Fact[]> = { shaky: [], almost: [], solid: [], new: [] };
  for (const fact of shuffled(allFacts(op, max), random)) {
    buckets[factStatus(history.get(factKey(fact)) ?? [], quickMs)].push(fact);
  }
  const first = [
    ...buckets.shaky.splice(0, 4),
    ...buckets.almost.splice(0, 3),
    ...buckets.solid.splice(0, 2),
  ];
  const rest = [...buckets.new, ...buckets.shaky, ...buckets.almost, ...buckets.solid];
  return shuffled([...first, ...rest].slice(0, DECK_SIZE), random);
}

/** Goes through the deck once, then asks each missed fact one more time. */
export function nextFact(session: Pick<FactsSession, "deck" | "trials">): Fact | null {
  const { deck, trials } = session;
  if (trials.length < deck.length) return deck[trials.length];
  const missed = trials.slice(0, deck.length).filter((trial) => trial.auto === "incorrect");
  return missed[trials.length - deck.length]?.item ?? null;
}
