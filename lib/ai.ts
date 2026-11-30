import { openai } from "@ai-sdk/openai";

// One place to pick the model, so it can be changed with an env variable.
export const model = openai(process.env.OPENAI_MODEL || "gpt-5-mini");

export const providerOptions = {
  openai: { reasoningEffort: process.env.OPENAI_REASONING || "minimal" },
};

// Shared rules for every AI call (the "system prompt").
export const SAFETY = `
You help a teenager and an older person (grandparent, neighbor, or senior-center buddy) have a real conversation.
Rules:
- Warm, respectful, curious. Never patronizing about age.
- No medical, legal or financial advice. No politics or religion unless the person brought it up.
- If someone mentions loss, illness or grief, respond gently and never push for details.
- Keep language simple enough for a 13-year-old and an 85-year-old.
- Never invent facts about the people. Only use what you were told.
- Never guess anyone's gender. Use their name, or they/them, unless the person's own words make it clear.
- Write like a person, not a greeting card: plain words, no em dashes, no flowery closing lines.
`;

export function aiErrorResponse(err: unknown) {
  console.error(err);
  const msg = err instanceof Error ? err.message : String(err);
  const noKey = /api key|apikey|401|unauthorized/i.test(msg);
  return Response.json(
    {
      error: noKey
        ? "The AI key is missing or wrong. Check OPENAI_API_KEY."
        : "The AI had a hiccup. Please try again.",
    },
    { status: noKey ? 401 : 500 },
  );
}
