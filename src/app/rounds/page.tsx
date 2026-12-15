import type { Metadata } from "next";
import { RoundsHome } from "@/components/rounds-home";

export const metadata: Metadata = {
  title: "Learning My Way",
  description: "Find out whether reading directions aloud helps one person, with every answer open to review.",
};

export default function RoundsPage() {
  return (
    <div className="wrap py-8">
      <h1 className="text-5xl">Learning My Way</h1>
      <p className="mt-3 mb-8 max-w-prose text-xl">
        A few minutes at a time. One person plays, then someone who knows them looks over the
        answers and the result.
      </p>
      <RoundsHome />
    </div>
  );
}
