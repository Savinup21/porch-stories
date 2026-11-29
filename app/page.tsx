import Link from "next/link";
import PreviewCard from "@/components/PreviewCard";

export default function Home() {
  return (
    <div className="space-y-14 pt-8">
      <section className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <h1 className="display text-[2.6rem] md:text-[3.4rem]">The stories are right there. We forget to ask.</h1>
          <p className="text-[1.15rem] leading-relaxed text-muted">
            Porch Stories is for a teen and an older person sitting together: a grandparent, a neighbor, a
            buddy from the senior center. You pass one phone back and forth, take turns asking questions,
            and end up with a story card you both keep.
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

      <section className="max-w-2xl space-y-4">
        <h2 className="title text-[1.7rem]">Why I made it</h2>
        <p className="leading-relaxed">
          About 1 in 3 older adults in the U.S. say they feel lonely (University of Michigan National Poll on
          Healthy Aging). The U.S. Surgeon General says young people report loneliness the most. A lot of the
          time those two people are in the same family, sitting in the same room, and still don&rsquo;t know
          what to say to each other.
        </p>
      </section>

      <section className="max-w-2xl space-y-4">
        <h2 className="title text-[1.7rem]">What a visit is like</h2>
        <div className="space-y-3 leading-relaxed">
          <p>
            Maya types in a few things about her Lola Rosa: she grew up in a fishing town near Iloilo, she was
            a nurse for 30 years, and she still sings old kundiman songs. Porch Stories turns that into eight question cards that only Lola Rosa could
            answer.
          </p>
          <p>
            Some of the cards are for Lola to ask Maya, and the app tells them when to pass the phone. If
            Lola mentions the radio in her mother&rsquo;s kitchen, the app suggests asking what song was
            playing.
          </p>
          <p>
            When they&rsquo;re done talking, the app writes a short story from what they actually said, with
            Lola&rsquo;s best line, what the two of them have in common, and an idea for next time.
          </p>
        </div>
        <Link href="/how" className="inline-block font-medium text-clay">
          How it works under the hood
        </Link>
      </section>

      <section className="max-w-2xl space-y-3">
        <h2 className="title text-[1.7rem]">Visiting someone you don&rsquo;t know yet?</h2>
        <p className="leading-relaxed">
          If you volunteer at a senior center, you can leave the details blank and still get good cards.
          Print them if there&rsquo;s no phone in the room, and leave the story card behind when you go.
        </p>
        <Link href="/visit" className="btn btn-ghost mt-2">
          Plan a visit
        </Link>
      </section>
    </div>
  );
}
