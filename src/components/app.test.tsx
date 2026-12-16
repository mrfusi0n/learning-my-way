import { act, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import { emptyData } from "@/lib/model";
import { SAMPLE_SESSION_ID, withSample } from "@/lib/sample";
import { answerShapeOrder, startShapeOrder } from "@/lib/session";
import { getSnapshot, reload, update } from "@/lib/store";
import { nextTurn } from "@/lib/shape-order";
import { loadClips } from "./clips";
import { Play } from "./play";
import { Review } from "./review";
import { SavedRounds } from "./home";
import { shapes } from "./shapes";

const nav = vi.hoisted(() => ({ id: "", push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push }),
  useSearchParams: () => new URLSearchParams({ id: nav.id }),
}));

const player = { id: "p", name: "Robin" };
const start = { id: "s", now: 1, seed: 3 };
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const saved = () => getSnapshot().data.sessions[0];

/** The browser's audio player, standing in for real sound. Records which clips were played. */
const audio = vi.hoisted(() => ({ played: [] as string[] }));
vi.stubGlobal("fetch", async (url: string) => ({ ok: true, arrayBuffer: async () => url }));
vi.stubGlobal(
  "AudioContext",
  class {
    currentTime = 0;
    destination = {};
    resume = async () => {};
    decodeAudioData = async (url: string) => ({ name: url.slice("/audio/".length, -".mp3".length), duration: 0.5 });
    createBufferSource() {
      const source = {
        buffer: { name: "" },
        connect: () => {},
        start: () => audio.played.push(source.buffer.name),
        stop: () => {},
      };
      return source;
    }
  },
);
beforeAll(() => loadClips());

beforeEach(() => {
  vi.useRealTimers();
  audio.played = [];
  localStorage.clear();
  reload();
  nav.id = "s";
  nav.push.mockClear();
});

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

/** Reads the list while it shows, waits for it to go, taps those shapes, then Next. Returns their indexes. */
function followDirections({ wrong = false } = {}): number[] {
  wait(1000);
  const list = within(screen.getByRole("list", { name: "Shapes to tap" }));
  const names = list.getAllByRole("listitem").map((item) => item.textContent!);
  wait(10_000);
  (wrong ? [...names].reverse() : names).forEach(click);
  click("Next");
  return names.map((name) => shapes.findIndex((shape) => shape.name === name));
}

/** The clips that should play for a list of shapes. */
const clipsFor = (list: number[]) => [
  "intro",
  ...list.map((shape, i) => {
    const slug = shapes[shape].name.toLowerCase().replace(" ", "-");
    return `${i < list.length - 1 ? "item" : "last"}-${slug}`;
  }),
];

it("plays a round of the chosen length, through to the learner’s say", () => {
  vi.useFakeTimers();
  update(() => ({ ...emptyData, players: [player], sessions: [startShapeOrder(player, start)] }));
  render(<Play />);
  click(/^8 turns/);
  expect(saved()).toMatchObject({ turns: 8, trials: [] });
  expect(screen.getByText("1 of 8")).toBeInTheDocument();

  const aloud: string[] = [];
  for (let turn = 0; turn < 8; turn++) {
    const item = nextTurn(saved())!;
    const shown = followDirections({ wrong: !item.aloud });
    expect(shown).toEqual(item.shapes);
    if (item.aloud) aloud.push(...clipsFor(shown));
  }
  // Only the turns meant to be read aloud were.
  expect(audio.played).toEqual(aloud);
  click("When it was read aloud");
  expect(screen.getByRole("heading", { name: "All done" })).toBeInTheDocument();
  expect(saved()).toMatchObject({ felt: "aloud", endedAt: expect.any(Number) });
  const marks = saved().trials.map((t) => [t.item.aloud, t.auto]);
  expect(marks.filter(([, auto]) => auto === "correct").every(([isAloud]) => isAloud)).toBe(true);
});

