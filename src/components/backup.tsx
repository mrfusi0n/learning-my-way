"use client";

import { type ChangeEvent, useState } from "react";
import { getSnapshot, mergeData, parseData, update } from "@/lib/store";

function download() {
  const file = new Blob([JSON.stringify(getSnapshot().data)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "learning-my-way-backup.json";
  link.click();
  URL.revokeObjectURL(url);
}

export function Backup() {
  const [message, setMessage] = useState("");

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    const backup = parseData(await file.text());
    input.value = ""; // So the same file can be chosen again.
    if (!backup) {
      setMessage("That file isn’t a Learning My Way backup. Nothing was changed.");
      return;
    }
    update((data) => mergeData(data, backup));
    setMessage("Backup added.");
  }

  return (
    <section className="mt-12 rounded-3xl bg-mist p-6">
      <h2 className="text-2xl">Your data stays here</h2>
      <p className="mt-2 max-w-prose">
        Names and answers are saved only in this browser and are never sent anywhere. Browsers
        sometimes clear saved data, so download a backup now and then. A backup also moves rounds
        to another device.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn" onClick={download}>
          Download a backup
        </button>
        <label className="btn focus-within:outline-3 focus-within:outline-offset-3">
          Add from a backup
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={restore}
          />
        </label>
      </div>
      <p role="status" className="mt-3">
        {message}
      </p>
    </section>
  );
}
