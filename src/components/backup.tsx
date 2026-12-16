"use client";

import { toCsv } from "@/lib/csv";
import { getSnapshot } from "@/lib/store";

function download() {
  // The byte order mark tells Excel the file is UTF-8, so curly quotes show correctly.
  const file = new Blob(["﻿", toCsv(getSnapshot().data)], { type: "text/csv" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "learning-my-way.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function Backup() {
  return (
    <section className="mt-12 rounded-3xl bg-mist p-6">
      <h2 className="text-2xl">Saved only on your device</h2>
      <p className="mt-2 max-w-prose">
        Names and answers are stored in this browser on your device. Nothing is sent anywhere, and
        there’s no account. Want a copy? Download a spreadsheet with one row per answer.
      </p>
      <button type="button" className="btn mt-4" onClick={download}>
        Download a copy
      </button>
    </section>
  );
}
