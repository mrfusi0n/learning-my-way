import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dataSchema, emptyData } from "./model";
import { SAMPLE_PLAYER_ID, withSample } from "./sample";
import { withoutPlayer } from "./session";
import { getSnapshot, mergeData, parseData, reload, update } from "./store";

const player = { id: "p", name: "P" };

beforeEach(() => {
  localStorage.clear();
  reload();
});
afterEach(() => vi.restoreAllMocks());

describe("saving", () => {
  it("survives a reload", () => {
    update((data) => ({ ...data, players: [player] }));
    reload();
    expect(getSnapshot()).toEqual({ data: { ...emptyData, players: [player] }, problem: null });
  });

  it("sets unreadable data aside instead of overwriting it", () => {
    localStorage.setItem("learning-my-way", "{broken");
    reload();
    expect(getSnapshot().problem).toBe("unreadable");
    update((data) => ({ ...data, players: [player] }));
    expect(localStorage.getItem("learning-my-way:unreadable")).toBe("{broken");
  });

  it("drops rounds from the removed Math facts and keeps the rest", () => {
    const shapeOrder = withSample(emptyData, 0).sessions[0];
    const facts = { ...shapeOrder, id: "f", activity: "facts" };
    localStorage.setItem("learning-my-way", JSON.stringify({ ...emptyData, sessions: [shapeOrder, facts] }));
    reload();
    expect(getSnapshot()).toMatchObject({ problem: null, data: { sessions: [{ id: shapeOrder.id }] } });
  });

  it("reads rounds saved before the mistake flag as having no flags", () => {
    const older = JSON.stringify(withSample(emptyData, 0), (key, value) => (key === "oops" ? undefined : value));
    const read = parseData(older)!;
    expect(read.sessions[0].trials.every((t) => t.oops === false)).toBe(true);
  });

  it("keeps working, and says so, when storage is full", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    update((data) => ({ ...data, players: [player] }));
    expect(getSnapshot()).toMatchObject({ problem: "unsaved", data: { players: [player] } });
  });
});

describe("backups", () => {
  it("rejects files that aren't backups", () => {
    expect(parseData("not json")).toBeNull();
    expect(parseData('{"version":2}')).toBeNull();
  });

  it("merges without duplicating", () => {
    const here = { ...emptyData, players: [player] };
    const backup = { ...emptyData, players: [{ ...player, name: "Q" }, { ...player, id: "q" }] };
    expect(mergeData(here, backup).players.map((p) => [p.id, p.name])).toEqual([["p", "Q"], ["q", "P"]]);
  });
});

describe("sample person", () => {
  it("is valid data, can be added twice, and can be removed", () => {
    const once = withSample(emptyData, Date.now());
    expect(dataSchema.safeParse(once).success).toBe(true);
    expect(once.sessions.every((session) => session.endedAt !== null)).toBe(true);
    expect(withSample(once, Date.now()).sessions).toHaveLength(once.sessions.length);
    expect(withoutPlayer(once, SAMPLE_PLAYER_ID)).toEqual(emptyData);
  });
});
