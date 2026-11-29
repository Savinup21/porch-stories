import { forwardRef } from "react";
import type { Story } from "@/lib/schemas";

type Props = Story & { teenName: string; elderName: string; date: string };

// The keepsake. Always "paper" colored (even in dark mode) so it exports cleanly to an image.
const StoryCard = forwardRef<HTMLDivElement, Props>(function StoryCard(s, ref) {
  const quote = s.quote.replace(/^["“'‘\s]+|["”'’\s]+$/g, "");
  return (
    <div
      ref={ref}
      className="keepsake card-shadow overflow-hidden rounded-[1.75rem]"
      style={{ backgroundColor: "#fffdf8" }}
    >
      <div className="bg-clay px-6 pt-6 pb-5 text-white">
        <p className="eyebrow opacity-80">A Porch Story · {s.date}</p>
        <h2 className="display mt-2 text-[2rem]">{s.title}</h2>
        <p className="mt-1.5 text-sm opacity-90">
          {s.elderName} &amp; {s.teenName}
        </p>
      </div>
      <div className="space-y-6 p-6">
        <blockquote className="border-l-[3px] border-honey pl-4">
          <p className="title text-[1.35rem] italic">&ldquo;{quote}&rdquo;</p>
          <footer className="mt-1.5 text-sm text-muted">— {s.elderName}</footer>
        </blockquote>
        <p className="text-[1.02rem] leading-[1.65] whitespace-pre-line">{s.story}</p>
        <div>
          <p className="eyebrow text-sage">What you share</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {s.common.map((c) => (
              <li key={c} className="rounded-full bg-sage/12 px-3 py-1 text-sm font-medium text-sage">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-honey/12 p-4">
          <p className="eyebrow text-[#8a5a0b]">Next visit</p>
          <p className="mt-1">{s.nextVisit}</p>
        </div>
      </div>
    </div>
  );
});

export default StoryCard;
