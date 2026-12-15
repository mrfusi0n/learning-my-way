"use client";

import { useRouter } from "next/navigation";
import { SAMPLE_SESSION_ID, withSample } from "@/lib/sample";
import { update } from "@/lib/store";

/** Adds the invented sample person and opens their Shape order result. */
export function SampleButton({ className, children }: { className: string; children: string }) {
  const router = useRouter();
  function open() {
    update((data) => withSample(data, Date.now()));
    router.push(`/rounds/review?id=${SAMPLE_SESSION_ID}`);
  }
  return (
    <button type="button" className={className} onClick={open}>
      {children}
    </button>
  );
}
