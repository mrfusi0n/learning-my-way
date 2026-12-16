import { describe, expect, it } from "vitest";
import { toCsv } from "./csv";
import { emptyData } from "./model";
import { withSample } from "./sample";

describe("CSV copy", () => {
  it("has a header and one row per answer, with marks and flags in words", () => {
    const lines = toCsv(withSample(emptyData, Date.now())).trimEnd().split("\r\n");
    expect(lines).toHaveLength(13);
    expect(lines[0]).toMatch(/^"Date","Name","Turn"/);
    const column = (n: number) => lines.slice(1).map((line) => line.split('","')[n]);
    expect(column(6).filter((mark) => mark === "Doesn’t count")).toHaveLength(1);
    expect(column(7).filter((flag) => flag === "Yes")).toHaveLength(1);
    expect(column(8).filter((left) => left === "Yes")).toHaveLength(1);
    expect(lines.slice(1).every((line) => line.includes('"Sample person"'))).toBe(true);
  });

  it("escapes quotes and stops text from running as a formula", () => {
    const data = withSample(emptyData, Date.now());
    data.sessions[0].note = '=HYPERLINK("x")';
    expect(toCsv(data)).toContain(`"'=HYPERLINK(""x"")"`);
  });
});
