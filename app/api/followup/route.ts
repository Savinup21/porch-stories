import { generateText, Output } from "ai";
import { z } from "zod";
import { FollowupSchema, MomentSchema } from "@/lib/schemas";
import { aiErrorResponse, model, providerOptions, SAFETY } from "@/lib/ai";

export const maxDuration = 60;

const Body = MomentSchema.extend({ teenName: z.string().max(40), elderName: z.string().max(40) });

// Listens to one answer and suggests two gentle follow-up questions.
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success || !parsed.data.answer.trim())
    return Response.json({ error: "Say or type an answer first." }, { status: 400 });
  const m = parsed.data;
  const answerer = m.asker === "teen" ? m.elderName : m.teenName;
  const asker = m.asker === "teen" ? m.teenName : m.elderName;

  try {
    const { output } = await generateText({
      model,
      providerOptions,
      instructions: SAFETY,
      output: Output.object({ schema: FollowupSchema }),
      prompt: `${asker} asked ${answerer}: "${m.question}"
${answerer} answered: """${m.answer}"""

Write 2 short follow-up questions ${asker} could ask next. Each must pick up a specific detail from the answer (a name, place, feeling, object). Under 20 words each.
Also write a one-sentence "reflection" noticing something specific and kind about the answer.`,
    });
    return Response.json(output);
  } catch (err) {
    return aiErrorResponse(err);
  }
}
