"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isBackwards, nextSequence } from "@/lib/backtrack";
import { nextFact, operations } from "@/lib/facts";
import type { BacktrackSession, FactsSession, Session } from "@/lib/model";
import { answerBacktrack, answerFact, withSession } from "@/lib/session";
import { update, useStore } from "@/lib/store";
import { BacktrackTurn } from "./backtrack-turn";
import { FactTurn } from "./fact-turn";
import { Missing } from "./missing";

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
  const partWay = session.trials.length > 0;

  function begin() {
    if (partWay) save({ ...session, resumes: session.resumes + 1 });
    setBegun(true);
  }

  function leave() {
    if (partWay) save({ ...session, endedAt: Date.now() });
    else update((data) => ({ ...data, sessions: data.sessions.filter((s) => s.id !== session.id) }));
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
            {session.activity === "backtrack" ? "Backtrack" : operations[session.op].name}
          </h1>
          <p className="my-5 text-xl">
            {session.activity === "backtrack"
              ? "Shapes will light up one at a time. When they stop, tap them backwards: the last one goes first. It gets harder, and everyone misses some."
              : "Type each answer. Take the time you need. If you miss one, you’ll see the answer and get another try later."}
          </p>
          <button type="button" className="btn btn-main min-w-40 text-xl" onClick={begin}>
            {partWay ? "Carry on" : "Start"}
          </button>
        </div>
      ) : session.activity === "backtrack" ? (
        <BacktrackRound session={session} />
      ) : (
        <FactsRound session={session} />
      )}
      <p className="mt-6">
        <button type="button" className="btn btn-plain" onClick={leave}>Stop here</button>
      </p>
    </div>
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

const PRACTICE = [[1, 4], [6, 0], [3, 2]];

function BacktrackRound({ session }: { session: BacktrackSession }) {
  const takeInterrupted = useInterruptions();
  const [practice, setPractice] = useState(0);
  const [practiceResult, setPracticeResult] = useState<boolean | null>(null);
  const [practicing, setPracticing] = useState(session.trials.length === 0);

  if (practicing) {
    if (practiceResult === null) {
      return (
        <>
          <p className="text-soft">Practice. This one isn’t saved.</p>
          <BacktrackTurn
            key={practice}
            sequence={PRACTICE[practice]}
            onAnswer={(answer) => setPracticeResult(isBackwards(PRACTICE[practice], answer))}
          />
        </>
      );
    }
    const again = !practiceResult && practice < PRACTICE.length - 1;
    return (
      <div className="py-10">
        <p role="status" className="font-display text-3xl font-bold">
          {practiceResult ? "That’s it!" : "Not quite. The last one to light up goes first."}
        </p>
        <button
          type="button"
          autoFocus
          className="btn btn-main mt-6"
          onClick={() => {
            takeInterrupted();
            if (!again) return setPracticing(false);
            setPractice(practice + 1);
            setPracticeResult(null);
          }}
        >
          {again ? "Practice again" : "Begin"}
        </button>
      </div>
    );
  }

  const sequence = nextSequence(session);
  if (!sequence) return null;
  return (
    <BacktrackTurn
      key={`${session.trials.length}-${session.resumes}`}
      sequence={sequence}
      onAnswer={(answer, ms) =>
        save(answerBacktrack(session, sequence, answer, { ms, interrupted: takeInterrupted(), now: Date.now() }))
      }
    />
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
