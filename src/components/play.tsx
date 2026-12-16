"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Felt, Session } from "@/lib/model";
import { answerShapeOrder, finishShapeOrder, withSession } from "@/lib/session";
import { update, useStore } from "@/lib/store";
import { nextTurn, ROUND_SIZES, type RoundSize } from "@/lib/shape-order";
import { Missing } from "./missing";
import { type ClipStatus, playCheck, unlockAudio, useClips } from "./clips";
import { ShapeOrderTurn } from "./shape-order-turn";

const save = (session: Session) => update((data) => withSession(data, session));

export function Play() {
  const id = useSearchParams().get("id");
  const store = useStore();
  if (!store) return null;
  const session = store.data.sessions.find((s) => s.id === id);
  return session ? <Round session={session} /> : <Missing />;
}

function Round({ session }: { session: Session }) {
  const router = useRouter();
  const [begun, setBegun] = useState(false);
  const [asking, setAsking] = useState(false);
  const clips = useClips();
  const partWay = session.trials.length > 0;

  /** A new round starts with the size the learner chose. A round already started keeps its size. */
  function begin(turns: RoundSize) {
    unlockAudio();
    save(partWay ? { ...session, resumes: session.resumes + 1 } : { ...session, turns });
    setBegun(true);
  }

  // A round with answers stays unfinished, so it can be carried on later. An empty one is dropped.
  function leave() {
    if (!partWay) update((data) => ({ ...data, sessions: data.sessions.filter((s) => s.id !== session.id) }));
    router.push("/");
  }

  // The question replaces the turn, which stops its timers and sound. Carrying on gives a fresh
  // turn of the same kind, as a reload does, so the learner isn't marked on one they half saw.
  function keepPlaying() {
    if (begun && nextTurn(session)) save({ ...session, resumes: session.resumes + 1 });
    setAsking(false);
  }

  if (session.endedAt !== null) {
    return (
      <div className="py-10 text-center">
        <h1 className="text-5xl">All done</h1>
        <p className="mt-3 text-xl">Thanks for playing. You can hand this back now.</p>
        <p className="mt-8 flex flex-wrap justify-center gap-3">
          <Link className="btn btn-main" href="/">Back to Learning My Way</Link>
          <Link className="btn" href={`/review?id=${session.id}`}>For the grown-up: see the answers</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      {asking ? (
        <StopQuestion partWay={partWay} onStop={leave} onKeepPlaying={keepPlaying} />
      ) : (
        <>
          {!begun ? (
            <div className="py-6">
              <h1 className="text-4xl">Shape order</h1>
              <ShapeOrderIntro clips={clips} session={session} onBegin={begin} />
            </div>
          ) : (
            <ShapeOrderRound session={session} />
          )}
          <p className="mt-6">
            <button type="button" className="btn btn-plain" onClick={() => setAsking(true)}>Stop for now</button>
          </p>
        </>
      )}
    </div>
  );
}

type StopProps = { partWay: boolean; onStop: () => void; onKeepPlaying: () => void };

/** Asks first, because a learner can tap "Stop for now" by accident in the middle of a turn. */
function StopQuestion({ partWay, onStop, onKeepPlaying }: StopProps) {
  return (
    <div className="py-10 text-center">
      <p className="font-display text-3xl font-bold">
        {partWay ? "Stop for now? You can carry on later." : "Stop? Nothing has been saved yet."}
      </p>
      <p className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" autoFocus className="btn btn-main" onClick={onKeepPlaying}>
          Keep playing
        </button>
        <button type="button" className="btn" onClick={onStop}>Stop</button>
      </p>
    </div>
  );
}

type IntroProps = { clips: ClipStatus; session: Session; onBegin: (turns: RoundSize) => void };

/** Rough length of a round, from the reading time plus a few seconds to tap. */
const minutes: Record<RoundSize, string> = { 4: "about 1 minute", 8: "about 2 minutes", 12: "about 3 minutes" };

function ShapeOrderIntro({ clips, session, onBegin }: IntroProps) {
  const partWay = session.trials.length > 0;
  return (
    <>
      <p className="my-5 text-xl">
        You’ll see a short list of shapes to tap. It disappears after a few seconds. Then tap the
        shapes in that order. Some turns are also read aloud, so turn the
        sound on. Everyone misses some.
      </p>
      {clips === "loading" && <p role="status">Getting the sound ready…</p>}
      {clips === "failed" && (
        <p role="alert" className="rounded-xl bg-blush px-4 py-3">
          The sound for reading aloud didn’t load, so this round can’t start. Check the connection
          and reload the page.
        </p>
      )}
      {clips === "ready" && (
        <>
          {partWay ? (
            <button
              type="button"
              className="btn btn-main min-w-40 text-xl"
              onClick={() => onBegin(session.turns)}
            >
              Carry on
            </button>
          ) : (
            <fieldset>
              <legend className="font-semibold">How many turns?</legend>
              <p className="mb-3 text-soft">4 is a quick look. It takes 8 or 12 turns to compare the two ways.</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {ROUND_SIZES.map((turns) => (
                  <button
                    key={turns}
                    type="button"
                    className="btn btn-main flex-col py-2 leading-tight"
                    onClick={() => onBegin(turns)}
                  >
                    <span className="text-xl">{`${turns} turns`}</span>
                    <span className="text-sm font-normal">{minutes[turns]}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <p className="mt-4">
            <button
              type="button"
              className="btn"
              onClick={() => {
                unlockAudio();
                playCheck();
              }}
            >
              Check the sound
            </button>
          </p>
        </>
      )}
    </>
  );
}

/** Notes when the page was hidden part-way through a question. */
function useInterruptions() {
  const hidden = useRef(false);
  useEffect(() => {
    const note = () => {
      if (document.hidden) hidden.current = true;
    };
    document.addEventListener("visibilitychange", note);
    return () => document.removeEventListener("visibilitychange", note);
  }, []);
  return () => {
    const was = hidden.current;
    hidden.current = false;
    return was;
  };
}

function ShapeOrderRound({ session }: { session: Session }) {
  const takeInterrupted = useInterruptions();
  const item = nextTurn(session);
  if (!item) {
    return <FeltQuestion onAnswer={(felt) => save(finishShapeOrder(session, felt, Date.now()))} />;
  }
  return (
    <>
      <p className="text-center text-soft">{`${session.trials.length + 1} of ${session.turns}`}</p>
      <ShapeOrderTurn
        key={`${session.trials.length}-${session.resumes}`}
        {...item}
        onAnswer={(answer, ms, oops) =>
          save(answerShapeOrder(session, item, answer, { ms, interrupted: takeInterrupted(), oops }))
        }
      />
    </>
  );
}

const feltChoices: [Felt, string][] = [
  ["aloud", "When it was read aloud"],
  ["plain", "When it wasn’t read aloud"],
  ["same", "About the same"],
  ["unsure", "Not sure"],
];

/** The learner's own say, recorded next to the counts. */
function FeltQuestion({ onAnswer }: { onAnswer: (felt: Felt) => void }) {
  return (
    <fieldset className="py-6">
      <legend className="font-display text-3xl font-bold">Last question</legend>
      <p className="my-4 text-xl">Some turns were read aloud and some weren’t. Which felt easier?</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {feltChoices.map(([felt, label]) => (
          <button key={felt} type="button" className="btn text-lg" onClick={() => onAnswer(felt)}>
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
