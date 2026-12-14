import Link from "next/link";

export function Missing() {
  return (
    <div className="py-10">
      <h1 className="text-4xl">That round isn’t on this device</h1>
      <p className="my-4">Rounds are saved only in the browser where they were played.</p>
      <Link className="btn btn-main" href="/rounds">Go to Learning My Way</Link>
    </div>
  );
}
