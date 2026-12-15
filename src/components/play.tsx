"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nextFact, operations } from "@/lib/facts";
import type { FactsSession, Felt, Session, ShapeOrderSession } from "@/lib/model";
import { answerFact, answerShapeOrder, finishShapeOrder, withSession } from "@/lib/session";
import { update, useStore } from "@/lib/store";
import { isInOrder, nextTurn, TURNS } from "@/lib/shape-order";
import { FactTurn } from "./fact-turn";
import { Missing } from "./missing";
import { type ClipStatus, playCheck, unlockAudio, useClips } from "./clips";
import { shapeList } from "./shapes";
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
  const clips = useClips();
  const partWay = session.trials.length > 0;

  function begin() {
    if (session.activity === "shape-order") unlockAudio();
    if (partWay) save({ ...session, resumes: session.resumes + 1 });
    setBegun(true);
  }

  // A round with answers stays unfinished, so it can be carried on later. An empty one is dropped.
  function leave() {
    if (!partWay) update((data) => ({ ...data, sessions: data.sessions.filter((s) => s.id !== session.id) }));
    router.push("/rounds");
  }

  if (session.endedAt !== null) {
    return (
      <div className="py-10 text-center">
        <h1 className="text-5xl">All done</h1>
        <p className="mt-3 text-xl">Thanks for playing. You can hand this back now.</p>
        <p className="mt-8 flex flex-wrap justify-center gap-3">
          <Link className="btn btn-main" href={`/rounds/review?id=${session.id}`}>Look at the answers</Link>
          <Link className="btn" href="/rounds">Back to Learning My Way</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      {!begun ? (
        <div className="py-6">
          <h1 className="text-4xl">
            {session.activity === "shape-order" ? "Shape order" : operations[session.op].name}
          </h1>
          {session.activity === "shape-order" ? (
            <ShapeOrderIntro clips={clips} partWay={partWay} onBegin={begin} />
          ) : (
            <>
              <p className="my-5 text-xl">
                Type each answer. Take the time you need. If you miss one, you’ll see the answer and
                get another try later.
              </p>
              <button type="button" className="btn btn-main min-w-40 text-xl" onClick={begin}>
                {partWay ? "Carry on" : "Start"}
              </button>
            </>
          )}
        </div>
      ) : session.activity === "shape-order" ? (
        <ShapeOrderRound session={session} />
      ) : (
        <FactsRound session={session} />
      )}
      <StopForNow partWay={partWay} onStop={leave} />
    </div>
  );
}

/** Asks first, because a learner can tap it by accident in the middle of a turn. */
function StopForNow({ partWay, onStop }: { partWay: boolean; onStop: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <p className="mt-6">
        <button type="button" className="btn btn-plain" onClick={() => setAsking(true)}>Stop for now</button>
      </p>
    );
  }
  return (
    <p className="mt-6 flex flex-wrap items-center gap-3">
      <span>{partWay ? "Stop for now? You can carry on later." : "Stop? Nothing has been saved yet."}</span>
      <button type="button" className="btn" onClick={onStop}>Stop</button>
      <button type="button" autoFocus className="btn btn-main" onClick={() => setAsking(false)}>
        Keep playing
      </button>
    </p>
  );
}

type IntroProps = { clips: ClipStatus; partWay: boolean; onBegin: () => void };

function ShapeOrderIntro({ clips, partWay, onBegin }: IntroProps) {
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
        <p className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-main min-w-40 text-xl" onClick={onBegin}>
            {partWay ? "Carry on" : "Start"}
          </button>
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

/** One plain turn and one read aloud, so both kinds are familiar before anything counts. */
const SHAPE_ORDER_PRACTICE = [
  { shapes: [6, 0, 2], aloud: false },
  { shapes: [4, 1, 7], aloud: true },
];

function ShapeOrderRound({ session }: { session: ShapeOrderSession }) {
  const takeInterrupted = useInterruptions();
  const [practice, setPractice] = useState(session.trials.length === 0 ? 0 : null);
  const [practiceResult, setPracticeResult] = useState<boolean | null>(null);

  if (practice !== null) {
    const turn = SHAPE_ORDER_PRACTICE[practice];
    if (practiceResult === null) {
      return (
        <>
          <p className="text-soft">{`Practice ${practice + 1} of 2. Practice isn’t saved.`}</p>
          <ShapeOrderTurn
            key={practice}
            {...turn}
            onAnswer={(answer) => setPracticeResult(isInOrder(turn.shapes, answer))}
          />
        </>
      );
    }
    const last = practice === SHAPE_ORDER_PRACTICE.length - 1;
    return (
      <div className="py-10">
        <p role="status" className="font-display text-3xl font-bold">
          {practiceResult ? "That’s it!" : `Not quite. It was: ${shapeList(turn.shapes)}.`}
        </p>
        <button
          type="button"
          autoFocus
          className="btn btn-main mt-6"
          onClick={() => {
            takeInterrupted();
            setPracticeResult(null);
            setPractice(last ? null : practice + 1);
          }}
        >
          {last ? "Begin" : "Next practice"}
        </button>
      </div>
    );
  }

  const item = nextTurn(session);
  if (!item) {
    return <FeltQuestion onAnswer={(felt) => save(finishShapeOrder(session, felt, Date.now()))} />;
  }
  return (
    <>
      <p className="text-center text-soft">{`${session.trials.length + 1} of ${TURNS}`}</p>
      <ShapeOrderTurn
        key={`${session.trials.length}-${session.resumes}`}
        {...item}
        onAnswer={(answer, ms) =>
          save(answerShapeOrder(session, item, answer, { ms, interrupted: takeInterrupted() }))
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

function FactsRound({ session }: { session: FactsSession }) {
  const takeInterrupted = useInterruptions();
  const fact = nextFact(session);
  if (!fact) return null;
  const turn = session.trials.length;
  return (
    <>
      <p className="text-center text-soft">
        {turn < session.deck.length ? `${turn + 1} of ${session.deck.length}` : "Another try"}
      </p>
      <FactTurn
        key={turn}
        fact={fact}
        onAnswer={(answer, ms) =>
          save(answerFact(session, fact, answer, { ms, interrupted: takeInterrupted(), now: Date.now() }))
        }
      />
    </>
  );
}
