"use client";

import { useEffect, useRef, useState } from "react";

// The browser's built-in speech-to-text (Web Speech API). Works best in Chrome and Edge.
// We type it loosely because TypeScript doesn't ship types for it yet.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Props = {
  onText: (text: string) => void; // called with each finished chunk of speech
  lang?: string;
};

export default function MicButton({ onText, lang = "en-US" }: Props) {
  // This button only appears after the visit starts (in the browser), so window is available.
  const [supported] = useState(
    () => typeof window !== "undefined" && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition),
  );
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const recRef = useRef<any>(null);
  const onTextRef = useRef(onText);
  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;
    rec.onresult = (e: any) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) onTextRef.current(r[0].transcript.trim());
        else live += r[0].transcript;
      }
      setInterim(live);
    };
    rec.onend = () => {
      setListening(false);
      setInterim("");
    };
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    return () => rec.abort();
  }, [lang]);

  function toggle() {
    const rec = recRef.current;
    if (!rec) return;
    if (listening) {
      rec.stop();
    } else {
      try {
        rec.start();
        setListening(true);
      } catch {}
    }
  }

  if (!supported)
    return <p className="text-sm text-muted">Voice works in Chrome or Edge. You can type the answer instead.</p>;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={listening}
        className={`grid h-16 w-16 shrink-0 place-items-center rounded-full text-2xl text-white transition ${
          listening ? "recording bg-clay" : "bg-ink hover:bg-clay"
        }`}
        aria-label={listening ? "Stop listening" : "Start listening"}
      >
        {listening ? (
          <span className="block h-5 w-5 rounded-sm bg-white" />
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" />
          </svg>
        )}
      </button>
      <p className="text-sm text-muted">
        {listening ? (interim ? <em>&ldquo;{interim}&rdquo;</em> : "Listening… speak naturally.") : "Tap to record the answer"}
      </p>
    </div>
  );
}
