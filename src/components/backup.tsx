"use client";

import { getSnapshot } from "@/lib/store";

function download() {
  const file = new Blob([JSON.stringify(getSnapshot().data)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "learning-my-way-copy.json";
  link.click();
  URL.revokeObjectURL(url);
}

export function Backup() {
  return (
    <section className="mt-12 rounded-3xl bg-mist p-6">
      <h2 className="text-2xl">Saved only on your device</h2>
      <p className="mt-2 max-w-prose">
        Names and answers are stored in this browser on your device. Nothing is sent anywhere, and
        there’s no account. Want a copy? Download one.
      </p>
      <button type="button" className="btn mt-4" onClick={download}>
        Download a copy
      </button>
    </section>
  );
}
