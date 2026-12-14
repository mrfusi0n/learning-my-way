import type { Mark, Trial } from "./model";

export const markNames: Record<Mark, string> = {
  correct: "Correct",
  incorrect: "Missed",
  skip: "Doesn’t count",
};

/** The mark that counts: the latest human review, or the automatic mark. */
export function finalMark(trial: Trial): Mark {
  const latest = trial.reviews.at(-1);
  return !latest || latest.mark === "auto" ? trial.auto : latest.mark;
}

export function tally(trials: readonly Trial[]): { right: number; counted: number } {
  const marks = trials.map(finalMark);
  return {
    right: marks.filter((mark) => mark === "correct").length,
    counted: marks.filter((mark) => mark !== "skip").length,
  };
}
