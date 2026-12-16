import { SavedRounds, StartPanel } from "@/components/home";

export default function HomePage() {
  return (
    <>
      <section className="bg-blush">
        {/* On a phone: intro, board, then About. On a wider screen the board sits beside both. */}
        <div className="wrap grid gap-x-14 gap-y-8 py-10 md:grid-cols-[1fr_minmax(0,27rem)] md:grid-rows-[auto_1fr] md:py-14">
          <div>
            <h1 className="text-5xl md:text-6xl">Learning My Way</h1>
            <p className="mt-4 max-w-[34rem] text-xl">
              Does reading directions aloud help this person? They play a short round, 1 to 3
              minutes, with half the turns read aloud. Then someone who knows them looks over every
              answer and the result.
            </p>
          </div>
          <div className="md:row-span-2">
            <StartPanel />
          </div>
          <aside aria-labelledby="about-heading" className="self-start rounded-2xl bg-white p-5 md:max-w-[34rem]">
            <h2 id="about-heading" className="text-2xl">About this site</h2>
            <p className="mt-2">
              I’m Ezra Friedlander, a full-stack developer and technical lead with 20+ years in
              software. I made Learning My Way to show how I think about a product and build it. I
              directed the work and Claude Code wrote the code.
            </p>
            <p className="mt-2">
              It was a software experiment: I gave Claude Code a general idea, let it build, then
              worked iteratively to trim it into something focused and coherent.
            </p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              <a className="link" href="https://github.com/mrfusi0n/learning-my-way#how-i-built-this">How I built this</a>
              <a className="link" href="https://github.com/mrfusi0n/learning-my-way">The code and the reasoning</a>
              <a className="link" href="https://www.linkedin.com/in/ezra-friedlander">LinkedIn</a>
            </p>
          </aside>
        </div>
      </section>

      <div className="wrap py-12">
        <SavedRounds />
      </div>
    </>
  );
}
