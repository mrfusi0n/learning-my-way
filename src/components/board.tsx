import { Shape, shapes } from "./shapes";

/** The eight shapes. Without `onTap` the buttons are disabled and it only shows. */
export function ShapeBoard({ onTap }: { onTap?: (shape: number) => void }) {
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
          disabled={!onTap}
          onClick={() => onTap?.(i)}
          style={{ left: `${x}%`, top: `${y}%` }}
          className="absolute aspect-square w-[21%] rounded-2xl bg-tile p-[3.5%] text-blush outline-white enabled:hover:bg-[#6d4179] enabled:active:bg-lit enabled:active:text-board"
        >
          <Shape index={i} />
        </button>
      ))}
    </div>
  );
}
