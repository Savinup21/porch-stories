import { transcribe } from "ai";
import { openai } from "@ai-sdk/openai";
import { aiErrorResponse } from "@/lib/ai";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024; // Vercel request limit is 4.5 MB; ~3 minutes of compressed audio

// Turns a short voice recording into text. The language is detected automatically,
// so grandparents can answer in Tagalog, Spanish, Hindi… or English.
export async function POST(req: Request) {
  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("audio");
    if (f instanceof File) file = f;
  } catch {}
  if (!file || file.size === 0) return Response.json({ error: "No recording received." }, { status: 400 });
  if (file.size > MAX_BYTES)
    return Response.json({ error: "That recording is too long. Try under 3 minutes." }, { status: 413 });

  try {
    const result = await transcribe({
      model: openai.transcription(process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-transcribe"),
      audio: new Uint8Array(await file.arrayBuffer()),
      providerOptions: {
        openai: { prompt: "A teenager talking with their grandparent or an older neighbor about life stories." },
      },
    });
    return Response.json({ text: result.text.trim() });
  } catch (err) {
    return aiErrorResponse(err);
  }
}
