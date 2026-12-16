import { shapeList } from "@/components/shapes";
import { finalMark, markNames } from "./marks";
import type { Data, Felt } from "./model";

const feltWords: Record<Felt, string> = {
  aloud: "Read aloud",
  plain: "Not read aloud",
  same: "About the same",
  unsure: "Not sure",
};

const HEADER = [
  "Date",
  "Name",
  "Turn",
  "Read aloud",
  "Shapes",
  "Tapped",
  "Mark",
  "Correction reason",
  "Learner flagged a mistake",
  "Page left during turn",
  "Seconds",
  "Felt easier",
  "Note",
];

/** "2026-12-15 14:03" in the reader's own time zone. */
function when(ms: number): string {
  const d = new Date(ms);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** Quotes every cell. A leading = + - or @ gets an apostrophe so a spreadsheet won't run it as a formula. */
function cell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

/** One row per answer, oldest round first, for reading in a spreadsheet. */
export function toCsv(data: Data): string {
  const names = new Map(data.players.map((player) => [player.id, player.name]));
  const sessions = [...data.sessions].sort((a, b) => a.startedAt - b.startedAt);
  const rows = sessions.flatMap((session) =>
    session.trials.map((trial, i) => {
      const review = trial.reviews.at(-1);
      return [
        when(session.startedAt),
        names.get(session.playerId) ?? "",
        `${i + 1} of ${session.turns}`,
        trial.item.aloud ? "Yes" : "No",
        shapeList(trial.item.shapes),
        trial.answer.length ? shapeList(trial.answer) : "(didn’t remember)",
        markNames[finalMark(trial)],
        review && review.mark !== "auto" ? review.reason : "",
        trial.oops ? "Yes" : "",
        trial.interrupted ? "Yes" : "",
        (trial.ms / 1000).toFixed(1),
        session.felt ? feltWords[session.felt] : "",
        session.note,
      ];
    }),
  );
  return [HEADER, ...rows].map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
