import { generateText, Output } from "ai";
import { z } from "zod";
import { MomentSchema, StorySchema } from "@/lib/schemas";
import { aiErrorResponse, model, providerOptions, SAFETY } from "@/lib/ai";

export const maxDuration = 60;

const Body = z.object({
  teenName: z.string().max(40),
  elderName: z.string().max(40),
  relationship: z.string().max(40),
  moments: z.array(MomentSchema).min(1).max(30),
});

// Turns the whole visit into a keepsake story card.
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Answer at least one card first." }, { status: 400 });
  const { teenName, elderName, relationship, moments } = parsed.data;

  const transcript = moments
    .map((m) => {
      const q = m.asker === "teen" ? teenName : elderName;
      const a = m.asker === "teen" ? elderName : teenName;
      return `${q} asked: ${m.question}\n${a} said: ${m.answer}`;
    })
    .join("\n\n");

  try {
    const { output } = await generateText({
      model,
      providerOptions,
      instructions: SAFETY,
      output: Output.object({ schema: StorySchema }),
      prompt: `${teenName} visited ${elderName} (their ${relationship}). Here is what they talked about:

${transcript}

Write a keepsake story card about this visit. Use ONLY details from the conversation. The story should make both of them feel seen.`,
    });
    return Response.json(output);
  } catch (err) {
    return aiErrorResponse(err);
  }
}
