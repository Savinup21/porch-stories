"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import MicButton from "@/components/MicButton";
import StoryCard from "@/components/StoryCard";
import ThemeChip from "@/components/ThemeChip";
import { postJSON } from "@/lib/api";
import { starterDeck } from "@/lib/fallback";
import type { Card, Followup, Moment, Profile, Story } from "@/lib/schemas";
import { saveToShelf, type SavedStory } from "@/lib/storage";
import { canSpeak, downloadDataUrl, downloadNextVisit, shareImage, speak } from "@/lib/extras";

// Languages the elder might prefer, with the code the browser mic uses.
const LANGUAGES: Record<string, string> = {
  English: "en-US",
  Spanish: "es-ES",
  "Chinese (Mandarin)": "zh-CN",
  Hindi: "hi-IN",
  Tagalog: "fil-PH",
  Vietnamese: "vi-VN",
  Korean: "ko-KR",
  Arabic: "ar-SA",
  Portuguese: "pt-BR",
  French: "fr-FR",
  Tamil: "ta-IN",
  Sinhala: "si-LK",
};

const RELATIONSHIPS = [
  ["grandmother", "Grandma"],
  ["grandfather", "Grandpa"],
  ["neighbor", "Neighbor"],
  ["senior-center buddy", "Senior-center buddy"],
  ["great-aunt or great-uncle", "Great-aunt / uncle"],
  ["family friend", "Family friend"],
] as const;

const EMPTY: Profile = {
  teenName: "",
  elderName: "",
  relationship: "grandmother",
  grewUp: "",
  era: "",
  work: "",
  loves: "",
  language: "English",
};

const DEMO: Profile = {
  teenName: "Maya",
  elderName: "Lola Rosa",
  relationship: "grandmother",
  grewUp: "a fishing town near Iloilo, Philippines",
  era: "the 1960s",
  work: "nurse for 30 years, then ran a small bakery",
  loves: "singing old kundiman songs, baking pandesal, gardening",
  language: "Tagalog",
};

type Stage = "setup" | "loading" | "deck" | "writing" | "story";
type Answer = { text: string; followup?: Followup; asking?: boolean };

// Apple's springs: critically damped by default, a touch of bounce only after a flick.
const SPRING = { type: "spring", bounce: 0, duration: 0.4 } as const;

// Where a flick would land if it kept going (Apple's momentum projection, scroll-like deceleration).
function project(velocity: number, rate = 0.998) {
  return ((velocity / 1000) * rate) / (1 - rate);
}

// A tiny tap on phones that support it, only for moments that matter.
function haptic(ms = 8) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}

