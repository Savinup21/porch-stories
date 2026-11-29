import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import TextSizeToggle from "@/components/TextSizeToggle";
import "./globals.css";

// Fallback fonts for devices without Apple's system fonts (SF Pro / New York).
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
// Handwriting, only for the signatures on the keepsake
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Porch Stories",
  description:
    "Turn a visit with a grandparent or older neighbor into a real conversation, and a story you both keep.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe7" },
    { media: "(prefers-color-scheme: dark)", color: "#141211" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${caveat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="glass no-print sticky top-0 z-30">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3">
            <Link href="/" className="pressable flex items-center gap-2 text-[1.05rem] font-semibold tracking-tight">
              <span aria-hidden className="grid h-8 w-8 place-items-center rounded-[0.6rem] bg-clay text-white">
                ☼
              </span>
              Porch Stories
            </Link>
            <nav className="flex items-center gap-0.5 text-sm">
              <Link href="/how" className="pressable rounded-full px-2.5 py-2 font-medium text-muted">
                How
              </Link>
              <Link href="/shelf" className="pressable rounded-full px-2.5 py-2 font-medium text-clay">
                Shelf
              </Link>
              <TextSizeToggle />
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-2 pb-16">{children}</main>
        <footer className="no-print mx-auto w-full max-w-3xl px-4 pb-8 text-center text-xs text-muted">
          Stories stay on this device. Only the words you choose to send go to the AI to make cards and
          stories. Built for the CSC Winter Sparkathon.
        </footer>
      </body>
    </html>
  );
}
