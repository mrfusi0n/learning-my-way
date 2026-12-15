"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { emptyData, type Player, type Session } from "@/lib/model";
import { startShapeOrder, withPlayerNamed, withSession } from "@/lib/session";
import { counts } from "@/lib/shape-order";
import { update, useStore } from "@/lib/store";
import { Backup } from "./backup";
import { ShapeBoard } from "./board";
import { SampleButton } from "./sample-button";

/** The way in: who's playing, then straight into a round. */
export function StartPanel() {
  const router = useRouter();
  const store = useStore();
  const names = store?.data.players.map((p) => p.name) ?? [];

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim() || "Learner";
    const id = crypto.randomUUID();
    update((data) => {
      const found = withPlayerNamed(data, name, crypto.randomUUID());
      const session = startShapeOrder(found.player, {
        id,
        now: Date.now(),
        seed: Math.floor(Math.random() * 2 ** 31),
      });
      return withSession(found.data, session);
    });
    router.push(`/play?id=${id}`);
  }

  return (
    <div>
      {store?.problem && (
        <p role="alert" className="mb-3 rounded-xl bg-white px-4 py-3">
          {store.problem === "unsaved"
            ? "This browser isn’t saving data. You can still play, but rounds will be lost when you close the page."
            : "The saved rounds couldn’t be read. They have been set aside, not deleted, and you’re starting fresh."}
        </p>
      )}
      <form onSubmit={start} className="mb-3 rounded-2xl bg-mist px-5 py-4">
        <p className="font-display text-2xl font-bold">
          Read the list, then tap the shapes in order. Turn the sound on.
        </p>
        <label htmlFor="name" className="mt-4 mb-1 block font-semibold">
          Who’s playing? <span className="font-normal text-soft">A nickname is fine, or leave it blank.</span>
        </label>
        <span className="flex flex-wrap gap-3">
          <input
            id="name"
            name="name"
            list="names"
            className="field w-48"
            maxLength={30}
            autoComplete="off"
          />
          <datalist id="names">
            {names.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <button type="submit" className="btn btn-main">
            Start a round
          </button>
        </span>
      </form>
      <ShapeBoard />
      <p className="mt-3">
        <SampleButton className="btn btn-plain">Just looking? See a sample result</SampleButton>
      </p>
    </div>
  );
}

/** Rounds saved in this browser, newest first, and what can be done with them. */
export function SavedRounds() {
  const store = useStore();
  if (!store) return null;
  const { players, sessions } = store.data;
  const rounds = [...sessions].sort((a, b) => b.startedAt - a.startedAt);

  return (
    <>
      {rounds.length > 0 && (
        <section>
          <h2 className="mb-2 text-3xl">Saved rounds</h2>
          <ul className="border-t border-line">
            {rounds.map((session) => (
              <RoundRow key={session.id} session={session} player={players.find((p) => p.id === session.playerId)} />
            ))}
          </ul>
        </section>
      )}
      <Backup />
      {(rounds.length > 0 || players.length > 0) && <DeleteAll />}
    </>
  );
}

function RoundRow({ session, player }: { session: Session; player?: Player }) {
  const done = session.endedAt !== null;
  const { aloud, plain } = counts(session);
  return (
    <li className="flex flex-wrap items-center gap-x-5 border-b border-line py-2">
      <span className="w-16 text-soft">
        {new Date(session.startedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
      </span>
      <span className="w-36 font-semibold">{player?.name}</span>
      <span className="mr-auto">
        {done
          ? `Read aloud ${aloud.right} of ${aloud.counted}, without ${plain.right} of ${plain.counted}`
          : "Unfinished"}
      </span>
      <Link className="link py-2" href={`/${done ? "review" : "play"}?id=${session.id}`}>
        {done ? "Review" : "Carry on"}
      </Link>
    </li>
  );
}

/** Asks first, since it can't be undone. */
function DeleteAll() {
  const [asking, setAsking] = useState(false);
  return (
    <p className="mt-4 flex flex-wrap items-center gap-3">
      {asking ? (
        <>
          <span>Delete every name and round saved in this browser?</span>
          <button type="button" className="btn border-bad text-bad" onClick={() => update(() => emptyData)}>
            Delete
          </button>
          <button type="button" autoFocus className="btn btn-main" onClick={() => setAsking(false)}>
            Keep them
          </button>
        </>
      ) : (
        <button type="button" className="btn btn-plain" onClick={() => setAsking(true)}>
          Delete everything saved here
        </button>
      )}
    </p>
  );
}
