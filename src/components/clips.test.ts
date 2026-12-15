import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { loadClips, useClips } from "./clips";

it("says so when the sound can't load", async () => {
  vi.stubGlobal("fetch", async () => ({ ok: false }));
  vi.stubGlobal("AudioContext", class {});
  const { result } = renderHook(() => useClips());
  expect(result.current).toBe("loading");
  await act(() => loadClips());
  expect(result.current).toBe("failed");
});
