import { forwardRef } from "react";
import type { Story } from "@/lib/schemas";

type Props = Story & { teenName: string; elderName: string; date: string };

// The keepsake. Plain styles so it exports cleanly to an image.
const StoryCard = forwardRef<HTMLDivElement, Props>(function StoryCard(s, ref) {
  return (
    <div ref={ref} className="overflow-hidden rounded-3xl bg-paper card-shadow" style={{ backgroundColor: "#fffdf8" }}>
      <div className="bg-clay px-6 py-5 text-white">
        <p className="text-xs font-semibold tracking-widest uppercase opacity-80">
          A Porch Story · {s.date}
        </p>
        <h2 className="mt-1 font-serif text-3xl leading-tight font-semibold">{s.title}</h2>
        <p className="mt-1 text-sm opacity-90">
          {s.elderName} &amp; {s.teenName}
        </p>
      </div>
      <div className="space-y-5 p-6">
        <blockquote className="border-l-4 border-honey pl-4 font-serif text-xl leading-snug italic">
          &ldquo;{s.quote.replace(/^["“'‘\s]+|["”'’\s]+$/g, "")}&rdquo;
          <footer className="mt-1 text-sm not-italic text-muted">— {s.elderName}</footer>
        </blockquote>
        <p className="leading-relaxed whitespace-pre-line">{s.story}</p>
        <div>
          <p className="text-xs font-semibold tracking-widest text-sage uppercase">What you share</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {s.common.map((c) => (
              <li key={c} className="rounded-full bg-sage/15 px-3 py-1 text-sm text-sage">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-honey/15 p-4">
          <p className="text-xs font-semibold tracking-widest text-[#8a5a0b] uppercase">Next visit</p>
          <p className="mt-1">{s.nextVisit}</p>
        </div>
      </div>
    </div>
  );
});

export default StoryCard;
