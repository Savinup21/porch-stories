"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import StoryCard from "@/components/StoryCard";
import { removeFromShelf, shelfSnapshot, subscribeShelf, type SavedStory } from "@/lib/storage";

export default function Shelf() {
  // null on the server (no localStorage there), the saved list in the browser.
  const raw = useSyncExternalStore(subscribeShelf, shelfSnapshot, () => null);
  const stories = useMemo<SavedStory[] | null>(() => {
    if (raw === null) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }, [raw]);
  const [open, setOpen] = useState<string | null>(null);

  if (stories === null) return null;

  if (!stories.length)
    return (
      <div className="grid min-h-[50vh] place-items-center text-center">
        <div className="space-y-4">
          <h1 className="display text-[2.2rem]">Your Story Shelf is empty</h1>
          <p className="text-muted">Every visit you finish becomes a story here.</p>
          <Link href="/visit" className="btn btn-primary">
            Start a visit →
          </Link>
        </div>
      </div>
    );

  return (
    <div className="space-y-6 pt-6">
      <h1 className="display text-[2.2rem]">Story Shelf</h1>
      <p className="text-muted">
        {stories.length} {stories.length === 1 ? "visit" : "visits"} remembered on this device.
      </p>
      <ul className="space-y-4">
        {stories.map((s) => (
          <li key={s.id}>
            {open === s.id ? (
              <div className="space-y-3">
                <StoryCard {...s} />
                <div className="flex gap-3">
                  <button className="btn btn-ghost" onClick={() => setOpen(null)}>
                    Close
                  </button>
                  <button
                    className="btn btn-ghost text-clay-dark"
                    onClick={() => {
                      if (!confirm("Delete this story from this device?")) return;
                      removeFromShelf(s.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setOpen(s.id)}
                className="pressable flex w-full items-center justify-between gap-4 rounded-[1.25rem] bg-paper p-5 text-left"
              >
                <div>
                  <p className="title text-xl">{s.title}</p>
                  <p className="text-sm text-muted">
                    {s.elderName} &amp; {s.teenName} · {s.date}
                  </p>
                </div>
                <span className="text-clay">→</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
