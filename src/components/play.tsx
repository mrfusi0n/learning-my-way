"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nextFact, operations } from "@/lib/facts";
import type { FactsSession, Felt, Session, TwoWaysSession } from "@/lib/model";
import { answerFact, answerTwoWays, finishTwoWays, withSession } from "@/lib/session";
import { update, useStore } from "@/lib/store";
import { isInOrder, nextTurn, TURNS } from "@/lib/twoways";
import { FactTurn } from "./fact-turn";
import { Missing } from "./missing";
import { directions } from "./shapes";
import { speak, unlockSpeech, useVoice } from "./speech";
import { TwoWaysTurn } from "./two-ways-turn";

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
  const voice = useVoice();
  const partWay = session.trials.length > 0;

  function begin() {
    if (session.activity === "twoways") unlockSpeech(voice);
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
            {session.activity === "twoways" ? "Two Ways" : operations[session.op].name}
          </h1>
          {session.activity === "twoways" ? (
            <TwoWaysIntro voice={voice} partWay={partWay} onBegin={begin} />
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
      ) : session.activity === "twoways" ? (
        <TwoWaysRound session={session} voice={voice ?? null} />
      ) : (
        <FactsRound session={session} />
      )}
      <p className="mt-6">
        <button type="button" className="btn btn-plain" onClick={leave}>Stop here</button>
      </p>
    </div>
  );
}

type IntroProps = { voice: string | null | undefined; partWay: boolean; onBegin: () => void };

function TwoWaysIntro({ voice, partWay, onBegin }: IntroProps) {
  return (
    <>
      <p className="my-5 text-xl">
        You’ll see short directions, like “Tap the star, then the circle.” They disappear after a
        few seconds. Then tap the shapes in that order. Some turns are also read aloud, so turn the
        sound on. Everyone misses some.
      </p>
      {voice === undefined && <p role="status">Getting the voice ready…</p>}
      {voice === null && (
        <p role="alert" className="rounded-xl bg-blush px-4 py-3">
          This browser doesn’t have a voice that runs on this device, so it can’t read the
          directions aloud. Voices that run elsewhere would send the words to another company, so
          they aren’t used. Try another browser or device.
        </p>
      )}
      {voice && (
        <p className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-main min-w-40 text-xl" onClick={onBegin}>
            {partWay ? "Carry on" : "Start"}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => speak("This is how the directions will sound.", voice)}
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
const TWO_WAYS_PRACTICE = [
  { shapes: [6, 0, 2], aloud: false },
  { shapes: [4, 1, 7], aloud: true },
];

function TwoWaysRound({ session, voice }: { session: TwoWaysSession; voice: string | null }) {
  const takeInterrupted = useInterruptions();
  const [practice, setPractice] = useState(session.trials.length === 0 ? 0 : null);
  const [practiceResult, setPracticeResult] = useState<boolean | null>(null);

  if (practice !== null) {
    const turn = TWO_WAYS_PRACTICE[practice];
    if (practiceResult === null) {
      return (
        <>
          <p className="text-soft">{`Practice ${practice + 1} of 2. Practice isn’t saved.`}</p>
          <TwoWaysTurn
            key={practice}
            {...turn}
            voice={voice}
            onAnswer={(answer) => setPracticeResult(isInOrder(turn.shapes, answer))}
          />
        </>
      );
    }
    const last = practice === TWO_WAYS_PRACTICE.length - 1;
    return (
      <div className="py-10">
        <p role="status" className="font-display text-3xl font-bold">
          {practiceResult ? "That’s it!" : `Not quite. It was: ${directions(turn.shapes)}`}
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
    return <FeltQuestion onAnswer={(felt) => save(finishTwoWays(session, felt, Date.now()))} />;
  }
  return (
    <>
      <p className="text-center text-soft">{`${session.trials.length + 1} of ${TURNS}`}</p>
      <TwoWaysTurn
        key={`${session.trials.length}-${session.resumes}`}
        {...item}
        voice={voice}
        onAnswer={(answer, ms) =>
          save(answerTwoWays(session, item, answer, { ms, interrupted: takeInterrupted() }))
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
