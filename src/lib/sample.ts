import { nextFact, solve } from "./facts";
import type { Data, Player, Session } from "./model";
import { seeded } from "./random";
import {
  answerFact,
  answerTwoWays,
  finishTwoWays,
  reviewTrial,
  startFacts,
  startTwoWays,
  withoutPlayer,
} from "./session";
import { nextTurn } from "./twoways";

export const SAMPLE_PLAYER_ID = "sample";
export const SAMPLE_SESSION_ID = "sample-twoways";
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
  let twoWays = startTwoWays(player, { id: SAMPLE_SESSION_ID, now: startedAt, seed: 5 });
  const seen = { aloud: 0, plain: 0 };
  for (let item = nextTurn(twoWays); item; item = nextTurn(twoWays)) {
    // Read aloud: all right except the fourth, when the doorbell rang. Without: only the two shortest.
    const n = item.aloud ? seen.aloud++ : seen.plain++;
    const right = item.aloud ? n !== 3 : n < 2;
    const [first, second, ...rest] = item.shapes;
    twoWays = answerTwoWays(twoWays, item, right ? item.shapes : [second, first, ...rest], {
      ms: Math.round(item.shapes.length * 700 + random() * 1500),
      interrupted: item.aloud && n === 3,
    });
  }
  twoWays = finishTwoWays(twoWays, "aloud", startedAt + 300_000);
  const doorbell = twoWays.trials.findIndex((trial) => trial.interrupted);
  sessions.push({
    ...reviewTrial(twoWays, doorbell, "skip", "Interrupted: the doorbell rang", startedAt + 400_000),
    note: "Said the shapes under their breath on the quiet turns.",
  });

  const rest = withoutPlayer(data, SAMPLE_PLAYER_ID);
  return {
    ...rest,
    players: [...rest.players, player],
    sessions: [...rest.sessions, ...sessions],
  };
}
