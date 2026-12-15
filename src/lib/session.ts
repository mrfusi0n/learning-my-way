import { isInOrder } from "./shape-order";
import type { Data, Felt, Mark, Player, Session } from "./model";

type Start = { id: string; now: number; seed: number };

/** Starts with 12 turns. The learner can choose another size before the first answer. */
export function startShapeOrder(player: Player, { id, now, seed }: Start): Session {
  return {
    id,
    playerId: player.id,
    startedAt: now,
    endedAt: null,
    seed,
    resumes: 0,
    turns: 12,
    trials: [],
    felt: null,
    note: "",
  };
}

/**
 * Records one turn. `oops` means the learner said they made a mistake; it is kept beside the
 * automatic mark, not mixed into it. The round stays open after the last turn, for the learner
 * to say which way felt easier.
 */
export function answerShapeOrder(
  session: Session,
  item: { shapes: number[]; aloud: boolean },
  answer: number[],
  { ms, interrupted, oops = false }: { ms: number; interrupted: boolean; oops?: boolean },
): Session {
  const auto = isInOrder(item.shapes, answer) ? "correct" : "incorrect";
  const trial = { item, answer, auto, ms, interrupted, oops } as const;
  return { ...session, trials: [...session.trials, { ...trial, reviews: [] }] };
}

export function finishShapeOrder(session: Session, felt: Felt | null, now: number): Session {
  return { ...session, felt, endedAt: now };
}

/** Adds a correction. Earlier corrections and the automatic mark stay in the record. */
export function reviewTrial(
  session: Session,
  index: number,
  mark: Mark | "auto",
  reason: string,
  now: number,
): Session {
  const review = { mark, reason, at: now };
  const trials = session.trials.map((trial, i) =>
    i === index ? { ...trial, reviews: [...trial.reviews, review] } : trial,
  );
  return { ...session, trials };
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

/**
 * The person with this name, ignoring case, or a new one added for it. Names are the only way to
 * pick a person, so typing the same name again carries on that person's rounds.
 */
export function withPlayerNamed(data: Data, name: string, newId: string): { data: Data; player: Player } {
  const found = data.players.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (found) return { data, player: found };
  const player = { id: newId, name };
  return { data: { ...data, players: [...data.players, player] }, player };
}

export function withoutPlayer(data: Data, playerId: string): Data {
  return {
    ...data,
    players: data.players.filter((p) => p.id !== playerId),
    sessions: data.sessions.filter((s) => s.playerId !== playerId),
  };
}
