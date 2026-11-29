import type { Card, Profile } from "./schemas";

// Backup deck used only if the AI can't be reached, so a visit never gets stuck.
export function starterDeck(p: Profile): Card[] {
  const e = p.elderName;
  const t = p.teenName;
  const c = (theme: Card["theme"], asker: Card["asker"], question: string, tip: string): Card => ({
    theme,
    asker,
    question,
    translated: "",
    tip,
  });
  return [
    c("Childhood", "teen", `${e}, what did your street sound like on a summer evening when you were my age?`, "Close your eyes while they describe it."),
    c("Firsts", "teen", `What was the first thing you ever bought with your own money?`, "Ask how much it cost."),
    c("Hard times", "teen", `Was there a time things felt really hard, and what got you through?`, "Just listen. No need to fix anything."),
    c("Your turn", "elder", `${t}, what is something about being a teenager now that I would never guess?`, "Be honest, they really want to know."),
    c("Wisdom", "teen", `What do you know now that you wish someone told you at 15?`, "Write down the best line."),
    c("Teach me", "teen", `Can you teach me something right now: a song, a saying, or a trick with your hands?`, "Try it yourself, even if you mess up."),
    c("Childhood", "teen", `Who was your best friend growing up, and what trouble did you get into together?`, "Ask what happened to them."),
    c("Your turn", "elder", `${t}, what are you proud of this year that nobody really noticed?`, "Take your time answering."),
  ];
}
