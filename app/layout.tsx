import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import TextSizeToggle from "@/components/TextSizeToggle";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Porch Stories",
  description:
    "Turn a visit with a grandparent or older neighbor into a real conversation, and a story you both keep.",
};

export const viewport: Viewport = { themeColor: "#fbf5ec" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="no-print mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2 font-serif text-xl font-semibold">
            <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-clay text-white">
              ☼
            </span>
            Porch Stories
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/shelf" className="rounded-full px-3 py-2 hover:bg-paper">
              Story Shelf
            </Link>
            <TextSizeToggle />
          </nav>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16">{children}</main>
        <footer className="no-print mx-auto w-full max-w-3xl px-4 pb-8 text-center text-xs text-muted">
          Stories stay on this device. Only the words you choose to send go to the AI to make cards and
          stories. Built for the CSC Winter Sparkathon.
        </footer>
      </body>
    </html>
  );
}