export default function Visit({ demo }: { demo: boolean }) {
  const reduce = useReducedMotion();
  // Only true in the browser; cards appear after the user acts, so no hydration mismatch.
  const [speechOk] = useState(canSpeak);
  const [stage, setStage] = useState<Stage>("setup");
  const [profile, setProfile] = useState<Profile>(demo ? DEMO : EMPTY);
  const [cards, setCards] = useState<Card[]>([]);
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1); // 1 = moving forward (card leaves left), -1 = back
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [story, setStory] = useState<SavedStory | null>(null);
  const [error, setError] = useState("");
  const [usedBackup, setUsedBackup] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setProfile((p) => ({ ...p, [k]: e.target.value }));

  function goTo(n: number) {
    if (n < 0 || n >= cards.length || n === i) return;
    setDir(n > i ? 1 : -1);
    setI(n);
    haptic();
  }

  // Step 1: make the deck
  async function makeDeck(e?: React.FormEvent, override?: Profile) {
    e?.preventDefault();
    const p = override ?? profile;
    if (!p.teenName.trim() || !p.elderName.trim()) {
      setError("Please fill in both names first.");
      return;
    }
    setError("");
    setStage("loading");
    try {
      const data = await postJSON<{ cards: Card[] }>("/api/deck", p);
      setCards(data.cards);
      setUsedBackup(false);
    } catch (err) {
      setError((err as Error).message);
      setCards(starterDeck(p));
      setUsedBackup(true);
    }
    setI(0);
    setDir(1);
    setAnswers({});
    setStage("deck");
  }

  const card = cards[i];
  const answer = answers[i]?.text ?? "";
  const answeredCount = Object.values(answers).filter((a) => a.text.trim()).length;
  const askerName = card?.asker === "elder" ? profile.elderName : profile.teenName;
  const answererName = card?.asker === "elder" ? profile.teenName : profile.elderName;

  function setAnswer(text: string) {
    setAnswers((a) => ({ ...a, [i]: { ...a[i], text } }));
  }

  // Step 2: follow-up ideas from what was said
  async function getFollowups() {
    if (!answer.trim()) return;
    setAnswers((a) => ({ ...a, [i]: { ...a[i], asking: true } }));
    setError("");
    try {
      const f = await postJSON<Followup>("/api/followup", {
        question: card.question,
        asker: card.asker,
        answer,
        teenName: profile.teenName,
        elderName: profile.elderName,
      });
      setAnswers((a) => ({ ...a, [i]: { ...a[i], followup: f, asking: false } }));
    } catch (err) {
      setError((err as Error).message);
      setAnswers((a) => ({ ...a, [i]: { ...a[i], asking: false } }));
    }
  }

  // A follow-up becomes the next card in the deck.
  function askNext(q: string) {
    const next: Card = { theme: card.theme, asker: card.asker, question: q, translated: "", tip: "Follow-up" };
    const shifted: Record<number, Answer> = {};
    for (const [k, v] of Object.entries(answers)) {
      const n = Number(k);
      shifted[n > i ? n + 1 : n] = v;
    }
    setAnswers(shifted);
    setCards((c) => [...c.slice(0, i + 1), next, ...c.slice(i + 1)]);
    setDir(1);
    setI(i + 1);
    haptic();
  }

  // Swipe: decide using where the flick is *going*, not just where it was let go.
  function onSwipeEnd(_: unknown, info: PanInfo) {
    const landing = info.offset.x + project(info.velocity.x);
    if (landing < -110) goTo(i + 1);
    else if (landing > 110) goTo(i - 1);
  }

  // Step 3: write the keepsake
  async function finish() {
    const moments: Moment[] = cards
      .map((c, idx) => ({ question: c.question, asker: c.asker, answer: answers[idx]?.text?.trim() ?? "" }))
      .filter((m) => m.answer);
    if (!moments.length) return;
    setError("");
    setStage("writing");
    try {
      const s = await postJSON<Story>("/api/story", {
        teenName: profile.teenName,
        elderName: profile.elderName,
        relationship: profile.relationship,
        moments,
      });
      const saved: SavedStory = {
        ...s,
        id: crypto.randomUUID(),
        date: new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }),
        teenName: profile.teenName,
        elderName: profile.elderName,
        relationship: profile.relationship,
        moments,
      };
      saveToShelf(saved);
      setStory(saved);
      setStage("story");
      haptic(18);
    } catch (err) {
      setError((err as Error).message);
      setStage("deck");
    }
  }

  const fileName = `porch-story-${profile.elderName.replace(/\s+/g, "-").toLowerCase()}.png`;

  async function makeImage() {
    if (!cardRef.current) return null;
    try {
      return await toPng(cardRef.current, { pixelRatio: 2, backgroundColor: "#f4efe7" });
    } catch {
      setError("Couldn't make the image. Try Print instead.");
      return null;
    }
  }

  async function download() {
    const url = await makeImage();
    if (url) downloadDataUrl(url, fileName);
  }

  // Send the keepsake straight to them (WhatsApp, Messages…). Falls back to saving the image.
  async function share() {
    const url = await makeImage();
    if (!url) return;
    const shared = await shareImage(url, fileName, `Our story from today with ${story?.elderName}`);
    if (!shared) downloadDataUrl(url, fileName);
  }

  // Screens cross-fade and rise slightly; with reduced motion, only fade.
  const screen = {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    transition: SPRING,
  };

  // ================= SCREENS =================

  let content: React.ReactNode;

  if (stage === "setup")
    content = (
      <form onSubmit={makeDeck} className="mx-auto max-w-xl space-y-7 pt-6">
        <div>
          <h1 className="display text-[2.3rem]">Who are you visiting?</h1>
          <p className="mt-2 text-muted">
            A few details help the AI ask questions only <em>they</em> could answer.
          </p>
        </div>

        <div className="group">
          <label className="row">
            <span className="row-label">Your name</span>
            <input className="row-input" value={profile.teenName} onChange={set("teenName")} placeholder="Maya" required />
          </label>
          <label className="row">
            <span className="row-label">Their name</span>
            <input className="row-input" value={profile.elderName} onChange={set("elderName")} placeholder="Grandpa Joe" required />
          </label>
        </div>

        <fieldset className="space-y-2.5">
          <legend className="mb-2.5 px-1 text-sm font-semibold text-muted">They are your</legend>
          <div className="flex flex-wrap gap-2">
            {RELATIONSHIPS.map(([value, label]) => {
              const on = profile.relationship === value;
              return (
                <button
                  type="button"
                  key={value}
                  onClick={() => setProfile((p) => ({ ...p, relationship: value }))}
                  aria-pressed={on}
                  className={`pressable rounded-full px-4 py-2 text-[0.95rem] font-medium ${
                    on ? "bg-ink text-cream" : "bg-paper text-ink"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2.5">
          <div className="flex items-end justify-between gap-3 px-1">
            <p className="text-sm font-semibold text-muted">About them <span className="font-normal">(optional, but the cards get better)</span></p>
            {/* Don't know these details? Skip straight to general cards. */}
            <button
              type="button"
              onClick={() => {
                const p = { ...profile, grewUp: "", era: "", work: "", loves: "" };
                setProfile(p);
                makeDeck(undefined, p);
              }}
              className="pressable shrink-0 rounded-full bg-ink/6 px-3 py-1.5 text-sm font-semibold text-clay"
            >
              Skip
            </button>
          </div>
          <div className="group">
            <label className="row">
              <span className="row-label">Where they grew up</span>
              <input className="row-input" value={profile.grewUp} onChange={set("grewUp")} placeholder="A farm outside Lagos" />
            </label>
            <label className="row">
              <span className="row-label">Around when</span>
              <input className="row-input" value={profile.era} onChange={set("era")} placeholder="The 1960s" />
            </label>
            <label className="row">
              <span className="row-label">Work they did</span>
              <input className="row-input" value={profile.work} onChange={set("work")} placeholder="Bus driver, then a tailor" />
            </label>
            <label className="row">
              <span className="row-label">What they love</span>
              <input className="row-input" value={profile.loves} onChange={set("loves")} placeholder="Jazz, cricket, their tomato plants" />
            </label>
            <label className="row flex items-center justify-between gap-3">
              <span className="row-label">Their language</span>
              <select className="row-input w-auto text-right text-clay" value={profile.language} onChange={set("language")}>
                {Object.keys(LANGUAGES).map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {error && <p className="text-sm text-clay">{error}</p>}
        <button className="btn btn-primary w-full text-[1.05rem]">
          {[profile.grewUp, profile.era, profile.work, profile.loves].some((v) => v.trim())
            ? "Make our question cards"
            : "Skip details & make cards"}
        </button>
      </form>
    );
  else if (stage === "loading" || stage === "writing")
    content = (
      <div className="grid min-h-[60vh] place-items-center text-center">
        <div className="space-y-5">
          {/* A small stack of cards "shuffling" while the AI thinks */}
          <div className="relative mx-auto h-24 w-20">
            {[0, 1, 2].map((n) => (
              <motion.div
                key={n}
                className="card-shadow absolute inset-0 rounded-2xl bg-paper"
                style={{ zIndex: 3 - n }}
                animate={reduce ? { opacity: [0.6, 1, 0.6] } : { rotate: [n * 6 - 6, n * -6 + 6, n * 6 - 6], y: [0, -4, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: n * 0.15 }}
              />
            ))}
          </div>
          <p className="title text-[1.6rem]">
            {stage === "loading"
              ? `Thinking about ${profile.elderName}'s life…`
              : `Writing your story with ${profile.elderName}…`}
          </p>
          <p className="text-muted">
            {stage === "loading" ? "Making 8 cards only they could answer." : "Picking the best line. Finding what you share."}
          </p>
        </div>
      </div>
    );
  else if (stage === "story" && story)
    content = (
      <div className="mx-auto max-w-xl space-y-6 pt-6">
        <div className="no-print text-center">
          <p className="text-sm text-muted">Saved to your Story Shelf</p>
          <h1 className="display mt-1 text-[2.2rem]">Your keepsake</h1>
        </div>
        {/* "Materialize": the card arrives like paper coming into focus */}
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: "blur(14px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ type: "spring", bounce: 0, duration: 0.7 }}
        >
          <StoryCard ref={cardRef} {...story} />
        </motion.div>
        {error && <p className="text-sm text-clay">{error}</p>}
        <div className="no-print space-y-3">
          <button onClick={share} className="btn btn-primary w-full text-[1.05rem]">
            Send it to {story.elderName}
          </button>
          <button
            onClick={() => downloadNextVisit(story.elderName, story.nextVisit)}
            className="btn btn-ghost w-full"
          >
            Add next visit to my calendar
          </button>
          <div className="grid grid-cols-3 gap-3">
            <button onClick={download} className="btn btn-ghost px-2 text-sm">
              Save image
            </button>
            <button onClick={() => window.print()} className="btn btn-ghost px-2 text-sm">
              Print
            </button>
            <Link href="/shelf" className="btn btn-ghost px-2 text-sm">
              Shelf
            </Link>
          </div>
        </div>
        <p className="no-print text-center text-sm text-muted">
          Or print it and leave it on the fridge.{" "}
          <button
            className="font-medium text-clay"
            onClick={() => {
              setStage("setup");
              setStory(null);
            }}
          >
            Start another visit
          </button>
        </p>
      </div>
    );
  else {
    // Deck screen
    const prevAsker = i > 0 ? cards[i - 1]?.asker : "teen";
    const passPhone = card && card.asker !== prevAsker;
    const offset = reduce ? 0 : 340;

    content = (
      <div className="mx-auto max-w-xl space-y-5 pt-4">
        {/* progress */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted tabular-nums">
            Card {i + 1} of {cards.length} · {answeredCount} answered
          </p>
          <div className="flex gap-1.5">
            {cards.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goTo(idx)}
                aria-label={`Go to card ${idx + 1}`}
                className="grid h-6 place-items-center"
              >
                <motion.span
                  layout
                  transition={SPRING}
                  className={`block h-2 rounded-full ${
                    idx === i ? "w-5 bg-clay" : answers[idx]?.text?.trim() ? "w-2 bg-sage" : "w-2 bg-ink/15"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {usedBackup && (
          <p className="rounded-2xl bg-honey/12 p-3 text-sm">
            The AI couldn&rsquo;t be reached ({error}), so here are starter cards. Follow-ups and the story
            need the AI.
          </p>
        )}

        <AnimatePresence initial={false}>
          {passPhone && (
            <motion.div
              key={`pass-${i}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={SPRING}
              className="overflow-hidden"
            >
              <div className="rounded-2xl bg-ink px-4 py-3 text-center text-cream">
                Pass the phone to <strong>{askerName}</strong>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The card: drag it sideways. It follows your finger, resists at the edges, and a flick throws it. */}
        <div className="relative">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={i}
              custom={dir}
              variants={{
                enter: (d: number) => ({ x: d * offset, opacity: 0, scale: reduce ? 1 : 0.96 }),
                center: { x: 0, opacity: 1, scale: 1 },
                exit: (d: number) => ({ x: -d * offset, opacity: 0, scale: reduce ? 1 : 0.96 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={SPRING}
              drag={reduce ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: i < cards.length - 1 ? 0.9 : 0.15, right: i > 0 ? 0.9 : 0.15 }}
              dragTransition={{ bounceStiffness: 380, bounceDamping: 30 }}
              onDragEnd={onSwipeEnd}
              whileDrag={{ scale: 1.015 }}
              style={{ touchAction: "pan-y" }}
              className="card-shadow cursor-grab space-y-4 rounded-[1.75rem] bg-paper p-6 select-none active:cursor-grabbing"
            >
              <div className="flex items-center justify-between gap-2">
                <ThemeChip theme={card.theme} />
                <span className="text-xs text-muted">
                  {askerName} asks {answererName}
                </span>
              </div>
              <p className="title text-[1.6rem] md:text-[1.9rem]">{card.question}</p>
              {card.translated && <p className="title text-[1.1rem] font-normal text-muted italic">{card.translated}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-sage">{card.tip}</p>
                {speechOk && (
                  <div className="flex gap-1.5" onPointerDownCapture={(e) => e.stopPropagation()}>
                    <ReadAloud label="Read aloud" onClick={() => speak(card.question, "en-US")} />
                    {card.translated && (
                      <ReadAloud
                        label={profile.language}
                        onClick={() => speak(card.translated, LANGUAGES[profile.language] ?? "en-US")}
                      />
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
          {!reduce && i === 0 && answeredCount === 0 && (
            <p className="mt-2 text-center text-xs text-muted">Swipe the card to move between questions</p>
          )}
        </div>

        {/* answer */}
        <div className="group space-y-3 p-5">
          <p className="row-label">{answererName}&rsquo;s answer</p>
          <MicButton
            key={i}
            onText={(t) => setAnswers((a) => ({ ...a, [i]: { ...a[i], text: ((a[i]?.text ?? "") + " " + t).trim() } }))}
          />
          <textarea
            className="field min-h-28 bg-cream"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="…or type what they said"
          />
          <button
            onClick={getFollowups}
            disabled={!answer.trim() || answers[i]?.asking}
            className="btn btn-ghost w-full"
          >
            {answers[i]?.asking ? "Listening closely…" : "What could I ask next?"}
          </button>

          <AnimatePresence>
            {answers[i]?.followup && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={SPRING}
                className="space-y-2 overflow-hidden"
              >
                <p className="pt-1 text-sm text-muted italic">{answers[i].followup!.reflection}</p>
                {answers[i].followup!.followups.map((f) => (
                  <button
                    key={f}
                    onClick={() => askNext(f)}
                    className="pressable flex w-full items-start gap-2 rounded-2xl bg-sage/10 px-4 py-3 text-left"
                  >
                    <span className="text-sage">↳</span>
                    <span>{f}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {error && !usedBackup && <p className="text-sm text-clay">{error}</p>}

        {/* nav */}
        <div className="flex gap-3">
          <button onClick={() => goTo(i - 1)} disabled={i === 0} className="btn btn-ghost w-14 px-0" aria-label="Previous card">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          {i < cards.length - 1 ? (
            <button onClick={() => goTo(i + 1)} className="btn btn-primary flex-1">
              {answer.trim() ? "Next card" : "Skip"}
            </button>
          ) : (
            <button onClick={finish} disabled={!answeredCount} className="btn btn-primary flex-1">
              Make our story
            </button>
          )}
        </div>
        {i < cards.length - 1 && answeredCount > 0 && (
          <button onClick={finish} className="w-full text-center text-sm font-medium text-clay">
            Done talking? Make our story now
          </button>
        )}
        <button onClick={() => window.print()} className="w-full text-center text-sm text-muted">
          No phone at the visit? <span className="font-medium text-clay">Print these cards</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={stage} {...screen} className={stage === "deck" ? "no-print" : undefined}>
          {content}
        </motion.div>
      </AnimatePresence>

      {/* Printable deck: cut-out cards for visits without a phone (senior centers, volunteers) */}
      {stage === "deck" && (
        <div className="print-only">
          <h1 className="title mb-1 text-2xl">
            Porch Stories · {profile.teenName} &amp; {profile.elderName}
          </h1>
          <p className="mb-4 text-sm">Cut along the lines and take turns asking.</p>
          <div className="grid grid-cols-2 gap-3">
            {cards.map((c, idx) => (
              <div key={idx} className="break-inside-avoid rounded-xl border border-dashed border-black/40 p-4">
                <p className="eyebrow mb-1">
                  {c.theme} · {c.asker === "elder" ? profile.elderName : profile.teenName} asks
                </p>
                <p className="title text-lg">{c.question}</p>
                {c.translated && <p className="mt-1 text-sm italic">{c.translated}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function ReadAloud({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressable flex items-center gap-1.5 rounded-full bg-ink/6 px-3 py-1.5 text-xs font-semibold"
      aria-label={`${label}: read this question out loud`}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M11 5L6 9H2v6h4l5 4V5z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
      </svg>
      {label}
    </button>
  );
}
