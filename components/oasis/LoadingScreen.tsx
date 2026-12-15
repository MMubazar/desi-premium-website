"use client";

import { AnimatePresence, motion } from "framer-motion";

export default function LoadingScreen({
  isLoading = true,
  message = "Welcome to Oasis Pizza",
  subMessage = "Firing up the 878°F stone-deck oven & checking fresh sourdough stock...",
  fullScreen = true,
}: {
  isLoading: boolean;
  message?: string;
  subMessage?: string;
  fullScreen?: boolean;
}) {
  if (!isLoading) return null;

  const inner = (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-lg w-full mx-auto text-center flex flex-col items-center gap-7 px-6 py-8"
      role="status"
      aria-live="polite"
    >
      <div className="relative w-36 h-36 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-ember/25 blur-2xl anim-hearth-pulse" aria-hidden="true" />
        <svg className="w-36 h-36 relative z-10 overflow-visible" viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="52" stroke="#D8B26E" strokeWidth="1.5" strokeDasharray="6 6" className="anim-peel-spin opacity-65" />
          <path d="M22 92 V56 C22 33 98 33 98 56 V92 Z" fill="#161318" stroke="#D8B26E" strokeOpacity="0.45" strokeWidth="2.5" />
          <path d="M34 92 V60 C34 45 86 45 86 60 V92 Z" fill="#0B0A0C" />
          <path d="M46 88 C43 76 52 70 50 58 C56 64 59 73 56 88 Z" fill="#C81D3B" className="anim-flame-1" />
          <path d="M58 88 C55 72 64 62 63 50 C70 60 72 72 69 88 Z" fill="#D8B26E" className="anim-flame-2" />
          <path d="M71 88 C68 77 75 72 74 61 C79 68 81 78 78 88 Z" fill="#C81D3B" className="anim-flame-3" />
          <ellipse cx="60" cy="91" rx="22" ry="4" fill="#EDE6DD" opacity="0.92" />
          <rect x="57" y="91" width="6" height="20" rx="3" fill="#D8B26E" opacity="0.85" />
        </svg>
      </div>
      <div className="space-y-2.5">
        <p className="font-label text-label-sm text-champagne uppercase tracking-[0.2em]">Wood-Fired Artisanal Kitchen</p>
        <h2 className="font-display text-headline-lg-mobile sm:text-headline-md text-pearl text-balance">{message}</h2>
        <p className="font-body text-body-sm text-pearl/85 max-w-md mx-auto text-pretty">{subMessage}</p>
      </div>
      <div className="w-full max-w-sm space-y-2.5">
        <div className="h-2.5 rounded-full bg-charcoal border border-champagne/30 overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-crimson via-champagne to-crimson anim-shimmer-bar" />
        </div>
        <div className="flex items-center justify-between text-[11px] font-label text-alabaster/80">
          <span>Syncing Menu &amp; Oven Queue</span>
          <span className="tabular-nums text-champagne">100% Pure Veg · 878°F</span>
        </div>
      </div>
    </motion.div>
  );

  return fullScreen ? (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian text-pearl">{inner}</div>
    </AnimatePresence>
  ) : (
    <AnimatePresence>
      <div className="rounded-xl bg-obsidian text-pearl border border-burgundy/50 p-6">{inner}</div>
    </AnimatePresence>
  );
}