it("saves “I don’t remember” as a miss, with what was tapped", () => {
  vi.useFakeTimers();
  const begun = { ...startShapeOrder(player, start), resumes: 0 };
  const first = nextTurn(begun)!;
  const answered = answerShapeOrder(begun, first, first.shapes, { ms: 900, interrupted: false });
  update(() => ({ ...emptyData, players: [player], sessions: [answered] }));
  render(<Play />);
  click("Carry on");
  wait(11_000);
  const item = nextTurn(saved())!;
  click(shapes[item.shapes[0]].name);
  click("I don’t remember");
  expect(saved().trials[1]).toMatchObject({ answer: [item.shapes[0]], auto: "incorrect" });
});

it("records a mistake the learner owns up to, with what they tapped, and moves on", () => {
  vi.useFakeTimers();
  const begun = startShapeOrder(player, start);
  const first = nextTurn(begun)!;
  const answered = answerShapeOrder(begun, first, first.shapes, { ms: 900, interrupted: false });
  update(() => ({ ...emptyData, players: [player], sessions: [answered] }));
  render(<Play />);
  click("Carry on");
  wait(11_000);
  const list = nextTurn(saved())!.shapes;
  const elsewhere = shapes.findIndex((_, i) => !list.includes(i));
  click(shapes[list[0]].name);
  click(shapes[elsewhere].name);
  click("Oops, I made a mistake");
  expect(screen.getAllByText("No problem. On to the next one.").length).toBeGreaterThan(0);
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  expect(saved().trials).toHaveLength(1);
  click("Next");
  expect(saved().trials[1]).toMatchObject({ answer: [list[0], elsewhere], auto: "incorrect", oops: true });
  expect(saved().trials[0]).toMatchObject({ oops: false });
});

it("asks before stopping, and keeps the round to carry on later", () => {
  const begun = startShapeOrder(player, start);
  const first = nextTurn(begun)!;
  const session = answerShapeOrder(begun, first, first.shapes, { ms: 900, interrupted: false });
  update(() => ({ ...emptyData, players: [player], sessions: [session] }));
  render(<Play />);
  click("Carry on");
  click("Stop for now");
  click("Keep playing");
  expect(nav.push).not.toHaveBeenCalled();
  click("Stop for now");
  click("Stop");
  expect(nav.push).toHaveBeenCalledWith("/");
  expect(saved()).toMatchObject({ endedAt: null, trials: [{ item: first }] });
});

it("pauses the turn while asking about stopping, then gives a fresh one", () => {
  vi.useFakeTimers();
  const begun = startShapeOrder(player, start);
  const first = nextTurn(begun)!;
  const session = answerShapeOrder(begun, first, first.shapes, { ms: 900, interrupted: false });
  update(() => ({ ...emptyData, players: [player], sessions: [session] }));
  render(<Play />);
  click("Carry on");
  wait(1000);
  const seen = nextTurn(saved())!;
  click("Stop for now");
  // While the question shows, the turn is gone: no list, no shapes to tap, and time doesn't run.
  expect(screen.queryByRole("list", { name: "Shapes to tap" })).toBeNull();
  expect(screen.queryByRole("button", { name: shapes[seen.shapes[0]].name })).toBeNull();
  wait(20_000);
  expect(saved().trials).toHaveLength(1);
  click("Keep playing");
  const fresh = nextTurn(saved())!;
  expect(saved().resumes).toBe(2);
  expect(fresh.shapes).not.toEqual(seen.shapes);
  expect(fresh.aloud).toBe(seen.aloud);
  expect(screen.getAllByText("Get ready…").length).toBeGreaterThan(0);
});

