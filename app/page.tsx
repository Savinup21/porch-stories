import Link from "next/link";
import PreviewCard from "@/components/PreviewCard";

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
    <div className="space-y-16 pt-8">
      <section className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <p className="eyebrow text-sage">For teens + grandparents, neighbors &amp; senior-center buddies</p>
          <h1 className="display text-[2.6rem] md:text-[3.4rem]">
            The stories are right there.{" "}
            <span className="text-clay">We just forget to ask.</span>
          </h1>
          <p className="text-[1.15rem] leading-relaxed text-muted">
            Porch Stories turns a visit into a real two-way conversation, then a keepsake you both keep.
            No awkward silence. No &ldquo;so&hellip; how are you?&rdquo;
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/visit" className="btn btn-primary text-[1.05rem]">
              Start a visit
            </Link>
            <Link href="/visit?demo=1" className="btn btn-ghost">
              Try a demo
            </Link>
          </div>
        </div>
        <PreviewCard />
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[1.5rem] bg-paper p-6">
          <p className="display text-[2.5rem] text-clay">1 in 3</p>
          <p className="mt-2 text-muted">
            older adults in the U.S. report feeling lonely (U. of Michigan National Poll on Healthy Aging).
          </p>
        </div>
        <div className="rounded-[1.5rem] bg-paper p-6">
          <p className="display text-[2.5rem] text-sage">Teens too</p>
          <p className="mt-2 text-muted">
            The U.S. Surgeon General called loneliness an epidemic, and young people report it most. Two
            lonely groups, often in the same family.
          </p>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="title text-[1.9rem]">How a visit works</h2>
        <ol className="group">
          {steps.map((s) => (
            <li key={s.n} className="row flex gap-4 py-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-clay/12 font-semibold text-clay">
                {s.n}
              </span>
              <div>
                <h3 className="font-semibold tracking-tight">{s.title}</h3>
                <p className="text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-[1.75rem] bg-sage p-7 text-white md:p-9">
        <h2 className="title text-[1.6rem]">Made for volunteers, too</h2>
        <p className="mt-2 opacity-90">
          Visiting a senior center or a neighbor you don&rsquo;t know yet? Porch Stories gives you
          something to talk about from minute one, and a printed story card to leave behind.
        </p>
        <Link href="/visit" className="btn mt-5 bg-white text-[#3f6a4b]">
          Plan my first visit
        </Link>
      </section>
    </div>
  );
}
