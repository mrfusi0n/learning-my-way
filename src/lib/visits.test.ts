import { describe, expect, it } from "vitest";
import { pageOnly } from "./visits";

describe("visit counting", () => {
  it("keeps the page and drops the round id", () => {
    expect(pageOnly("https://example.com/play?id=abc123")).toBe("https://example.com/play");
    expect(pageOnly("https://example.com/review?id=abc123#top")).toBe("https://example.com/review");
    expect(pageOnly("https://example.com/")).toBe("https://example.com/");
  });
});
