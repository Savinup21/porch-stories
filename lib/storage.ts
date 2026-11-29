import type { Moment, Story } from "./schemas";

// A finished visit saved on the Story Shelf (only in this browser).
export type SavedStory = Story & {
  id: string;
  date: string;
  teenName: string;
  elderName: string;
  relationship: string;
  moments: Moment[];
};

const KEY = "porch-shelf";

export function loadShelf(): SavedStory[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedStory[]) : [];
  } catch {
    return [];
  }
}

// Lets React components re-render when the shelf changes.
const listeners = new Set<() => void>();
export function subscribeShelf(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function shelfSnapshot(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function write(list: SavedStory[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
  listeners.forEach((fn) => fn());
}

export function saveToShelf(story: SavedStory) {
  write([story, ...loadShelf().filter((s) => s.id !== story.id)]);
}

export function removeFromShelf(id: string) {
  write(loadShelf().filter((s) => s.id !== id));
}
