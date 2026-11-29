"use client";

import { useEffect, useSyncExternalStore } from "react";

// Big-text mode so older eyes can read the cards. Remembered on this device.
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const isBig = () => document.documentElement.classList.contains("big");

export default function TextSizeToggle() {
  const big = useSyncExternalStore(subscribe, isBig, () => false);

  // On first load, restore the saved choice.
  useEffect(() => {
    try {
      if (localStorage.getItem("porch-big") === "1") apply(true);
    } catch {}
  }, []);

  function apply(next: boolean) {
    document.documentElement.classList.toggle("big", next);
    try {
      localStorage.setItem("porch-big", next ? "1" : "0");
    } catch {}
    listeners.forEach((fn) => fn());
  }

  return (
    <button
      onClick={() => apply(!big)}
      aria-pressed={big}
      className={`pressable grid h-9 min-w-9 place-items-center rounded-full px-2 font-semibold ${
        big ? "bg-ink text-cream" : "bg-ink/5"
      }`}
      title="Make text bigger"
    >
      {big ? "A−" : "A+"} <span className="sr-only">Large text</span>
    </button>
  );
}
