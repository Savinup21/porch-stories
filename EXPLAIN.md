# How Porch Stories works (plain-English guide)

Read this before judging or the video, so you can answer "how does it work?"

## The big picture
```
Your phone (browser)                    Our server (Next.js API routes)          OpenAI
──────────────────────                  ───────────────────────────────          ──────
Setup form  ── profile ──────────────▶  /api/deck      ── prompt + schema ──▶   gpt-5-mini
Card screen ◀── 8 cards (JSON) ───────                 ◀── JSON ──────────────
Mic → text  ── question + answer ────▶  /api/followup  ──────────────────────▶
            ◀── 2 follow-ups ─────────
Finish      ── all answers ──────────▶  /api/story     ──────────────────────▶
Keepsake    ◀── title, quote, story ──
Story Shelf (saved in localStorage on the phone)
```
The OpenAI key lives **only on the server** (in `.env.local` or Vercel settings), never in the browser. That's why the browser calls our own `/api/...` routes instead of calling OpenAI directly.

## File by file
| File | What it does |
|---|---|
| `app/page.tsx` | The landing page: the problem, how it works, and the start buttons. |
| `app/visit/Visit.tsx` | **The main app.** One component with 5 "stages": `setup` → `loading` → `deck` → `writing` → `story`. `useState` remembers the profile, cards, answers and story. |
| `app/visit/page.tsx` | Reads `?demo=1` from the URL and passes `demo` to Visit, which fills in the sample family (Maya & Lola Rosa). |
| `app/api/deck/route.ts` | Builds a prompt from the profile and asks OpenAI for exactly 8 cards. |
| `app/api/followup/route.ts` | Sends one question + answer and gets 2 follow-up questions + one kind "reflection". |
| `app/api/story/route.ts` | Sends the whole conversation and gets the keepsake: title, quote, story, what you share, next-visit idea. |
| `lib/schemas.ts` | **Zod schemas**: the exact shape of a card, a follow-up and a story. The AI SDK sends this shape to OpenAI and checks the answer matches. This is why we get clean data instead of random text. |
| `lib/ai.ts` | Picks the model and holds the **safety prompt** used by every route (warm tone, no medical advice, gentle about grief, don't invent facts). |
| `lib/fallback.ts` | 8 starter cards used only if the AI is down, so a visit never gets stuck. |
| `lib/storage.ts` | Saves and loads the Story Shelf in `localStorage` (the browser's small built-in storage). |
| `components/MicButton.tsx` | Uses the browser's **Web Speech API** for speech-to-text. When the teen asks, it listens in the elder's language (e.g. `fil-PH` for Tagalog). |
| `components/StoryCard.tsx` | The keepsake design. `html-to-image` turns it into a PNG for "Save image". |
| Swipe cards (in `Visit.tsx`) | Uses the **Motion** library. `drag="x"` makes the card follow your finger. `dragElastic` makes it stretch and resist at the first and last card. When you let go, `project()` uses the flick's speed to guess where the card *would* land, so a quick small flick still changes the card. Cards leave and arrive in the same direction you swiped. |
| `app/globals.css` | Design tokens (colors) for light and dark mode, the frosted-glass header (`backdrop-filter: blur`), iOS-style grouped forms, and accessibility settings (reduced motion, reduced transparency, more contrast). |
| `components/TextSizeToggle.tsx` | The A+ button: adds a `big` class to the page so all text gets larger. |

## Key ideas to explain to judges
- **Structured output:** instead of "write me some questions", we give the AI a schema (`theme`, `asker`, `question`, `translated`, `tip`). The UI can then color-code themes and know who should hold the phone.
- **Two-way design:** the `asker` field is `teen` or `elder`. When it changes between cards, the app shows "Pass the phone to ___". That makes it mutual support, not an interview.
- **Follow-ups make you a better listener:** the AI has to pick a *specific detail* from the answer, which teaches the teen how to ask good follow-up questions.
- **Privacy by design:** no accounts and no database. Stories stay on the device.
- **Safety:** one shared system prompt for every call.

## What I learned (fill in with your own words)
- How a frontend talks to a backend API route, and why API keys must stay on the server.
- How to prompt an AI with a schema to get reliable JSON.
- How browser speech recognition works, and that it only works in some browsers (so I added typing as a backup).
- Designing for two very different users at once (a 15-year-old and an 80-year-old): big text, big buttons, simple words.
- *Add: what surprised you when you tested it with a real person.*

## Possible judge questions
- **Why not just use ChatGPT?** ChatGPT gives generic questions on a screen for one person. This is built for two people in the same room: personal cards, turn-taking, live follow-ups from what was actually said, and a keepsake at the end.
- **What if the AI says something wrong?** It only gets the facts you typed, and the prompt says never to invent facts. The story is clearly a keepsake draft.
- **What does it cost?** `gpt-5-mini` costs a fraction of a cent per visit.
