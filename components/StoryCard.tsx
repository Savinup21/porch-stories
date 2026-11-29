import { forwardRef } from "react";
import type { Story } from "@/lib/schemas";

type Props = Story & { teenName: string; elderName: string; date: string };

// The keepsake. Always "paper" (even in dark mode) so it looks the same as a saved image or print.
const StoryCard = forwardRef<HTMLDivElement, Props>(function StoryCard(s, ref) {
  const quote = s.quote.replace(/^["“'‘\s]+|["”'’\s]+$/g, "");
  return (
    <div
      ref={ref}
      className="keepsake paper-texture relative overflow-hidden rounded-[2rem] text-[#2b2420]"
      style={{ boxShadow: "0 2px 4px rgba(60,40,20,.08), 0 24px 60px -20px rgba(60,40,20,.45)" }}
    >
      {/* ---- Sunset over the porch ---- */}
      <div className="relative h-[13.5rem] overflow-hidden">
        <PorchScene />
        <div className="relative px-7 pt-6 text-white">
          <p className="eyebrow opacity-85">A Porch Story</p>
          <p className="mt-0.5 text-xs opacity-80">{s.date}</p>
        </div>
      </div>

      <div className="relative -mt-12 px-6 pb-7">
        {/* Title plate */}
        <div className="rounded-[1.4rem] bg-[#fffaf1] px-6 pt-6 pb-5 text-center shadow-[0_10px_30px_-12px_rgba(60,40,20,.35)]">
          <h2 className="display text-[2.05rem] text-[#2b2420]">{s.title}</h2>
          <p className="mt-2 text-sm text-[#7a6a5d]">
            {s.elderName} <span className="text-[#c8553d]">&amp;</span> {s.teenName}
          </p>
        </div>

        {/* Big quote */}
        <figure className="relative mt-8 px-2 text-center">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 font-serif text-[6.5rem] leading-none text-[#e0a640]/45 select-none"
          >
            &ldquo;
          </span>
          <blockquote className="title relative text-[1.55rem] leading-snug italic">{quote}</blockquote>
          <figcaption className="mt-3 text-sm font-medium tracking-wide text-[#c8553d]">— {s.elderName}</figcaption>
        </figure>

        <Ornament />

        {/* The story */}
        <p className="story text-[1.04rem] leading-[1.75] text-[#3a302a]">
          {/* A real element (not ::first-letter) so the drop cap also shows in the saved image */}
          <span className="dropcap-letter">{s.story.trim().charAt(0)}</span>
          {s.story.trim().slice(1)}
        </p>

        <Ornament />

        {/* What you share: two circles overlapping */}
        <section className="text-center">
          <p className="eyebrow text-[#4f7d5c]">What you share</p>
          <Venn left={s.elderName} right={s.teenName} />
          <ul className="mt-1 flex flex-wrap justify-center gap-2">
            {s.common.map((c) => (
              <li key={c} className="rounded-full bg-[#4f7d5c]/12 px-3.5 py-1.5 text-sm font-medium text-[#3f6a4b]">
                {c}
              </li>
            ))}
          </ul>
        </section>

        {/* Next visit "ticket" */}
        <section className="relative mt-8 rounded-2xl border-[1.5px] border-dashed border-[#c98a1f]/60 bg-[#fbecd0]/60 px-5 py-4">
          <span className="absolute top-1/2 -left-[9px] h-4 w-4 -translate-y-1/2 rounded-full bg-[#fffaf1]" />
          <span className="absolute top-1/2 -right-[9px] h-4 w-4 -translate-y-1/2 rounded-full bg-[#fffaf1]" />
          <p className="eyebrow text-[#8a5a0b]">Until next time</p>
          <p className="mt-1 leading-relaxed">{s.nextVisit}</p>
        </section>

        {/* Signatures */}
        <div className="mt-8 grid grid-cols-2 gap-6 text-center">
          {[s.elderName, s.teenName].map((n) => (
            <div key={n}>
              <p className="hand text-[1.9rem] leading-none text-[#2b2420]">{n}</p>
              <div className="mx-auto mt-1 h-px w-4/5 bg-[#2b2420]/25" />
            </div>
          ))}
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-[0.7rem] font-semibold tracking-[0.14em] text-[#a8988a] uppercase">
          <span className="grid h-4 w-4 place-items-center rounded-[4px] bg-[#c8553d] text-[0.6rem] text-white">☼</span>
          Porch Stories
        </p>
      </div>
    </div>
  );
});

export default StoryCard;

function Ornament() {
  return (
    <div aria-hidden className="my-7 flex items-center justify-center gap-3 text-[#c98a1f]">
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#c98a1f]/60" />
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
      </svg>
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#c98a1f]/60" />
    </div>
  );
}

// Two overlapping circles: one for each person. The overlap is what they share.
function Venn({ left, right }: { left: string; right: string }) {
  const short = (n: string) => (n.length > 10 ? n.split(" ")[0].slice(0, 10) : n);
  return (
    <svg viewBox="0 0 220 104" className="mx-auto my-3 h-[6.5rem] w-auto" aria-hidden>
      <circle cx="80" cy="52" r="46" fill="#c8553d" fillOpacity=".14" stroke="#c8553d" strokeOpacity=".5" strokeWidth="1.5" />
      <circle cx="140" cy="52" r="46" fill="#4f7d5c" fillOpacity=".14" stroke="#4f7d5c" strokeOpacity=".5" strokeWidth="1.5" />
      <text x="64" y="56" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#a8432d" fontFamily="system-ui, sans-serif">
        {short(left)}
      </text>
      <text x="156" y="56" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#3f6a4b" fontFamily="system-ui, sans-serif">
        {short(right)}
      </text>
      <path d="M110 44c-3-6-12-5-12 2 0 6 12 13 12 13s12-7 12-13c0-7-9-8-12-2z" fill="#c8553d" />
    </svg>
  );
}

// Warm sky, a setting sun with rays, and a porch railing.
function PorchScene() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 216" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="ps-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9452f" />
          <stop offset=".55" stopColor="#de7a4f" />
          <stop offset="1" stopColor="#f2b765" />
        </linearGradient>
        <radialGradient id="ps-sun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset=".6" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="216" fill="url(#ps-sky)" />
      {/* rays */}
      <g stroke="#fff3cf" strokeOpacity=".22" strokeWidth="10" strokeLinecap="round">
        {Array.from({ length: 11 }).map((_, k) => {
          const a = Math.PI + (Math.PI * (k + 0.5)) / 11;
          return (
            <line key={k} x1={200 + Math.cos(a) * 70} y1={178 + Math.sin(a) * 70} x2={200 + Math.cos(a) * 190} y2={178 + Math.sin(a) * 190} />
          );
        })}
      </g>
      <circle cx="200" cy="178" r="80" fill="url(#ps-sun)" />
      <circle cx="200" cy="178" r="44" fill="#fff1cf" />
      {/* distant hills */}
      <path d="M0 176 Q80 150 160 170 T320 162 T400 168 V216 H0Z" fill="#a8432d" fillOpacity=".35" />
      {/* porch railing */}
      <g fill="#5a2a1e" fillOpacity=".55">
        <rect x="0" y="170" width="400" height="7" rx="2" />
        <rect x="0" y="206" width="400" height="10" />
        {Array.from({ length: 21 }).map((_, k) => (
          <rect key={k} x={k * 20 + 6} y="177" width="6" height="30" rx="2" />
        ))}
      </g>
    </svg>
  );
}
