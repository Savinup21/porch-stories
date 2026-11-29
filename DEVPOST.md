# Devpost submission text (copy-paste)

**Project name:** Porch Stories

**Tagline:** Turn a visit with Grandma, or the neighbor next door, into a real conversation and a story you both keep.

---

## Inspiration
*(Make this personal, 2–3 sentences. Example to rewrite:)* When I visit my grandparent, we usually run out of things to say after "How's school?" I realized I didn't know where they grew up, what their first job was, or what song their mother sang to them, and one day it will be too late to ask. Meanwhile, about 1 in 3 older adults say they feel lonely, and teens report even more loneliness. Two lonely groups, often in the same family, sitting in the same room.

## What it does
Porch Stories is a mobile web app that two people use together on one phone:
- **Personal question cards:** you enter a few facts (where they grew up, their old job, what they love) and AI writes 8 cards only *they* could answer, in themes like Childhood, Firsts, Hard times, Wisdom and **Teach me** (they teach you a song, a recipe step, a phrase).
- **It goes both ways:** "Your turn" cards flip the conversation so the elder asks the teen. The app says when to *pass the phone*.
- **Bilingual:** cards also appear in the elder's language (Tagalog, Spanish, Hindi, Vietnamese and more), and the mic listens in that language.
- **Listen better:** speak the answer and AI picks up a specific detail to suggest two gentle follow-up questions. Tap one and it becomes the next card.
- **Keepsake:** at the end, AI writes a story card with their best quote, a short story, *what you two share*, and an idea for next time. Save it as an image, print it for the fridge, or keep it on your Story Shelf.
- **Keep the connection going:** send the keepsake to them in one tap (WhatsApp, Messages), and add the next visit to your calendar.
- **Read aloud** on every card in English or their language, a large-text mode, and **printable cards** for senior-center volunteers or visits without a phone.
- A **How it works** page that explains what the AI does and doesn't do (it never replaces the conversation, never invents facts, and keeps stories on your device).

## How we built it
Next.js 16 + React + TypeScript + Tailwind CSS. Three API routes use the Vercel AI SDK with OpenAI `gpt-5-mini` and **structured output (Zod schemas)**, so the AI returns clean cards and stories that the interface can color-code and lay out. Spoken answers are recorded in the browser and transcribed by OpenAI `gpt-4o-transcribe` in any language, then pasted into the answer box. Keepsakes export with html-to-image. The interface follows Apple's design ideas from WWDC's "Designing Fluid Interfaces": question cards you swipe with your finger, using springs and momentum (Motion library); a frosted-glass header; iOS-style grouped forms; automatic dark mode; and respect for reduced-motion and contrast settings, because many grandparents use those settings. Stories are saved in localStorage (no accounts, no database, private by design). Deployed on Vercel.

## Challenges we ran into
- Getting the AI to ask *specific* questions instead of generic "what was your favorite...". I solved it with prompt rules (use their town, job and hobby; ask for a smell, a sound, a moment) and a schema.
- Designing for a teen and an 80-year-old at the same time: big tap targets, a text-size button, simple words.
- The browser's built-in speech recognition only worked in some browsers, so I switched to recording audio and transcribing it with OpenAI. Now it works on iPhones too, in any language.
- The keepsake image first exported as a black box because of a texture effect the image library couldn't handle. I found the cause and rebuilt the paper effect with plain gradients.
- Making it feel two-way, not like an interview. That led to the "Your turn" cards and the pass-the-phone prompt.

## Accomplishments that we're proud of
*(Add your real test here, e.g. "I tested it with my grandmother and learned ___ for the first time.")* The whole flow works end to end on a phone, in more than one language, and the keepsake looks like something you'd actually keep.

## What we learned
How frontends call backend API routes and why API keys must stay on the server; prompting with schemas for reliable JSON; browser speech APIs; designing for accessibility across generations.

## What's next for Porch Stories
- Shared "family room" so cousins far away can add visits to one shelf
- Save short audio clips of the elder's voice with each story
- A volunteer kit for senior centers and school service clubs (printed decks + QR code)

## Built with
nextjs, react, typescript, tailwindcss, vercel-ai-sdk, openai, zod, motion, openai-whisper-transcription, mediarecorder-api, html-to-image, vercel

## AI-use disclosure
- **In the product:** OpenAI `gpt-4o-transcribe` turns spoken answers into text. OpenAI `gpt-5-mini` (via the Vercel AI SDK) generates the question cards and translations, the follow-up questions, and the keepsake story. A shared safety prompt keeps it respectful, gentle with grief, free of medical/financial advice, and limited to facts people actually said.
- **During development:** I used Claude Code (Anthropic) as an AI coding assistant to brainstorm and compare ideas, scaffold the app, write much of the code, debug build/lint errors, test the flow in a browser, and draft the README. For the Apple-style UI, Claude used the open-source "apple-design" agent skill (Emil Kowalski). I picked the idea and features, tested it with real people, and can explain how each part works.

## Links
- Live demo: https://porch-stories.vercel.app
- GitHub: https://github.com/Savinup21/porch-stories
- Video: <YOUTUBE URL>
