import { nextSequence } from "./backtrack";
import { nextFact, solve } from "./facts";
import type { Data, Player, Session } from "./model";
import { seeded } from "./random";
import {
  answerBacktrack,
  answerFact,
  reviewTrial,
  startBacktrack,
  startFacts,
  withoutPlayer,
} from "./session";

export const SAMPLE_PLAYER_ID = "sample";
export const SAMPLE_SESSION_ID = "sample-backtrack";
const DAY = 86_400_000;

/**
 * An invented person, played through the real engine so the sample can't show
 * anything the app couldn't produce.
 */
export function withSample(data: Data, now: number): Data {
  const random = seeded(11);
  const player: Player = { id: SAMPLE_PLAYER_ID, name: "Sample person", quickMs: 6000 };
  const sessions: Session[] = [];

  for (let round = 0; round < 12; round++) {
    const startedAt = now - (13 - round) * DAY;
    let facts = startFacts(player, sessions, "multiply", 10, {
      id: `sample-facts-${round}`,
      now: startedAt,
      seed: 40 + round,
    });
    for (let fact = nextFact(facts); fact; fact = nextFact(facts)) {
      const { answer } = solve(fact);
      const hard = fact.a > 4 && fact.b > 4;
      const right = random() > (hard ? 0.6 : 0.03);
      const ms = Math.round((hard ? 5200 : 2100) + random() * 2800);
      facts = answerFact(facts, fact, right ? answer : answer + fact.a, {
        ms,
        interrupted: false,
        now: startedAt + 120_000,
      });
    }
    sessions.push(facts);
  }

  const startedAt = now - DAY;
  let trail = startBacktrack(player, { id: SAMPLE_SESSION_ID, now: startedAt, seed: 5 });
  // Right until the second try at four shapes, then two misses at five.
  const misses = new Set([5, 6, 7]);
  for (let item = nextSequence(trail); item; item = nextSequence(trail)) {
    const turn = trail.trials.length;
    const answer = [...item].reverse();
    if (misses.has(turn)) [answer[0], answer[1]] = [answer[1], answer[0]];
    trail = answerBacktrack(trail, item, answer, {
      ms: Math.round(item.length * 900 + random() * 900),
      interrupted: turn === 7,
      now: startedAt + 90_000,
    });
  }
  sessions.push(reviewTrial(trail, 7, "skip", "Interrupted", startedAt + 200_000));

  const rest = withoutPlayer(data, SAMPLE_PLAYER_ID);
  return {
    ...rest,
    players: [...rest.players, player],
    sessions: [...rest.sessions, ...sessions],
  };
}
