import { isInOrder } from "./shape-order";
import { buildDeck, nextFact, solve, trialsByFact } from "./facts";
import type {
  Data,
  Fact,
  FactsSession,
  Felt,
  Mark,
  Operation,
  Player,
  Session,
  Trial,
  ShapeOrderSession,
} from "./model";

type Start = { id: string; now: number; seed: number };
type Timing = { ms: number; interrupted: boolean; now: number };

const opened = (player: Player, { id, now, seed }: Start) => ({
  id,
  playerId: player.id,
  startedAt: now,
  endedAt: null,
  seed,
  resumes: 0,
});

export function startShapeOrder(player: Player, start: Start): ShapeOrderSession {
  return { ...opened(player, start), activity: "shape-order", trials: [], felt: null, note: "" };
}

export function startFacts(
  player: Player,
  sessions: readonly Session[],
  op: Operation,
  max: number,
  start: Start,
): FactsSession {
  const history = trialsByFact(sessions, player.id);
  const deck = buildDeck(op, max, history, player.quickMs, start.seed);
  return { ...opened(player, start), activity: "facts", op, max, deck, trials: [] };
}

/** The round stays open after the last turn, for the learner to say which way felt easier. */
export function answerShapeOrder(
  session: ShapeOrderSession,
  item: { shapes: number[]; aloud: boolean },
  answer: number[],
  { ms, interrupted }: Omit<Timing, "now">,
): ShapeOrderSession {
  const auto = isInOrder(item.shapes, answer) ? "correct" : "incorrect";
  const trial = { item, answer, auto, ms, interrupted } as const;
  return { ...session, trials: [...session.trials, { ...trial, reviews: [] }] };
}

export function finishShapeOrder(session: ShapeOrderSession, felt: Felt | null, now: number): ShapeOrderSession {
  return { ...session, felt, endedAt: now };
}

export function answerFact(
  session: FactsSession,
  item: Fact,
  answer: number | null,
  { ms, interrupted, now }: Timing,
): FactsSession {
  const auto = answer === solve(item).answer ? "correct" : "incorrect";
  const trial = { item, answer, auto, ms, interrupted } as const;
  const next: FactsSession = { ...session, trials: [...session.trials, { ...trial, reviews: [] }] };
  return { ...next, endedAt: nextFact(next) ? null : now };
}

/** Adds a correction. Earlier corrections and the automatic mark stay in the record. */
export function reviewTrial<S extends Session>(
  session: S,
  index: number,
  mark: Mark | "auto",
  reason: string,
  now: number,
): S {
  const review = { mark, reason, at: now };
  const trials = (session.trials as Trial[]).map((trial, i) =>
    i === index ? { ...trial, reviews: [...trial.reviews, review] } : trial,
  );
  // Only `reviews` changed, so each trial is still the kind this session holds.
  return { ...session, trials } as S;
}

/** Adds or replaces one session. */
export function withSession(data: Data, session: Session): Data {
  const known = data.sessions.some((s) => s.id === session.id);
  return {
    ...data,
    sessions: known
      ? data.sessions.map((s) => (s.id === session.id ? session : s))
      : [...data.sessions, session],
  };
}

export function withoutPlayer(data: Data, playerId: string): Data {
  return {
    ...data,
    players: data.players.filter((p) => p.id !== playerId),
    sessions: data.sessions.filter((s) => s.playerId !== playerId),
  };
}
