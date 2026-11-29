import { generateText, Output } from "ai";
import { DeckSchema, ProfileSchema } from "@/lib/schemas";
import { aiErrorResponse, model, providerOptions, SAFETY } from "@/lib/ai";

export const maxDuration = 60;

// Makes 8 personal question cards for this pair of people.
export async function POST(req: Request) {
  const parsed = ProfileSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Please fill in both names." }, { status: 400 });
  const p = parsed.data;

  try {
    const { output } = await generateText({
      model,
      providerOptions,
      instructions: SAFETY,
      output: Output.object({ schema: DeckSchema }),
      prompt: `Make a deck of exactly 8 conversation cards for ${p.teenName} (a teen) and ${p.elderName} (their ${p.relationship}).
What we know about ${p.elderName}: grew up in "${p.grewUp || "unknown"}", around "${p.era || "unknown"}", work: "${p.work || "unknown"}", loves: "${p.loves || "unknown"}".
${p.elderName}'s preferred language: ${p.language || "English"}.

Deck rules:
- Every question is ONE question, under 25 words, easy to read out loud.
- 6 cards have asker "teen". Use themes Childhood, Firsts, Hard times, Wisdom, Teach me (each at least once). Make them SPECIFIC to the facts above (mention the town, the job, the hobby). Avoid generic "what was your favorite..." questions; ask for a story, a smell, a sound, a moment.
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
