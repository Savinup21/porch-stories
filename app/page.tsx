import Link from "next/link";

const steps = [
  {
    n: "1",
    title: "Tell us a little",
    body: "Who you're visiting, where they grew up, what they love. Thirty seconds.",
  },
  {
    n: "2",
    title: "Pass the phone",
    body: "AI makes 8 question cards just for them. Some cards flip it around, so they ask you.",
  },
  {
    n: "3",
    title: "Really listen",
    body: "Speak your answers. The app hears the details and suggests a gentle follow-up.",
  },
  {
    n: "4",
    title: "Keep the story",
    body: "Get a keepsake card with their best line, what you share, and an idea for next time.",
  },
];

export default function Home() {
  return (
    <div className="space-y-16 pt-6">
      <section className="rise grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <p className="inline-block rounded-full bg-paper px-3 py-1 text-sm font-medium text-sage">
            For teens + grandparents, neighbors & senior-center buddies
          </p>
          <h1 className="font-serif text-4xl leading-tight font-semibold md:text-5xl">
            The stories are right there.
            <br />
            <span className="text-clay">We just forget to ask.</span>
          </h1>
          <p className="text-lg text-muted">
            Porch Stories turns a visit into a real two-way conversation, then a keepsake you both keep.
            No awkward silence. No &ldquo;so&hellip; how are you?&rdquo;
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/visit" className="btn btn-primary text-lg">
              Start a visit →
            </Link>
            <Link href="/visit?demo=1" className="btn btn-ghost">
              Try a demo
            </Link>
          </div>
        </div>

        {/* Sample card preview */}
        <div className="relative mx-auto w-full max-w-xs">
          <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-3 rounded-3xl bg-honey/40" />
          <div className="card-shadow relative space-y-4 rounded-3xl bg-paper p-6">
            <span className="rounded-full bg-sky/15 px-3 py-1 text-xs font-semibold text-sky">Teach me</span>
            <p className="font-serif text-2xl leading-snug">
              &ldquo;Grandma, can you teach me the first line of the song your mother sang in Manila?&rdquo;
            </p>
            <p className="text-sm text-muted">Tip: hum along, even if you get it wrong.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-paper p-6 card-shadow">
          <p className="font-serif text-4xl font-semibold text-clay">1 in 3</p>
          <p className="mt-2 text-muted">
            older adults in the U.S. report feeling lonely (U. of Michigan National Poll on Healthy Aging).
          </p>
        </div>
        <div className="rounded-3xl bg-paper p-6 card-shadow">
          <p className="font-serif text-4xl font-semibold text-sage">Teens too</p>
          <p className="mt-2 text-muted">
            The U.S. Surgeon General called loneliness an epidemic, and young people report it most. Two
            lonely groups, often in the same family.
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-serif text-3xl font-semibold">How a visit works</h2>
        <ol className="grid gap-4 sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.n} className="flex gap-4 rounded-3xl border border-line bg-paper/60 p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-clay font-semibold text-white">
                {s.n}
              </span>
              <div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl bg-sage p-6 text-white md:p-8">
        <h2 className="font-serif text-2xl font-semibold">Made for volunteers, too</h2>
        <p className="mt-2 opacity-90">
          Visiting a senior center or a neighbor you don&rsquo;t know yet? Porch Stories gives you
          something to talk about from minute one, and a printed story card to leave behind.
        </p>
        <Link href="/visit" className="btn mt-5 bg-white text-sage">
          Plan my first visit
        </Link>
      </section>
    </div>
  );
}
