/** Eight shapes that are easy to tell apart without color, letters, or pictures of things. */
export const shapes = [
  { name: "Circle", x: 4, y: 6, path: "M50 12a38 38 0 1 0 .01 0z" },
  { name: "Triangle", x: 39, y: 3, path: "M50 12 90 84H10z" },
  { name: "Square", x: 74, y: 9, path: "M17 17h66v66H17z" },
  { name: "Cross", x: 21, y: 37, path: "M36 12h28v24h24v28H64v24H36V64H12V36h24z" },
  { name: "Diamond", x: 57, y: 35, path: "M50 8 88 50 50 92 12 50z" },
  { name: "Half circle", x: 2, y: 70, path: "M8 68a42 42 0 0 1 84 0z" },
  { name: "Star", x: 38, y: 68, path: "M50 8l12 29 31 2-24 20 8 31-27-17-27 17 8-31L7 39l31-2z" },
  { name: "Arch", x: 75, y: 66, path: "M14 88V48a36 36 0 0 1 72 0v40H62V50a12 12 0 0 0-24 0v38z" },
] as const;

export function Shape({ index, className }: { index: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} fill="currentColor">
      <path d={shapes[index].path} />
    </svg>
  );
}

/** "Tap the star, then the circle, then the square." */
export function directions(sequence: readonly number[]): string {
  return `Tap the ${sequence.map((i) => shapes[i].name.toLowerCase()).join(", then the ")}.`;
}
