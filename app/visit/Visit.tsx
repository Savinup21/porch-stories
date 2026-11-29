"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import MicButton from "@/components/MicButton";
import StoryCard from "@/components/StoryCard";
import ThemeChip from "@/components/ThemeChip";
import { postJSON } from "@/lib/api";
import { starterDeck } from "@/lib/fallback";
import type { Card, Followup, Moment, Profile, Story } from "@/lib/schemas";
import { saveToShelf, type SavedStory } from "@/lib/storage";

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

const EMPTY: Profile = {
  teenName: "",
  elderName: "",
  relationship: "grandparent",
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

export default function Visit({ demo }: { demo: boolean }) {
  const [stage, setStage] = useState<Stage>("setup");
  const [profile, setProfile] = useState<Profile>(demo ? DEMO : EMPTY);
  const [cards, setCards] = useState<Card[]>([]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [story, setStory] = useState<SavedStory | null>(null);
  const [error, setError] = useState("");
  const [usedBackup, setUsedBackup] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setProfile((p) => ({ ...p, [k]: e.target.value }));

  // ---- Step 1: make the deck ----
  async function makeDeck(e?: React.FormEvent) {
    e?.preventDefault();
    if (!profile.teenName.trim() || !profile.elderName.trim()) {
      setError("Please fill in both names.");
      return;
    }
    setError("");
    setStage("loading");
    try {
      const data = await postJSON<{ cards: Card[] }>("/api/deck", profile);
      setCards(data.cards);
      setUsedBackup(false);
    } catch (err) {
      setError((err as Error).message);
      setCards(starterDeck(profile));
      setUsedBackup(true);
    }
    setI(0);
    setAnswers({});
    setStage("deck");
  }

  const card = cards[i];
  const answer = answers[i]?.text ?? "";
  const answeredCount = Object.values(answers).filter((a) => a.text.trim()).length;
  const askerName = card?.asker === "elder" ? profile.elderName : profile.teenName;
  const answererName = card?.asker === "elder" ? profile.teenName : profile.elderName;
  // When the elder answers, listen in their language; when the teen answers, English.
  const micLang = card?.asker === "teen" ? LANGUAGES[profile.language] ?? "en-US" : "en-US";

  function setAnswer(text: string) {
    setAnswers((a) => ({ ...a, [i]: { ...a[i], text } }));
  }

  // ---- Step 2: follow-up ideas from what was said ----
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
    setI(i + 1);
  }

  // ---- Step 3: write the keepsake ----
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
    } catch (err) {
      setError((err as Error).message);
      setStage("deck");
    }
  }

  async function download() {
    if (!cardRef.current) return;
    try {
      const url = await toPng(cardRef.current, { pixelRatio: 2, backgroundColor: "#fbf5ec" });
      const a = document.createElement("a");
      a.href = url;
      a.download = `porch-story-${profile.elderName.replace(/\s+/g, "-").toLowerCase()}.png`;
      a.click();
    } catch {
      setError("Couldn't make the image. Try Print instead.");
    }
  }

  // ================= SCREENS =================

  if (stage === "setup")
    return (
      <form onSubmit={makeDeck} className="rise mx-auto max-w-xl space-y-6 pt-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">Who are you visiting?</h1>
          <p className="mt-1 text-muted">
            A few details help the AI ask questions only <em>they</em> could answer.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-sm font-semibold">Your name</span>
            <input className="field" value={profile.teenName} onChange={set("teenName")} placeholder="Maya" required />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-semibold">Their name</span>
            <input className="field" value={profile.elderName} onChange={set("elderName")} placeholder="Grandpa Joe" required />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-semibold">They are your…</span>
          <select className="field" value={profile.relationship} onChange={set("relationship")}>
            <option value="grandparent">Grandparent</option>
            <option value="grandmother">Grandmother</option>
            <option value="grandfather">Grandfather</option>
            <option value="great-aunt or great-uncle">Great-aunt / great-uncle</option>
            <option value="neighbor">Neighbor</option>
            <option value="senior-center buddy">Senior-center buddy (volunteering)</option>
            <option value="family friend">Family friend</option>
          </select>
        </label>

        <div className="space-y-4 rounded-3xl border border-line bg-paper/60 p-5">
          <p className="text-sm font-semibold text-muted">Optional, but makes the cards way better</p>
          <label className="block space-y-1">
            <span className="text-sm font-semibold">Where did they grow up?</span>
            <input className="field" value={profile.grewUp} onChange={set("grewUp")} placeholder="A farm outside Lagos" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-semibold">Around when?</span>
              <input className="field" value={profile.era} onChange={set("era")} placeholder="The 1960s" />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-semibold">Their language</span>
              <select className="field" value={profile.language} onChange={set("language")}>
                {Object.keys(LANGUAGES).map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-sm font-semibold">What work did they do?</span>
            <input className="field" value={profile.work} onChange={set("work")} placeholder="Bus driver, then a tailor" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-semibold">What do they love?</span>
            <input className="field" value={profile.loves} onChange={set("loves")} placeholder="Jazz, cricket, their tomato plants" />
          </label>
        </div>

        {error && <p className="text-sm text-clay-dark">{error}</p>}
        <button className="btn btn-primary w-full text-lg">Make our question cards →</button>
      </form>
    );

  if (stage === "loading" || stage === "writing")
    return (
      <div className="grid min-h-[60vh] place-items-center text-center">
        <div className="space-y-4">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-line border-t-clay" />
          <p className="font-serif text-2xl">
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

  if (stage === "story" && story)
    return (
      <div className="rise mx-auto max-w-xl space-y-6 pt-4">
        <div className="no-print text-center">
          <p className="text-sm font-semibold tracking-widest text-sage uppercase">Saved to your Story Shelf</p>
          <h1 className="font-serif text-3xl font-semibold">Your keepsake</h1>
        </div>
        <StoryCard ref={cardRef} {...story} />
        {error && <p className="text-sm text-clay-dark">{error}</p>}
        <div className="no-print grid gap-3 sm:grid-cols-3">
          <button onClick={download} className="btn btn-primary">
            ⬇ Save image
          </button>
          <button onClick={() => window.print()} className="btn btn-ghost">
            🖨 Print
          </button>
          <Link href="/shelf" className="btn btn-ghost">
            Story Shelf
          </Link>
        </div>
        <p className="no-print text-center text-sm text-muted">
          Send it to {story.elderName}, or print it and leave it on the fridge.{" "}
          <button className="underline" onClick={() => { setStage("setup"); setStory(null); }}>
            Start another visit
          </button>
        </p>
      </div>
    );

  // ---- Deck screen ----
  const prevAsker = i > 0 ? cards[i - 1]?.asker : "teen";
  const passPhone = card && card.asker !== prevAsker;

  return (
    <div className="mx-auto max-w-xl space-y-5 pt-2">
      {/* progress */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">
          Card {i + 1} of {cards.length} · {answeredCount} answered
        </p>
        <div className="flex gap-1">
          {cards.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              aria-label={`Go to card ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all ${
                idx === i ? "w-6 bg-clay" : answers[idx]?.text?.trim() ? "w-2.5 bg-sage" : "w-2.5 bg-line"
              }`}
            />
          ))}
        </div>
      </div>

      {usedBackup && (
        <p className="rounded-2xl bg-honey/15 p-3 text-sm">
          The AI couldn&rsquo;t be reached ({error}), so here are starter cards. Follow-ups and the story need
          the AI.
        </p>
      )}

      {passPhone && (
        <div className="rise rounded-2xl bg-ink px-4 py-3 text-center text-white">
          🤲 Pass the phone to <strong>{askerName}</strong>
        </div>
      )}

      {/* the card */}
      <div key={i} className="rise card-shadow space-y-4 rounded-3xl bg-paper p-6">
        <div className="flex items-center justify-between">
          <ThemeChip theme={card.theme} />
          <span className="text-xs text-muted">
            {askerName} asks {answererName}
          </span>
        </div>
        <p className="font-serif text-2xl leading-snug md:text-3xl">{card.question}</p>
        {card.translated && <p className="font-serif text-lg text-muted italic">{card.translated}</p>}
        <p className="text-sm text-sage">💡 {card.tip}</p>
      </div>

      {/* answer */}
      <div className="space-y-3 rounded-3xl border border-line bg-paper/60 p-5">
        <p className="text-sm font-semibold">{answererName}&rsquo;s answer</p>
        <MicButton
          key={`${i}-${micLang}`}
          lang={micLang}
          onText={(t) => setAnswers((a) => ({ ...a, [i]: { ...a[i], text: ((a[i]?.text ?? "") + " " + t).trim() } }))}
        />
        <textarea
          className="field min-h-28"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="…or type what they said"
        />
        <button
          onClick={getFollowups}
          disabled={!answer.trim() || answers[i]?.asking}
          className="btn btn-ghost w-full"
        >
          {answers[i]?.asking ? "Listening closely…" : "✨ What could I ask next?"}
        </button>

        {answers[i]?.followup && (
          <div className="rise space-y-2">
            <p className="text-sm text-muted italic">{answers[i].followup!.reflection}</p>
            {answers[i].followup!.followups.map((f) => (
              <button
                key={f}
                onClick={() => askNext(f)}
                className="block w-full rounded-2xl bg-sage/10 px-4 py-3 text-left hover:bg-sage/20"
              >
                <span className="text-sage">→</span> {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && !usedBackup && <p className="text-sm text-clay-dark">{error}</p>}

      {/* nav */}
      <div className="flex gap-3">
        <button onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} className="btn btn-ghost">
          ←
        </button>
        {i < cards.length - 1 ? (
          <button onClick={() => setI(i + 1)} className="btn btn-primary flex-1">
            {answer.trim() ? "Next card →" : "Skip →"}
          </button>
        ) : (
          <button onClick={finish} disabled={!answeredCount} className="btn btn-primary flex-1">
            Make our story ✦
          </button>
        )}
      </div>
      {i < cards.length - 1 && answeredCount > 0 && (
        <button onClick={finish} className="w-full text-center text-sm text-muted underline">
          Done talking? Make our story now
        </button>
      )}
    </div>
  );
}
