"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { DECK_SIZE, operations } from "@/lib/facts";
import { tally } from "@/lib/marks";
import type { Operation, Player, Session } from "@/lib/model";
import { startFacts, startShapeOrder, withoutPlayer, withSession } from "@/lib/session";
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

  function beginFacts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const op = form.get("op") as Operation;
    begin(startFacts(player, sessions, op, Number(form.get("max")), newRound()));
  }

  return (
    <div className="mt-8">
      <div className="grid gap-5 md:grid-cols-2">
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
        <section className="rounded-3xl bg-blush p-6">
          <h2 className="text-3xl">Math facts</h2>
          <p className="mt-2 mb-4">
            {`${DECK_SIZE} questions, weighted toward what ${player.name} still finds hard.`}
          </p>
          <form onSubmit={beginFacts} className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 font-semibold">
              Kind
              <select name="op" className="field font-normal" defaultValue="multiply">
                {Object.entries(operations).map(([op, { name }]) => (
                  <option key={op} value={op}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 font-semibold">
              Numbers up to
              <select name="max" className="field font-normal" defaultValue="10">
                {[5, 10, 12].map((max) => (
                  <option key={max}>{max}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn btn-main">
              Start math
            </button>
          </form>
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
  const name =
    session.activity === "shape-order"
      ? "Shape order"
      : `${operations[session.op].name} up to ${session.max}`;
  if (session.endedAt === null) return `${name}, unfinished`;
  if (session.activity === "shape-order") {
    const { aloud, plain } = counts(session);
    return `${name}: read aloud ${aloud.right} of ${aloud.counted}, without ${plain.right} of ${plain.counted}`;
  }
  const { right, counted } = tally(session.trials);
  return `${name}, ${right} of ${counted} right`;
}

function PlayerSettings({ player }: { player: Player }) {
  const [confirming, setConfirming] = useState(false);

  function setQuick(event: ChangeEvent<HTMLSelectElement>) {
    const quickMs = Number(event.target.value);
    update((data) => ({
      ...data,
      players: data.players.map((p) => (p.id === player.id ? { ...p, quickMs } : p)),
    }));
  }

  return (
    <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
      <label className="grid gap-1 font-semibold">
        {`A quick math answer for ${player.name} is`}
        <select className="field font-normal" value={player.quickMs} onChange={setQuick}>
          {[3, 6, 10, 20].map((s) => (
            <option key={s} value={s * 1000}>{`${s} seconds or less`}</option>
          ))}
        </select>
      </label>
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
