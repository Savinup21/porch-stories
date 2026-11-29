const colors: Record<string, string> = {
  Childhood: "bg-honey/20 text-[#8a5a0b]",
  Firsts: "bg-clay/15 text-clay-dark",
  "Hard times": "bg-ink/10 text-ink",
  Wisdom: "bg-sage/15 text-sage",
  "Teach me": "bg-sky/15 text-sky",
  "Your turn": "bg-clay text-white",
};

export default function ThemeChip({ theme }: { theme: string }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[theme] ?? "bg-line"}`}>
      {theme === "Your turn" ? "↺ Your turn" : theme}
    </span>
  );
}
