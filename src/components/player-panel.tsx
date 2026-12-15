"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Player, Session } from "@/lib/model";
import { startShapeOrder, withoutPlayer, withSession } from "@/lib/session";
import { update } from "@/lib/store";
import { counts, TURNS } from "@/lib/shape-order";

const newRound = () => ({
  id: crypto.randomUUID(),
  now: Date.now(),
  seed: Math.floor(Math.random() * 2 ** 31),
});

/** One person's activities, past rounds, and settings. */
export function PlayerPanel({ player, sessions }: { player: Player; sessions: Session[] }) {
  const router = useRouter();
  const mine = sessions
    .filter((s) => s.playerId === player.id)
    .sort((a, b) => b.startedAt - a.startedAt);

  function begin(session: Session) {
    update((data) => withSession(data, session));
    router.push(`/rounds/play?id=${session.id}`);
  }

  return (
    <div className="mt-8">
      <div className="grid gap-5 max-w-xl">
        <section className="flex flex-col items-start rounded-3xl bg-board p-6 text-white">
          <h2 className="text-3xl">Shape order</h2>
          <p className="mt-2 mb-5">
            {`Does reading directions aloud help ${player.name}? ${TURNS} short turns, half of them read aloud, then a side-by-side result. About five minutes, with the sound on.`}
          </p>
          <button
            type="button"
            className="btn mt-auto border-lit bg-lit outline-white hover:bg-white"
            onClick={() => begin(startShapeOrder(player, newRound()))}
          >
            Start shapes
          </button>
        </section>
      </div>

      <h2 className="mt-10 mb-2 text-2xl">{`Rounds by ${player.name}`}</h2>
      {mine.length === 0 ? (
        <p className="text-soft">Nothing yet. Rounds show up here once they’re played.</p>
      ) : (
        <ul className="border-t border-line">
          {mine.map((session) => (
            <li
              key={session.id}
              className="flex flex-wrap items-center gap-x-5 border-b border-line py-2"
            >
              <span className="w-16 text-soft">
                {new Date(session.startedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <span className="mr-auto">{summary(session)}</span>
              <Link
                className="link py-2"
                href={`/rounds/${session.endedAt === null ? "play" : "review"}?id=${session.id}`}
              >
                {session.endedAt === null ? "Carry on" : "Review"}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <PlayerSettings player={player} />
    </div>
  );
}

function summary(session: Session): string {
  if (session.endedAt === null) return "Shape order, unfinished";
  const { aloud, plain } = counts(session);
  return `Shape order: read aloud ${aloud.right} of ${aloud.counted}, without ${plain.right} of ${plain.counted}`;
}

function PlayerSettings({ player }: { player: Player }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
      {confirming ? (
        <span className="flex flex-wrap items-center gap-2">
          {`Remove ${player.name} and all their rounds?`}
          <button
            type="button"
            className="btn border-bad text-bad"
            onClick={() => update((data) => withoutPlayer(data, player.id))}
          >
            Remove
          </button>
          <button type="button" className="btn btn-plain" onClick={() => setConfirming(false)}>
            Keep
          </button>
        </span>
      ) : (
        <button type="button" className="btn btn-plain" onClick={() => setConfirming(true)}>
          {`Remove ${player.name}`}
        </button>
      )}
    </div>
  );
}
