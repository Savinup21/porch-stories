import { z } from "zod";

// What the teen tells us before the visit starts.
export const ProfileSchema = z.object({
  teenName: z.string().trim().min(1).max(40),
  elderName: z.string().trim().min(1).max(40),
  relationship: z.string().trim().min(1).max(40),
  grewUp: z.string().max(120).optional().default(""),
  era: z.string().max(40).optional().default(""),
  work: z.string().max(120).optional().default(""),
  loves: z.string().max(200).optional().default(""),
  language: z.string().max(30).optional().default("English"),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const THEMES = ["Childhood", "Firsts", "Hard times", "Wisdom", "Teach me", "Your turn"] as const;

// One question card. "Your turn" cards are asked BY the elder TO the teen.
export const CardSchema = z.object({
  theme: z.enum(THEMES),
  asker: z.enum(["teen", "elder"]).describe("Who reads this card out loud"),
  question: z.string().describe("The question, in English, warm and specific"),
  translated: z
    .string()
    .describe("Same question translated into the elder's language, or empty string if English"),
  tip: z.string().describe("A short listening tip for the person asking, max 12 words"),
});
export type Card = z.infer<typeof CardSchema>;

export const DeckSchema = z.object({ cards: z.array(CardSchema).length(8) });

export const FollowupSchema = z.object({
  followups: z.array(z.string()).length(2).describe("Two gentle follow-up questions"),
  reflection: z.string().describe("One short warm sentence noticing something specific in the answer"),
});
export type Followup = z.infer<typeof FollowupSchema>;

// One answered card in a visit.
export const MomentSchema = z.object({
  question: z.string().max(400),
  asker: z.enum(["teen", "elder"]),
  answer: z.string().max(4000),
});
export type Moment = z.infer<typeof MomentSchema>;

export const StorySchema = z.object({
  title: z.string().describe("Short poetic title, max 8 words"),
  quote: z.string().describe("The single best line the elder said, quoted close to verbatim"),
  story: z
    .string()
    .describe("A ~150 word story of the visit in third person, warm and specific, no exaggeration"),
  common: z.array(z.string()).min(1).max(3).describe("Things the two people have in common, short phrases"),
  nextVisit: z.string().describe("One concrete, simple idea for the next time they meet"),
});
export type Story = z.infer<typeof StorySchema>;
