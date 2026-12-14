import { useEffect, useEffectEvent, useState } from "react";

const LEAD_IN = 700;
const LIT = 700;
const GAP = 300;

/** Lights each shape in turn while `playing`, then calls `onDone`. Returns the lit shape. */
export function usePlayback(
  sequence: readonly number[],
  playing: boolean,
  onDone: () => void,
): number | null {
  const [lit, setLit] = useState<number | null>(null);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    if (!playing) return;
    const timers = sequence.flatMap((shape, i) => {
      const at = LEAD_IN + i * (LIT + GAP);
      return [setTimeout(setLit, at, shape), setTimeout(setLit, at + LIT, null)];
    });
    timers.push(setTimeout(() => finish(), LEAD_IN + sequence.length * (LIT + GAP)));
    return () => {
      timers.forEach(clearTimeout);
      setLit(null);
    };
  }, [sequence, playing]);

  return playing ? lit : null;
}
