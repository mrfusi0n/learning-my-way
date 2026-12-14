import { Shape, shapes } from "./shapes";

type Props = { lit: number | null; onTap?: (shape: number) => void };

/** The eight shapes. Without `onTap` the buttons are disabled and it only shows. */
export function BacktrackBoard({ lit, onTap }: Props) {
  return (
    <div
      role="group"
      aria-label="Shapes"
      className="relative aspect-[10/9] w-full touch-manipulation rounded-3xl bg-board select-none"
    >
      {shapes.map(({ name, x, y }, i) => (
        <button
          key={name}
          type="button"
          aria-label={name}
          data-lit={lit === i || undefined}
          disabled={!onTap}
          onClick={() => onTap?.(i)}
          style={{ left: `${x}%`, top: `${y}%` }}
          className="absolute aspect-square w-[21%] rounded-2xl bg-tile p-[3.5%] text-blush outline-white enabled:hover:bg-[#6d4179] enabled:active:bg-lit enabled:active:text-board data-lit:bg-lit data-lit:text-board"
        >
          <Shape index={i} />
        </button>
      ))}
    </div>
  );
}
