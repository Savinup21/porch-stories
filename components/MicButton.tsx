"use client";

import { useEffect, useRef, useState } from "react";

// Records the answer with the microphone, sends it to /api/transcribe (OpenAI),
// and hands back the text so it can be pasted into the answer box.
// Works in every modern browser, including iPhone Safari.
type Props = { onText: (text: string) => void };
type State = "idle" | "recording" | "transcribing";

const MAX_SECONDS = 180;

function pickMimeType() {
  const options = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return options.find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.(t)) ?? "";
}

export default function MicButton({ onText }: Props) {
  const [state, setState] = useState<State>("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTextRef = useRef(onText);
  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  // Stop the mic if the card changes or the page closes.
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      const r = recRef.current;
      if (r && r.state !== "inactive") {
        r.onstop = null;
        r.stop();
        r.stream.getTracks().forEach((t) => t.stop());
      }
    },
    [],
  );

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser can't record audio. Please type the answer.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickMimeType();
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        send(new Blob(chunks.current, { type: rec.mimeType || "audio/webm" }));
      };
      rec.start();
      recRef.current = rec;
      setSeconds(0);
      setState("recording");
      timer.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_SECONDS) stop();
          return s + 1;
        });
      }, 1000);
    } catch {
      setError("Microphone blocked. Allow mic access in your browser, or type the answer.");
    }
  }

  function stop() {
    if (timer.current) clearInterval(timer.current);
    const r = recRef.current;
    if (r && r.state !== "inactive") r.stop();
  }

  async function send(blob: Blob) {
    if (blob.size < 1200) {
      setState("idle");
      setError("That was very short. Hold on a bit longer and try again.");
      return;
    }
    setState("transcribing");
    try {
      const ext = blob.type.includes("mp4") ? "mp4" : blob.type.includes("ogg") ? "ogg" : "webm";
      const form = new FormData();
      form.append("audio", new File([blob], `answer.${ext}`, { type: blob.type }));
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't turn that into text.");
      if (data.text) onTextRef.current(data.text);
      else setError("I couldn't hear any words. Try again a little closer to the phone.");
    } catch (err) {
      setError((err as Error).message);
    }
    setState("idle");
  }

  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={state === "recording" ? stop : start}
          disabled={state === "transcribing"}
          aria-pressed={state === "recording"}
          aria-label={state === "recording" ? "Stop recording" : "Record the answer"}
          className={`grid h-16 w-16 shrink-0 place-items-center rounded-full text-white transition active:scale-95 ${
            state === "recording" ? "recording bg-clay" : state === "transcribing" ? "bg-ink/40" : "bg-ink"
          }`}
        >
          {state === "recording" ? (
            <span className="block h-5 w-5 rounded-[5px] bg-white" />
          ) : state === "transcribing" ? (
            <span className="block h-6 w-6 animate-spin rounded-full border-[3px] border-white/40 border-t-white" />
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" />
            </svg>
          )}
        </button>
        <div className="text-sm">
          {state === "recording" ? (
            <p>
              <span className="font-semibold text-clay tabular-nums">
                ● {mm}:{ss}
              </span>{" "}
              <span className="text-muted">Listening… tap to stop</span>
            </p>
          ) : state === "transcribing" ? (
            <p className="text-muted">Writing down what they said…</p>
          ) : (
            <p className="text-muted">Tap to record. The words appear in the box below, in any language.</p>
          )}
        </div>
      </div>
      {error && <p className="text-sm text-clay">{error}</p>}
    </div>
  );
}
