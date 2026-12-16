import { describe, expect, it } from "vitest";
import { toCsv } from "./csv";
import { emptyData } from "./model";
import { withSample } from "./sample";

describe("CSV copy", () => {
  it("has a header and one row per answer, with corrections and flags in words", () => {
    const lines = toCsv(withSample(emptyData, Date.now())).trimEnd().split("\r\n");
    expect(lines).toHaveLength(13);
    expect(lines[0]).toMatch(/^"Date","Name","Turn"/);
    expect(lines.filter((line) => line.includes('"Doesn’t count","Interrupted: the doorbell rang"'))).toHaveLength(1);
    const flagged = lines.slice(1).filter((line) => line.split('","')[8] === "Yes");
    expect(flagged).toHaveLength(1);
    expect(lines.slice(1).every((line) => line.includes('"Sample person"'))).toBe(true);
  });

  it("escapes quotes and stops text from running as a formula", () => {
    const data = withSample(emptyData, Date.now());
    data.sessions[0].note = '=HYPERLINK("x")';
    expect(toCsv(data)).toContain(`"'=HYPERLINK(""x"")"`);
  });
});
