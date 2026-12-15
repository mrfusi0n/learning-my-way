"use client";

import { useSyncExternalStore } from "react";
import { type Data, dataSchema, emptyData } from "./model";

const KEY = "learning-my-way";
const UNREADABLE_KEY = "learning-my-way:unreadable";

export type Snapshot = { data: Data; problem: "unreadable" | "unsaved" | null };

let snapshot: Snapshot | null = null;
const listeners = new Set<() => void>();

export function parseData(text: string): Data | null {
  try {
    const raw = JSON.parse(text);
    // Math facts was removed. Drop its old rounds instead of setting the whole file aside.
    if (Array.isArray(raw?.sessions)) {
      raw.sessions = raw.sessions.filter((s: { activity?: string }) => s?.activity !== "facts");
    }
    const result = dataSchema.safeParse(raw);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

function load(): Snapshot {
  try {
    const text = localStorage.getItem(KEY);
    if (text === null) return { data: emptyData, problem: null };
    const data = parseData(text);
    if (data) return { data, problem: null };
    // Set it aside: the next save would otherwise overwrite someone's history.
    localStorage.setItem(UNREADABLE_KEY, text);
    return { data: emptyData, problem: "unreadable" };
  } catch {
    return { data: emptyData, problem: "unsaved" };
  }
}

export function getSnapshot(): Snapshot {
  return (snapshot ??= load());
}

export function update(change: (data: Data) => Data): void {
  const data = change(getSnapshot().data);
  let problem: Snapshot["problem"] = null;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    problem = "unsaved"; // Storage is full or blocked. Keep going in memory.
  }
  snapshot = { data, problem };
  listeners.forEach((listener) => listener());
}

/** Forgets the cached copy so the next read comes from storage. */
export function reload(): void {
  snapshot = null;
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key === KEY || event.key === null) reload();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Null while the static HTML is loading; the saved data exists only in the browser. */
export function useStore(): Snapshot | null {
  return useSyncExternalStore<Snapshot | null>(subscribe, getSnapshot, () => null);
}

/** Combines a backup with what is here. On a clash, the backup wins. */
export function mergeData(current: Data, backup: Data): Data {
  const byId = <T extends { id: string }>(mine: T[], theirs: T[]) => [
    ...new Map([...mine, ...theirs].map((entry) => [entry.id, entry])).values(),
  ];
  return {
    version: 1,
    players: byId(current.players, backup.players),
    sessions: byId(current.sessions, backup.sessions),
  };
}
