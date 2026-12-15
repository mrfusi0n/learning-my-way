import { Shape, shapes } from "./shapes";

type Props = {
  /** Without it the buttons are disabled and the board only shows. */
  onTap?: (shape: number) => void;
  /** The shape just tapped. It lights at once, then fades when this moves on. */
  lit?: number | null;
};

const lightUp = "bg-lit text-board duration-0";

/** The eight shapes. */
export function ShapeBoard({ onTap, lit = null }: Props) {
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
          // Colors snap on and fade off slowly, so even a quick tap shows.
          className={`absolute aspect-square w-[21%] rounded-2xl p-[3.5%] outline-white transition duration-500 ${
            lit === i
              ? lightUp
              : "bg-tile text-blush enabled:hover:bg-[#6d4179] enabled:active:bg-lit enabled:active:text-board enabled:active:duration-0"
          }`}
        >
          <Shape index={i} />
        </button>
      ))}
    </div>
  );
}
