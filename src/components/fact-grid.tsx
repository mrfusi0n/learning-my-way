import { allFacts, factKey, factStatus, type FactStatus, operations, question } from "@/lib/facts";
import type { FactTrial, Operation } from "@/lib/model";

const looks: Record<FactStatus, { label: string; sign: string; cell: string }> = {
  solid: { label: "Solid: last two right and quick", sign: "●", cell: "bg-[#bfe8d6]" },
  almost: { label: "Almost: right, but slow or only once", sign: "◐", cell: "bg-[#fff0a3]" },
  shaky: { label: "Shaky: missed recently", sign: "×", cell: "bg-[#ffc2b3]" },
  new: { label: "Not asked yet", sign: "", cell: "bg-mist" },
};
const order: FactStatus[] = ["solid", "almost", "shaky", "new"];

type Props = {
  op: Operation;
  max: number;
  history: ReadonlyMap<string, FactTrial[]>;
  quickMs: number;
};

/** Every fact in the table and how well it is known. Signs back up the colors. */
export function FactGrid({ op, max, history, quickMs }: Props) {
  const numbers = Array.from({ length: max }, (_, i) => i + 1);
  const status = new Map(
    allFacts(op, max).map((fact) => [
      factKey(fact),
      { fact, status: factStatus(history.get(factKey(fact)) ?? [], quickMs) },
    ]),
  );
  return (
    <div>
      <table className="w-full max-w-xl table-fixed border-separate border-spacing-0.5 text-center text-sm">
        <caption className="sr-only">{`${operations[op].name}: how well each fact is known`}</caption>
        <thead>
          <tr>
            <td />
            {numbers.map((b) => <th key={b} scope="col">{b}</th>)}
          </tr>
        </thead>
        <tbody>
          {numbers.map((a) => (
            <tr key={a}>
              <th scope="row">{a}</th>
              {numbers.map((b) => {
                const cell = status.get(factKey({ op, a, b }))!;
                const look = looks[cell.status];
                const text = `${question(cell.fact)}. ${look.label}`;
                return (
                  <td key={b} title={text} className={`h-8 rounded ${look.cell}`}>
                    <span aria-hidden="true">{look.sign}</span>
                    <span className="sr-only">{text}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {order.map((name) => (
          <li key={name} className="flex items-center gap-2">
            <span aria-hidden="true" className={`inline-grid size-6 place-items-center rounded ${looks[name].cell}`}>
              {looks[name].sign}
            </span>
            {looks[name].label}
          </li>
        ))}
      </ul>
    </div>
  );
}
