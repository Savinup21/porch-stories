"use client";

import { motion, useReducedMotion } from "motion/react";

// The sample card on the home page. You can grab it: it follows your finger
// 1:1, resists at the edges, and springs back home when you let go.
export default function PreviewCard() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-xs select-none">
      <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-3 rounded-[1.75rem] bg-honey/30" />
      <motion.div
        drag={!reduce}
        dragSnapToOrigin
        dragElastic={0.35}
        dragTransition={{ bounceStiffness: 400, bounceDamping: 22 }}
        whileDrag={{ scale: 1.03, rotate: -2 }}
        whileTap={{ scale: 0.985 }}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", bounce: 0, duration: 0.6, delay: 0.1 }}
        className="card-shadow relative cursor-grab space-y-4 rounded-[1.75rem] bg-paper p-6 active:cursor-grabbing"
        style={{ touchAction: "pan-y" }}
      >
        <span className="rounded-full bg-sky/15 px-3 py-1 text-xs font-semibold text-sky">Teach me</span>
        <p className="title text-2xl">
          &ldquo;Grandma, can you teach me the first line of the song your mother sang in Manila?&rdquo;
        </p>
        <p className="text-sm text-muted">Tip: hum along, even if you get it wrong.</p>
      </motion.div>
    </div>
  );
}
