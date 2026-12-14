"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type { Player } from "@/lib/model";
import { SAMPLE_PLAYER_ID, SAMPLE_SESSION_ID, withSample } from "@/lib/sample";
import { update, useStore } from "@/lib/store";
import { Backup } from "./backup";
import { PlayerPanel } from "./player-panel";

export function RoundsHome() {
  const store = useStore();
  const router = useRouter();
  const [chosenId, setChosenId] = useState<string | null>(null);
  if (!store) return <p className="text-soft">Loading saved rounds…</p>;

  const { data, problem } = store;
  const chosen = data.players.find((p) => p.id === chosenId) ?? data.players[0];

  function addPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    if (!name) return;
    const player: Player = { id: crypto.randomUUID(), name, quickMs: 6000 };
    update((current) => ({ ...current, players: [...current.players, player] }));
    setChosenId(player.id);
    form.reset();
  }

  function openSample() {
    update((current) => withSample(current, Date.now()));
    router.push(`/rounds/review?id=${SAMPLE_SESSION_ID}`);
  }

  return (
    <>
      {problem && (
        <p role="alert" className="mb-6 rounded-xl bg-blush px-4 py-3">
          {problem === "unsaved"
            ? "This browser isn’t saving data. You can still play, but rounds will be lost when you close the page."
            : "The saved rounds couldn’t be read. They have been set aside, not deleted, and you’re starting fresh."}
        </p>
      )}

      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        {data.players.length > 0 && (
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-1 font-semibold">Who’s playing?</legend>
            {data.players.map((player) => (
              <button
                key={player.id}
                type="button"
                aria-pressed={player.id === chosen?.id}
                className="btn aria-pressed:bg-lit"
                onClick={() => setChosenId(player.id)}
              >
                {player.name}
              </button>
            ))}
          </fieldset>
        )}
        <form onSubmit={addPlayer}>
          <label htmlFor="name" className="mb-1 block font-semibold">
            Add a person (a nickname is fine)
          </label>
          <span className="flex gap-2">
            <input
              id="name"
              name="name"
              className="field w-44"
              maxLength={30}
              required
              autoComplete="off"
            />
            <button type="submit" className="btn">
              Add
            </button>
          </span>
        </form>
        {!data.players.some((p) => p.id === SAMPLE_PLAYER_ID) && (
          <button type="button" className="btn btn-plain" onClick={openSample}>
            Just looking? Open a sample
          </button>
        )}
      </div>

      {chosen && <PlayerPanel key={chosen.id} player={chosen} sessions={data.sessions} />}
      <Backup />
    </>
  );
}
