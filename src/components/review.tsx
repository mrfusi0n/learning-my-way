"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { longestCorrect } from "@/lib/backtrack";
import { operations, question, trialsByFact } from "@/lib/facts";
import { finalMark, markNames, tally } from "@/lib/marks";
import type { BacktrackSession, Player, Session } from "@/lib/model";
import { SAMPLE_PLAYER_ID } from "@/lib/sample";
import { useStore } from "@/lib/store";
import { Correction } from "./correction";
import { FactGrid } from "./fact-grid";
import { Missing } from "./missing";
import { SequenceAnswer } from "./sequence-answer";

export function Review() {
  const id = useSearchParams().get("id");
  const store = useStore();
  if (!store) return null;
  const session = store.data.sessions.find((s) => s.id === id);
  const player = store.data.players.find((p) => p.id === session?.playerId);
  if (!session || !player) return <Missing />;
  return <SessionReview session={session} player={player} sessions={store.data.sessions} />;
}

function SessionReview(props: { session: Session; player: Player; sessions: Session[] }) {
  const { session, player, sessions } = props;
  const { right, counted } = tally(session.trials);
  const date = new Date(session.startedAt).toLocaleDateString(undefined, { dateStyle: "medium" });
  const title = session.activity === "backtrack" ? "Backtrack" : operations[session.op].name;

  return (
    <>
      <p>
        <Link className="link" href="/rounds">
          All rounds
        </Link>
      </p>
      <h1 className="mt-3 text-4xl">{`${title}: ${player.name}`}</h1>
      <p className="mt-1 text-soft">{date}</p>
      {player.id === SAMPLE_PLAYER_ID && (
        <p className="mt-3 rounded-xl bg-blush px-4 py-2">
          This person and their answers are invented, so you can look around. Change anything you
          like.
        </p>
      )}

      {session.activity === "backtrack" ? (
        <BacktrackSummary session={session} />
      ) : (
        <section className="my-8">
          <h2 className="text-2xl">{`${right} of ${counted} right this round`}</h2>
          <p className="mt-1 mb-4">
            {`Below is every round so far. “Quick” for ${player.name} means ${player.quickMs / 1000} seconds or less.`}
          </p>
          <FactGrid
            op={session.op}
            max={session.max}
            history={trialsByFact(sessions, player.id)}
            quickMs={player.quickMs}
          />
        </section>
      )}

      <h2 className="mb-2 text-2xl">Each answer</h2>
      <ol className="border-t border-line">
        {session.trials.map((_, i) => (
          <TrialRow key={i} index={i} session={session} />
        ))}
      </ol>
    </>
  );
}

function BacktrackSummary({ session }: { session: BacktrackSession }) {
  const longest = longestCorrect(session);
  const { right, counted } = tally(session.trials);
  return (
    <section className="my-8">
      <h2 className="text-2xl">
        {longest > 0 ? `Longest correct: ${longest} shapes` : "No correct sequences this round"}
      </h2>
      <p className="mt-1 max-w-prose">
        {`${right} of ${counted} right. One round is a small sample. Sleep, mood, and noise all move it, so compare it only with this person’s other rounds. It isn’t a diagnosis or a comparison with other people.`}
      </p>
    </section>
  );
}

function TrialRow({ index, session }: { index: number; session: Session }) {
  const trial = session.trials[index];
  const mark = finalMark(trial);
  const color = { correct: "text-good", incorrect: "text-bad", skip: "text-soft" }[mark];
  return (
    <li className="grid gap-x-6 gap-y-2 border-b border-line py-4 sm:grid-cols-[1fr_9rem_7rem]">
      {session.activity === "backtrack" ? (
        <SequenceAnswer trial={session.trials[index]} />
      ) : (
        <p className="text-xl">
          <strong className="font-display">{question(session.trials[index].item)}</strong>
          {session.trials[index].answer === null
            ? ", didn’t know"
            : `, answered ${session.trials[index].answer}`}
        </p>
      )}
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
