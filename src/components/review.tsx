"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { finalMark, markNames } from "@/lib/marks";
import type { Player, Session } from "@/lib/model";
import { SAMPLE_PLAYER_ID } from "@/lib/sample";
import { useStore } from "@/lib/store";
import { Correction } from "./correction";
import { Missing } from "./missing";
import { ShapeOrderAnswer, ShapeOrderResult } from "./shape-order-result";

export function Review() {
  const id = useSearchParams().get("id");
  const store = useStore();
  if (!store) return null;
  const session = store.data.sessions.find((s) => s.id === id);
  const player = store.data.players.find((p) => p.id === session?.playerId);
  if (!session || !player) return <Missing />;
  return <SessionReview session={session} player={player} />;
}

function SessionReview({ session, player }: { session: Session; player: Player }) {
  const date = new Date(session.startedAt).toLocaleDateString(undefined, { dateStyle: "medium" });

  return (
    <>
      <p>
        <Link className="link" href="/rounds">
          All rounds
        </Link>
      </p>
      <h1 className="mt-3 text-4xl">{`Shape order: ${player.name}`}</h1>
      <p className="mt-1 text-soft">{date}</p>
      {player.id === SAMPLE_PLAYER_ID && (
        <p className="mt-3 rounded-xl bg-blush px-4 py-2">
          This person and their answers are invented, so you can look around. Change anything you
          like.
        </p>
      )}

      <ShapeOrderResult session={session} player={player} />

      <h2 className="mb-2 text-2xl">Each answer</h2>
      <ol className="border-t border-line">
        {session.trials.map((_, i) => (
          <TrialRow key={i} index={i} session={session} />
        ))}
      </ol>
    </>
  );
}

function TrialRow({ index, session }: { index: number; session: Session }) {
  const trial = session.trials[index];
  const mark = finalMark(trial);
  const color = { correct: "text-good", incorrect: "text-bad", skip: "text-soft" }[mark];
  return (
    <li className="grid gap-x-6 gap-y-2 border-b border-line py-4 sm:grid-cols-[1fr_9rem_7rem]">
      <ShapeOrderAnswer trial={trial} />
      <p className={`font-semibold ${color}`}>
        {markNames[mark]}
        {trial.reviews.length > 0 && (
          <span className="block text-sm font-normal text-soft">
            {`Automatic: ${markNames[trial.auto]}`}
          </span>
        )}
      </p>
      <p className="tabular-nums">
        {`${(trial.ms / 1000).toFixed(1)} s`}
        {trial.interrupted && <span className="block text-sm text-soft">Left the page</span>}
      </p>
      <Correction trial={trial} index={index} session={session} />
    </li>
  );
}
