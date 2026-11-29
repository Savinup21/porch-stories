# ☼ Porch Stories

**Turn a visit with a grandparent or older neighbor into a real two-way conversation, and a story you both keep.**

**Live demo: https://porch-stories.vercel.app** (try the demo family: https://porch-stories.vercel.app/visit?demo=1)

Built for the **CSC Winter Sparkathon 2026** (theme: technology that brings people together).

| Home | Question cards + live follow-ups | Keepsake |
|---|---|---|
| ![Home](docs/home.png) | ![Cards](docs/cards.png) | ![Keepsake](docs/keepsake.png) |

## The problem
- About 1 in 3 older adults in the U.S. say they feel lonely (University of Michigan National Poll on Healthy Aging).
- The U.S. Surgeon General called loneliness an epidemic, and young people report it the most.
- These two lonely groups often live in the same family or on the same street. But when teens visit, the talk is usually *"How's school?" / "Fine."* The stories never come out, and they're lost when the person is gone.

## What it does
1. **Tell us a little.** Their name, where they grew up, their old job, what they love, and their language.
2. **Personal question cards.** AI writes 8 cards only *this* person could answer (about their town, their job, their hobby), in themes like Childhood, Firsts, Hard times, Wisdom and **Teach me** (they teach you a song, a recipe step, a phrase).
3. **It goes both ways.** Two **"Your turn"** cards flip the conversation: the elder asks the teen. The app tells you when to *pass the phone*.
4. **Bilingual.** If the elder speaks Tagalog, Spanish, Hindi and more, each card also appears in their language, and the mic listens in their language.
5. **Really listen.** Tap the mic and speak the answer in any language. It's transcribed and pasted into the answer box, where you can edit it, or you can just type. The AI picks up a specific detail and suggests two gentle follow-up questions. Tap one and it becomes the next card.
6. **Keepsake story.** At the end, AI writes a story card with the best quote, a short story of the visit, *what you two share*, and an idea for the next visit. Save it as an image, print it, or find it later on the **Story Shelf**.

7. **Keep it going.** Send the keepsake straight to them through the phone's share sheet (WhatsApp, Messages, etc.), and add the next visit to your calendar with one tap.

Other touches: a **Skip** button for details you don't know, **read aloud** on every card (in English or the elder's language), **printable cards** for visits without a phone (senior centers, volunteers), a large-text button, a **How it works** page explaining what the AI does and doesn't do, starter cards if the AI is unreachable, and a demo family (`/visit?demo=1`).

## How to run it
You need Node.js 22+ and an OpenAI API key.

```bash
git clone <this repo>
cd porch-stories
npm install
echo "OPENAI_API_KEY=sk-..." > .env.local
npm run dev
```
Open http://localhost:3000.

Optional env vars: `OPENAI_MODEL` (default `gpt-5-mini`) and `OPENAI_REASONING` (default `minimal`).

## How it's built
- **Next.js 16** (React, TypeScript) + **Tailwind CSS**
- **Vercel AI SDK 7** + **OpenAI** (`gpt-5-mini`): three API routes (`/api/deck`, `/api/followup`, `/api/story`) use **structured output with Zod schemas**, so the AI always returns clean cards and stories, never a wall of text.
- **OpenAI `gpt-4o-transcribe`** for speech-to-text (`/api/transcribe`): the browser records with MediaRecorder, and the text is pasted into the answer box. Works on iPhone, Android and desktop, and in any language
- **html-to-image** to save the keepsake as a PNG
- **Motion** (spring animations): Apple-style interaction design based on Apple's WWDC "Designing Fluid Interfaces" ideas. Question cards follow your finger 1:1, resist at the edges, and decide where a flick lands from its speed. Springs have no bounce by default. There's a frosted-glass header, iOS-style grouped forms, the system fonts (SF Pro / New York), automatic dark mode, and support for the reduced-motion, reduced-transparency and higher-contrast accessibility settings
- **localStorage** for the Story Shelf. No accounts and no database, so stories stay on the device.

## AI-use disclosure
- **In the app:** OpenAI's `gpt-4o-transcribe` turns spoken answers into text. OpenAI's `gpt-5-mini` (through the Vercel AI SDK) writes the question cards and translations, suggests follow-up questions, and writes the keepsake story. A shared safety prompt (`lib/ai.ts`) keeps it warm, avoids medical/legal/financial advice, treats grief gently, and uses only facts the people actually said.
- **While building:** I used **Claude Code (Anthropic Claude)** as a coding assistant. It helped me compare project ideas, scaffold the Next.js app, write most of the code, fix lint and build errors, test the flow in a browser, and draft this README. For the UI polish, Claude used the open-source `apple-design` agent skill (by Emil Kowalski), which summarizes Apple's interface and motion guidelines for the web. I chose the idea and the features, tested it, wrote the prompts' goals, and can explain how every part works (see [EXPLAIN.md](EXPLAIN.md)).

## Privacy
Stories are saved only in your browser. The answers you choose to send go to OpenAI to make follow-ups and the story. Nothing else is stored.

## What's next
- A "family room" link so cousins in other cities can add their own visits to one shared shelf
- Record short audio clips of the elder's voice with the story
- A volunteer kit for senior centers and school service clubs: printed card decks + a QR code to the app
