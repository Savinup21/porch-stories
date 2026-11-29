import { generateText, Output } from "ai";
import { DeckSchema, ProfileSchema } from "@/lib/schemas";
import { aiErrorResponse, model, providerOptions, SAFETY } from "@/lib/ai";

export const maxDuration = 60;

// Makes 8 personal question cards for this pair of people.
export async function POST(req: Request) {
  const parsed = ProfileSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Please fill in both names." }, { status: 400 });
  const p = parsed.data;

  // Only mention the facts we actually have. Skipped fields are left out entirely.
  const facts = [
    p.grewUp.trim() && `grew up in ${p.grewUp.trim()}`,
    p.era.trim() && `grew up around ${p.era.trim()}`,
    p.work.trim() && `worked as / did: ${p.work.trim()}`,
    p.loves.trim() && `loves: ${p.loves.trim()}`,
  ].filter(Boolean);
  const about = facts.length
    ? `What we know about ${p.elderName}: ${facts.join("; ")}. Make the cards SPECIFIC to these facts (mention the place, the job, the hobby).`
    : `We don't know any details about ${p.elderName} yet. Do NOT guess or mention any place, job or hobby. Write open questions that invite a specific story, a smell, a sound or a moment, and help discover who they are.`;

  try {
    const { output } = await generateText({
      model,
      providerOptions,
      instructions: SAFETY,
      output: Output.object({ schema: DeckSchema }),
      prompt: `Make a deck of exactly 8 conversation cards for ${p.teenName} (a teen) and ${p.elderName} (their ${p.relationship}).
${about}
${p.elderName}'s preferred language: ${p.language || "English"}.

Deck rules:
- Every question is ONE question, under 25 words, easy to read out loud.
- 6 cards have asker "teen". Use themes Childhood, Firsts, Hard times, Wisdom, Teach me (each at least once). Never write the words "unknown" or placeholders. Avoid generic "what was your favorite..." questions; ask for a story, a smell, a sound, a moment.
- At least one "Teach me" card asks ${p.elderName} to teach a small real skill on the spot (a song, a recipe step, a card trick, a phrase in their language).
- 2 cards have theme "Your turn" and asker "elder": ${p.elderName} asks ${p.teenName} something real about being a teen today, so the conversation goes both ways.
- Put the "Your turn" cards at positions 4 and 8.
- "translated": if the language is not English, translate the question into that language; otherwise use an empty string.`,
    });
    return Response.json(output);
  } catch (err) {
    return aiErrorResponse(err);
  }
}
