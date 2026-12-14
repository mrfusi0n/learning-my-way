"use client";

import { useState } from "react";
import type { BacktrackTrial } from "@/lib/model";
import { BacktrackBoard } from "./backtrack-board";
import { Shape, shapes } from "./shapes";
import { usePlayback } from "./use-playback";

/** What was shown and what was tapped, with a replay of what the player saw. */
export function SequenceAnswer({ trial }: { trial: BacktrackTrial }) {
  const [showing, setShowing] = useState(false);
  const lit = usePlayback(trial.item, showing, () => setShowing(false));
  return (
    <div>
      <ShapeRow label="Shown" items={trial.item} />
      <ShapeRow label="Tapped" items={trial.answer} />
      <button
        type="button"
        className="btn btn-plain"
        onClick={() => setShowing(!showing)}
      >
        {showing ? "Stop replay" : "Replay what was shown"}
      </button>
      {showing && (
        <div className="max-w-64">
          <BacktrackBoard lit={lit} />
        </div>
      )}
    </div>
  );
}

function ShapeRow({ label, items }: { label: string; items: number[] }) {
  return (
    <p className="flex items-center gap-1.5">
      <span className="w-16 shrink-0 text-soft">{label}</span>
      <span className="sr-only">{items.map((i) => shapes[i].name).join(", ")}</span>
      {items.map((shape, i) => (
        <Shape key={i} index={shape} className="size-6" />
      ))}
    </p>
  );
}
