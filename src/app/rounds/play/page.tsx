import type { Metadata } from "next";
import { Suspense } from "react";
import { Play } from "@/components/play";

export const metadata: Metadata = { title: "Play", robots: { index: false } };

export default function PlayPage() {
  return (
    <div className="wrap py-8">
      <Suspense>
        <Play />
      </Suspense>
    </div>
  );
}
