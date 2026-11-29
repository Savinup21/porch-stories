import Link from "next/link";

export const metadata = { title: "How it works · Porch Stories" };

const pipeline = [
  {
    step: "You share a few facts",
    detail: "Names, where they grew up, their work, what they love, their language.",
    tag: "Your phone",
  },
  {
    step: "AI writes 8 personal cards",
    detail:
      "Our server sends those facts to OpenAI with a schema: theme, who asks, the question, a translation, a listening tip. Two cards flip so the elder asks the teen.",
    tag: "/api/deck",
  },
  {
    step: "You talk, the app listens",
    detail:
      "Tap the mic and talk in any language. The recording is sent to OpenAI to turn into text, which lands in the answer box for you to check. Audio is never saved. Prefer not to? Just type.",
    tag: "/api/transcribe",
  },
  {
    step: "AI suggests a follow-up",
    detail: "It must pick a specific detail from the answer (a name, a place, a smell), so you learn to ask deeper questions.",
    tag: "/api/followup",
  },
  {
    step: "AI writes the keepsake",
    detail: "Using only what was said, it writes a title, their best line, a short story, what you share, and an idea for next time.",
    tag: "/api/story",
  },
];

const doesnt = [
  "Doesn't replace the conversation. The AI never talks to the elder; people talk to each other.",
  "Doesn't invent facts. It only uses what you typed or said.",
  "Doesn't give medical, legal or money advice, and it's gentle around grief and illness.",
  "Doesn't keep your stories. They're saved only on your device; there are no accounts.",
];

export default function How() {
  return (
    <div className="mx-auto max-w-xl space-y-10 pt-6">
      <div>
        <p className="eyebrow text-sage">Under the hood</p>
        <h1 className="display mt-1 text-[2.3rem]">How Porch Stories works</h1>
        <p className="mt-2 text-muted">
          AI does the prep work and the writing. The connection is all yours.
        </p>
      </div>

      <ol className="group">
        {pipeline.map((p, n) => (
          <li key={p.step} className="row flex gap-4 py-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-clay text-sm font-semibold text-white">
              {n + 1}
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold tracking-tight">{p.step}</h2>
                <code className="rounded-md bg-ink/6 px-1.5 py-0.5 text-[0.72rem] text-muted">{p.tag}</code>
              </div>
              <p className="text-muted">{p.detail}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="space-y-3">
        <h2 className="title text-[1.5rem]">What the AI doesn&rsquo;t do</h2>
        <ul className="group">
          {doesnt.map((d) => (
            <li key={d} className="row flex gap-3 py-3.5">
              <span className="text-sage">✓</span>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="title text-[1.5rem]">Built for two generations</h2>
        <ul className="group">
          <li className="row py-3.5">Large-text button, big tap targets, read-aloud on every card</li>
          <li className="row py-3.5">Cards translated into 12 languages for bilingual families</li>
          <li className="row py-3.5">Printable cards for visits without a phone</li>
          <li className="row py-3.5">Follows your device&rsquo;s reduced-motion, transparency and contrast settings</li>
        </ul>
      </section>

      <section className="space-y-2 text-sm text-muted">
        <p>
          Built with Next.js, the Vercel AI SDK, OpenAI gpt-5-mini, Zod, and Motion. AI-use disclosure and source
          code are on{" "}
          <a className="font-medium text-clay" href="https://github.com/Savinup21/porch-stories">
            GitHub
          </a>
          .
        </p>
      </section>

      <Link href="/visit" className="btn btn-primary w-full">
        Start a visit
      </Link>
    </div>
  );
}
