import type { Trial } from "./model";

export type Mark = "correct" | "incorrect" | "skip";

export const markNames: Record<Mark, string> = {
  correct: "Correct",
  incorrect: "Missed",
  skip: "Doesn’t count",
};

/** The automatic mark, except that a turn where the page was left doesn't count. */
export function markOf(trial: Trial): Mark {
  return trial.interrupted ? "skip" : trial.auto;
}

export function tally(trials: readonly Trial[]): { right: number; counted: number } {
  const marks = trials.map(markOf);
  return {
    right: marks.filter((mark) => mark === "correct").length,
    counted: marks.filter((mark) => mark !== "skip").length,
  };
}
