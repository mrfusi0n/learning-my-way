import type { Metadata } from "next";
import { Suspense } from "react";
import { Review } from "@/components/review";

export const metadata: Metadata = { title: "Review", robots: { index: false } };

export default function ReviewPage() {
  return (
    <div className="wrap py-8">
      <Suspense>
        <Review />
      </Suspense>
    </div>
  );
}
