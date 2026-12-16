import type { Data, Player } from "./model";
import { seeded } from "./random";
import { answerShapeOrder, finishShapeOrder, startShapeOrder, withoutPlayer } from "./session";
import { nextTurn } from "./shape-order";

export const SAMPLE_PLAYER_ID = "sample";
export const SAMPLE_SESSION_ID = "sample-shape-order";
const DAY = 86_400_000;

/**
 * An invented person, played through the real engine so the sample can't show
 * anything the app couldn't produce.
 */
export function withSample(data: Data, now: number): Data {
  const random = seeded(11);
  const player: Player = { id: SAMPLE_PLAYER_ID, name: "Sample person" };
  const startedAt = now - DAY;
  let shapeOrder = startShapeOrder(player, { id: SAMPLE_SESSION_ID, now: startedAt, seed: 5 });
  const seen = { aloud: 0, plain: 0 };
  for (let item = nextTurn(shapeOrder); item; item = nextTurn(shapeOrder)) {
    // Read aloud: all right except the fourth, when the doorbell rang and the page was left.
    // Without: only the two shortest, and the learner flagged the third as a mistake.
    const n = item.aloud ? seen.aloud++ : seen.plain++;
    const right = item.aloud ? n !== 3 : n < 2;
    const [first, second, ...rest] = item.shapes;
    shapeOrder = answerShapeOrder(shapeOrder, item, right ? item.shapes : [second, first, ...rest], {
      ms: Math.round(item.shapes.length * 700 + random() * 1500),
      interrupted: item.aloud && n === 3,
      oops: !item.aloud && n === 2,
    });
  }
  const finished = {
    ...finishShapeOrder(shapeOrder, "aloud", startedAt + 300_000),
    note: "Said the shapes under their breath on the quiet turns. The doorbell rang on one turn.",
  };

  const rest = withoutPlayer(data, SAMPLE_PLAYER_ID);
  return {
    ...rest,
    players: [...rest.players, player],
    sessions: [...rest.sessions, finished],
  };
}
