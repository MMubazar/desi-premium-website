"use client";

import { AnimatePresence, motion } from "framer-motion";

const GARNISH = [
  { id: "basil-1", label: "Basil", x: -135, y: -95, rot: -22, kind: "basil" },
  { id: "garlic-1", label: "Garlic", x: 138, y: -88, rot: 28, kind: "garlic" },
  { id: "chilli-1", label: "Chilli", x: 142, y: 84, rot: 14, kind: "chilli" },
  { id: "mozz-1", label: "Fior di Latte", x: -132, y: 92, rot: -12, kind: "mozz" },
  { id: "basil-2", label: "Herb", x: 0, y: -152, rot: 12, kind: "basil" },
];

/** Original: `mM` — ingredient chips that burst out of the plate on "View the Pizza". */
export default function PlateGarnish({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible &&
        GARNISH.map((r, i) => (
          <div
            key={r.id}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.3, x: 0, y: 0, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, x: r.x, y: r.y, rotate: r.rot }}
              exit={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18, delay: i * 0.04 }}
            >
              <div className="px-2.5 py-1 rounded-full glass-obsidian border-champagne/40 flex items-center gap-1.5 text-[10px] font-bold text-champagne">
                {r.kind === "basil" && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M4 18C4 9 11 4 20 4C20 13 15 20 6 20C5.3 20 4.6 19.3 4 18Z" fill="#2E7D46" stroke="#D8B26E" strokeWidth="1.2" />
                  </svg>
                )}
                {r.kind === "garlic" && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3C9 8 6 11 6 15.5C6 18.8 8.7 21 12 21C15.3 21 18 18.8 18 15.5C18 11 15 8 12 3Z"
                      fill="#F7F3EE"
                      stroke="#D8B26E"
                      strokeWidth="1.2"
                    />
                  </svg>
                )}
                {r.kind === "chilli" && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M17 4C19 7 18 14 10 19C7 20.5 4.5 19.5 4 18C10 14.5 14 9.5 14.5 5L17 4Z" fill="#C81D3B" stroke="#D8B26E" strokeWidth="1" />
                  </svg>
                )}
                {r.kind === "mozz" && <span className="w-3 h-3 rounded-full bg-pearl border border-champagne inline-block" />}
                <span>{r.label}</span>
              </div>
            </motion.div>
          </div>
        ))}
    </AnimatePresence>
  );
}
