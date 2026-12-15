import Link from "next/link";
import { TryIt } from "@/components/try-it";

export default function HomePage() {
  return (
    <>
      <section className="bg-blush">
        <div className="wrap grid items-center gap-x-14 gap-y-8 py-10 md:grid-cols-[1fr_minmax(0,27rem)] md:py-14">
          <div>
            <h1 className="text-5xl md:text-6xl">Ezra Friedlander</h1>
            <p className="mt-4 max-w-[34rem] text-xl">
              I’m a full-stack developer and technical lead with 20+ years in software.
            </p>
            <p className="mt-4 max-w-[34rem] text-xl">
              This board is from Learning My Way, a small app I made. It asks one question a parent
              or tutor can act on: does reading directions aloud help this person? Try two turns,
              or see a sample result.
            </p>
            <p className="mt-6 flex flex-wrap gap-3">
              <Link className="btn btn-main" href="/rounds">
                Open Learning My Way
              </Link>
              <Link className="btn" href="/how-it-was-built">
                How it was built
              </Link>
            </p>
          </div>
          <TryIt />
        </div>
      </section>
    </>
  );
}
