"use client";

import { type FormEvent, useState } from "react";
import { finalMark, markNames } from "@/lib/marks";
import type { Mark, Session, Trial } from "@/lib/model";
import { reviewTrial, withSession } from "@/lib/session";
import { update } from "@/lib/store";

const marks: Mark[] = ["correct", "incorrect", "skip"];
const reasons = [
  "Slipped or mistyped",
  "Interrupted",
  "Couldn’t hear it",
  "Said the right answer aloud",
  "Had help",
  "Other",
];

type Props = { trial: Trial; index: number; session: Session };

/** The history of corrections to one answer, and a form to add another. */
export function Correction({ trial, index, session }: Props) {
  const [open, setOpen] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const mark = form.get("mark") as Mark | "auto";
    const reason = [form.get("reason"), form.get("note")].filter(Boolean).join(": ");
    update((data) => withSession(data, reviewTrial(session, index, mark, reason, Date.now())));
    setOpen(false);
  }

  return (
    <div className="sm:col-span-3">
      {trial.reviews.length > 0 && (
        <ul className="text-sm text-soft">
          {trial.reviews.map((review, i) => (
            <li key={i}>
              {review.mark === "auto"
                ? `Went back to the automatic mark. ${review.reason}`
                : `Changed to “${markNames[review.mark]}”. ${review.reason}`}
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        aria-expanded={open}
        className="btn btn-plain"
        onClick={() => setOpen(!open)}
      >
        {open ? "Cancel" : "Change mark"}{" "}
        <span className="sr-only">{`for answer ${index + 1}`}</span>
      </button>
      {open && (
        <form onSubmit={submit} className="mt-1 grid max-w-xl gap-4 rounded-2xl bg-mist p-4">
          <fieldset className="flex flex-wrap gap-x-5 gap-y-1">
            <legend className="mb-1 font-semibold">This answer should be</legend>
            {marks.map((mark) => (
              <label key={mark} className="flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name="mark"
                  value={mark}
                  required
                  defaultChecked={mark === finalMark(trial)}
                  className="size-5 accent-ink"
                />
                {markNames[mark]}
              </label>
            ))}
            {trial.reviews.length > 0 && (
              <label className="flex min-h-11 items-center gap-2">
                <input type="radio" name="mark" value="auto" className="size-5 accent-ink" />
                Back to automatic
              </label>
            )}
          </fieldset>
          <label className="grid gap-1 font-semibold">
            Why
            <select name="reason" className="field font-normal">
              {reasons.map((reason) => (
                <option key={reason}>{reason}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 font-semibold">
            Note (optional)
            <input name="note" maxLength={120} className="field font-normal" />
          </label>
          <button type="submit" className="btn btn-main justify-self-start">
            Save
          </button>
        </form>
      )}
    </div>
  );
}
