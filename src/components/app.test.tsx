import { act, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { beforeEach, expect, it, vi } from "vitest";
import HowPage from "@/app/how-it-was-built/page";
import HomePage from "@/app/page";
import { nextSequence } from "@/lib/backtrack";
import { nextFact, solve } from "@/lib/facts";
import { type BacktrackSession, emptyData, type FactsSession } from "@/lib/model";
import { SAMPLE_SESSION_ID, withSample } from "@/lib/sample";
import { answerBacktrack, startBacktrack, startFacts } from "@/lib/session";
import { getSnapshot, reload, update } from "@/lib/store";
import { Play } from "./play";
import { Review } from "./review";
import { RoundsHome } from "./rounds-home";
import { shapes } from "./shapes";

const nav = vi.hoisted(() => ({ id: "", push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push }),
  useSearchParams: () => new URLSearchParams({ id: nav.id }),
}));

const player = { id: "p", name: "Robin", quickMs: 6000 };
const start = { id: "s", now: 1, seed: 3 };
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const saved = () => getSnapshot().data.sessions[0];

beforeEach(() => {
  vi.useRealTimers();
  localStorage.clear();
  reload();
  nav.id = "s";
  nav.push.mockClear();
});

function watchThenTap(sequence: number[]) {
  act(() => void vi.advanceTimersByTime(10_000));
  sequence.forEach((shape) => click(shapes[shape].name));
}

it("plays Backtrack from practice to the end", () => {
  vi.useFakeTimers();
  update(() => ({ ...emptyData, players: [player], sessions: [startBacktrack(player, start)] }));
  render(<Play />);
  click("Start");
  watchThenTap([4, 1]);
  expect(screen.getByRole("status")).toHaveTextContent("That’s it!");
  expect(saved().trials).toHaveLength(0);
  click("Begin");

  // Forwards instead of backwards: two misses at the same length end the round.
  watchThenTap(nextSequence(saved() as BacktrackSession)!);
  watchThenTap(nextSequence(saved() as BacktrackSession)!);
  expect(screen.getByRole("heading", { name: "All done" })).toBeInTheDocument();
  expect(saved().trials.map((trial) => trial.auto)).toEqual(["incorrect", "incorrect"]);
});

it("picks up an unfinished round with a fresh sequence", () => {
  const begun = startBacktrack(player, start);
  const item = nextSequence(begun)!;
  const timing = { ms: 900, interrupted: false, now: 2 };
  const session = answerBacktrack(begun, item, [...item].reverse(), timing);
  update(() => ({ ...emptyData, players: [player], sessions: [session] }));
  render(<Play />);
  click("Carry on");
  expect(screen.getByRole("status")).toHaveTextContent("Watch");
  expect(saved()).toMatchObject({ resumes: 1, trials: [{ item }] });
});

it("shows the answer after a missed fact and saves what was typed", () => {
  const session = startFacts(player, [], "multiply", 10, start);
  update(() => ({ ...emptyData, players: [player], sessions: [session] }));
  render(<Play />);
  click("Start");
  const first = nextFact(saved() as FactsSession)!;
  ["1", "0", "1", "OK"].forEach(click);
  expect(screen.getByRole("status")).toHaveTextContent(String(solve(first).answer));
  click("Next");
  expect(saved().trials[0]).toMatchObject({ item: first, answer: 101, auto: "incorrect" });
  expect(screen.getByText("2 of 12")).toBeInTheDocument();
});

it("lets a reviewer overrule a mark and keeps the original", () => {
  update(() => withSample(emptyData, Date.now()));
  nav.id = SAMPLE_SESSION_ID;
  render(<Review />);
  expect(screen.getByText("Longest correct: 4 shapes")).toBeInTheDocument();
  click("Change mark for answer 7");
  const form = within(screen.getByRole("button", { name: "Save" }).closest("form")!);
  fireEvent.click(form.getByLabelText("Correct"));
  fireEvent.click(form.getByRole("button", { name: "Save" }));
  expect(screen.getByText("Longest correct: 5 shapes")).toBeInTheDocument();
  expect(screen.getByText("Changed to “Correct”. Slipped or mistyped")).toBeInTheDocument();
  const trail = getSnapshot().data.sessions.find((s) => s.id === SAMPLE_SESSION_ID)!;
  expect(trail.trials[6].auto).toBe("incorrect");
});

it("adds a person and starts a round for them", () => {
  render(<RoundsHome />);
  fireEvent.change(screen.getByLabelText(/Add a person/), { target: { value: "Robin" } });
  click("Add");
  click("Start Backtrack");
  expect(nav.push).toHaveBeenCalledWith(`/rounds/play?id=${saved().id}`);
});

it("explains when a round isn’t on this device", () => {
  render(<Play />);
  expect(screen.getByText("That round isn’t on this device")).toBeInTheDocument();
});

it.each([
  ["home", HomePage, ""],
  ["how it was built", HowPage, ""],
  ["rounds", RoundsHome, ""],
  ["Backtrack review", Review, SAMPLE_SESSION_ID],
  ["math review", Review, "sample-facts-11"],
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
