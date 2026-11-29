// Small browser helpers: read aloud, share, and calendar reminders.

// Reads text out loud with the browser's built-in voice (Web Speech API).
export function speak(text: string, lang = "en-US") {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 0.92; // a little slower, easier for older ears
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (voice) u.voice = voice;
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// Opens the phone's share sheet with the keepsake image (WhatsApp, Messages, email…).
// Returns false if sharing files isn't supported, so the caller can download instead.
export async function shareImage(dataUrl: string, fileName: string, text: string) {
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], fileName, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "Our Porch Story", text });
      return true;
    }
  } catch (err) {
    // User closing the share sheet is not an error.
    if ((err as Error)?.name === "AbortError") return true;
  }
  return false;
}

export function downloadDataUrl(dataUrl: string, fileName: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = fileName;
  a.click();
}

// Makes a calendar file (.ics) for the next visit, a week from today at 4pm.
export function downloadNextVisit(elderName: string, idea: string) {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(16, 0, 0, 0);
  const end = new Date(d.getTime() + 60 * 60 * 1000);
  const fmt = (x: Date) =>
    `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, "0")}${String(x.getDate()).padStart(2, "0")}T${String(
      x.getHours(),
    ).padStart(2, "0")}${String(x.getMinutes()).padStart(2, "0")}00`;
  const esc = (s: string) => s.replace(/[\\,;]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Porch Stories//EN",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@porchstories`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(d)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(`Visit ${elderName}`)}`,
    `DESCRIPTION:${esc(`Idea from our last Porch Story: ${idea}`)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(`Visit ${elderName} soon`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `visit-${elderName.replace(/\s+/g, "-").toLowerCase()}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