it("picks up an unfinished round with fresh shapes of the same kind", () => {
  const begun = startShapeOrder(player, start);
  const first = nextTurn(begun)!;
  const session = answerShapeOrder(begun, first, first.shapes, { ms: 900, interrupted: false });
  update(() => ({ ...emptyData, players: [player], sessions: [session] }));
  render(<Play />);
  click("Carry on");
  expect(screen.getByText("2 of 12")).toBeInTheDocument();
  expect(saved()).toMatchObject({ resumes: 1, trials: [{ item: first }] });
});

it("starts a round from the home page, and the same name carries on the same person", () => {
  render(<HomePage />);
  fireEvent.change(screen.getByLabelText(/Who’s playing/), { target: { value: "Robin" } });
  click("Start a round");
  fireEvent.change(screen.getByLabelText(/Who’s playing/), { target: { value: "robin" } });
  click("Start a round");
  const { players, sessions } = getSnapshot().data;
  expect(players).toEqual([{ id: expect.any(String), name: "Robin" }]);
  expect(sessions.map((s) => s.playerId)).toEqual([players[0].id, players[0].id]);
  expect(nav.push).toHaveBeenLastCalledWith(`/play?id=${sessions[1].id}`);
});

it("lists saved rounds, and deletes them only after asking", () => {
  update(() => withSample(emptyData, Date.now()));
  render(<SavedRounds />);
  expect(screen.getByText("Read aloud 5 of 5, without 2 of 6")).toBeInTheDocument();
  click("Delete everything saved here");
  click("Keep them");
  expect(getSnapshot().data.sessions).toHaveLength(1);
  click("Delete everything saved here");
  click("Delete");
  expect(getSnapshot().data).toEqual(emptyData);
});

it("shows the result, with each answer’s notes", () => {
  update(() => withSample(emptyData, Date.now()));
  nav.id = SAMPLE_SESSION_ID;
  render(<Review />);
  expect(screen.getByRole("heading", { name: "Went better with reading aloud this time" })).toBeInTheDocument();
  expect(screen.getByText("5 of 5")).toBeInTheDocument();
  // The page was left on the doorbell turn, so it doesn't count, and the explanation says so in its numbers.
  expect(screen.getByText(/5 answers with reading aloud and 6 without/)).toBeInTheDocument();
  expect(screen.getByText("2 of 6")).toBeInTheDocument();
  expect(screen.getByText("Sample person said reading aloud felt easier.")).toBeInTheDocument();
  // The flag is shown, and doesn't change the count.
  expect(screen.getByText("⚑ Said they made a mistake")).toBeInTheDocument();
  expect(screen.getByText(/said they made a mistake on 1 answer/)).toBeInTheDocument();
  expect(screen.getByText("⏸ Left the page, doesn’t count")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Change mark/ })).not.toBeInTheDocument();
});

it("saves the helper’s note without changing the result", () => {
  update(() => withSample(emptyData, Date.now()));
  nav.id = SAMPLE_SESSION_ID;
  render(<Review />);
  fireEvent.change(screen.getByLabelText("Your note (optional)"), { target: { value: "Tired today" } });
  click("Save note");
  expect(screen.getByText("Saved")).toBeInTheDocument();
  const session = getSnapshot().data.sessions.find((s) => s.id === SAMPLE_SESSION_ID)!;
  expect(session.note).toBe("Tired today");
  expect(screen.getByText("5 of 5")).toBeInTheDocument();
});

it("explains when a round isn’t on this device", () => {
  render(<Play />);
  expect(screen.getByText("That round isn’t on this device")).toBeInTheDocument();
});

it.each([
  ["home", HomePage, ""],
  ["saved rounds", SavedRounds, ""],
  ["Shape order review", Review, SAMPLE_SESSION_ID],
  ["Shape order start", Play, SAMPLE_SESSION_ID],
])("has no detectable accessibility mistakes: %s", async (_name, Page, id) => {
  update(() => withSample(emptyData, Date.now()));
  nav.id = id;
  const { container } = render(<Page />);
  // jsdom has no layout, so it can't measure contrast, and the layout file supplies landmarks.
  const { violations } = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
});
