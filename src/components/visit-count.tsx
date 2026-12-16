"use client";

import { Analytics } from "@vercel/analytics/next";
import { pageOnly } from "@/lib/visits";

/** Counts visits on the live site (page, country, device). Names and answers are never sent. */
export function VisitCount() {
  return <Analytics beforeSend={(event) => ({ ...event, url: pageOnly(event.url) })} />;
}
