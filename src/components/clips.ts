import { useSyncExternalStore } from "react";
import { shapes } from "./shapes";

/**
 * Plays the spoken directions from short recorded clips, made ahead of time by
 * scripts/make_clips.py. Every device hears the same voice, and nothing is sent
 * anywhere to be spoken.
 */

export type ClipStatus = "loading" | "ready" | "failed";

const INTRO_GAP = 0.3;
const GAP = 0.22;

const slug = (shape: number) => shapes[shape].name.toLowerCase().replace(" ", "-");
const names = ["intro", "check", ...shapes.flatMap((_, i) => [`item-${slug(i)}`, `last-${slug(i)}`])];

let status: ClipStatus = "loading";
let loading: Promise<void> | null = null;
let context: AudioContext | null = null;
const buffers = new Map<string, AudioBuffer>();
let playing: AudioBufferSourceNode[] = [];
const listeners = new Set<() => void>();

/** Fetches and decodes every clip once. Safe to call more than once. */
export function loadClips(): Promise<void> {
  loading ??= (async () => {
    try {
      context = new AudioContext();
      const audio = context;
      await Promise.all(
        names.map(async (name) => {
          const response = await fetch(`/audio/${name}.mp3`);
          if (!response.ok) throw new Error(`Missing clip: ${name}`);
          buffers.set(name, await audio.decodeAudioData(await response.arrayBuffer()));
        }),
      );
      status = "ready";
    } catch {
      status = "failed";
    }
    listeners.forEach((listener) => listener());
  })();
  return loading;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void loadClips();
  return () => listeners.delete(listener);
}

/** Starts loading the clips, and says whether they can be played yet. */
export function useClips(): ClipStatus {
  return useSyncExternalStore(subscribe, () => status, () => "loading");
}

/**
 * Browsers only allow sound that starts from a tap or key press. Call this from
 * the Start button so the turns that follow can play.
 */
export const unlockAudio = () => void context?.resume();

function play(parts: [name: string, gapAfter: number][]) {
  stopAudio();
  if (!context) return;
  let at = context.currentTime + 0.05;
  for (const [name, gapAfter] of parts) {
    const buffer = buffers.get(name);
    if (!buffer) continue;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    source.start(at);
    playing.push(source);
    at += buffer.duration + gapAfter;
  }
}

/** "Tap these in order: star, circle, square." */
export function playDirections(sequence: readonly number[]) {
  play([
    ["intro", INTRO_GAP],
    ...sequence.map((shape, i): [string, number] =>
      i < sequence.length - 1 ? [`item-${slug(shape)}`, GAP] : [`last-${slug(shape)}`, 0],
    ),
  ]);
}

export const playCheck = () => play([["check", 0]]);

export function stopAudio() {
  playing.forEach((source) => source.stop());
  playing = [];
}
