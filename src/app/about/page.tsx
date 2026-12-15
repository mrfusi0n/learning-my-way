import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Ezra Friedlander",
  description: "Ezra Friedlander, full-stack developer and technical lead.",
};

export default function AboutPage() {
  return (
    <>
      <div className="bg-blush">
        <div className="wrap py-12">
          <h1 className="text-5xl">Ezra Friedlander</h1>
          <p className="mt-4 max-w-prose text-xl">
            I’m a full-stack developer and technical lead with 20+ years in software.{" "}
            <Link className="link" href="/">Learning My Way</Link> is a small app I made to show how
            I work.
          </p>
        </div>
      </div>
    </>
  );
}
