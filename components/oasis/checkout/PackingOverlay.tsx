"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PackageCheck } from "lucide-react";

export type PackingSuccess = {
  orderNumber: string;
  leadPizzaName: string;
  totalPizzas: number;
  fulfillmentMode: "delivery" | "takeaway";
};

/** "Packing Your Oasis Box" success overlay shown after a verified payment. */
export default function PackingOverlay({ success }: { success: PackingSuccess | null }) {
  return (
    <AnimatePresence>
      {success && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          className="fixed inset-0 z-[120] bg-obsidian/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          role="status"
          aria-live="polite"
        >
          <motion.div
            initial={{ scale: 0.92, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md rounded-xl bg-gradient-to-b from-obsidian via-charcoal to-burgundy/40 border-2 border-champagne/60 p-6 sm:p-8 text-center text-pearl shadow-crimson-glow space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-obsidian border border-basil/60 text-basil text-[11px] font-black uppercase tracking-widest">
              <PackageCheck className="w-4 h-4" />
              Payment Confirmed
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-2xl sm:text-3xl font-black text-pearl">Packing Your Oasis Box</h2>
              <p className="text-xs text-alabaster font-medium">
                Order <strong className="text-champagne">#{success.orderNumber}</strong> •{" "}
                {success.totalPizzas} {success.totalPizzas === 1 ? "pizza" : "pizzas"} (
                {success.fulfillmentMode === "delivery" ? "Doorstep Delivery" : "Kitchen Takeaway"})
              </p>
            </div>
            <div className="relative h-52 flex items-center justify-center overflow-hidden rounded-xl bg-obsidian/80 border border-champagne/30 p-4">
              <svg viewBox="0 0 240 190" className="w-full max-w-[260px] h-full overflow-visible">
                <polygon points="35,120 205,120 220,162 20,162" fill="#EDE6DD" stroke="#161318" strokeWidth="2.5" />
                <rect x="20" y="160" width="200" height="14" rx="3" fill="#D8B26E" stroke="#161318" strokeWidth="2" />
                <path d="M 35 120 L 205 120" stroke="#161318" strokeWidth="1.5" opacity="0.45" />
                <motion.g
                  initial={{ y: -95, scale: 0.68, opacity: 0, rotate: -14 }}
                  animate={{ y: 8, scale: 0.88, opacity: 1, rotate: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "120px 136px" }}
                >
                  <ellipse cx="120" cy="136" rx="58" ry="22" fill="#6B1226" stroke="#161318" strokeWidth="2" />
                  <ellipse cx="120" cy="135" rx="50" ry="18" fill="#C81D3B" />
                  <ellipse cx="120" cy="134" rx="45" ry="15" fill="#D8B26E" />
                  <circle cx="100" cy="132" r="3" fill="#2E7D46" />
                  <circle cx="128" cy="138" r="3" fill="#6B1226" />
                  <circle cx="138" cy="130" r="2.8" fill="#2E7D46" />
                  <circle cx="114" cy="128" r="2.6" fill="#161318" />
                </motion.g>
                <motion.g
                  initial={{ rotateX: -78, y: -12, opacity: 0.4 }}
                  animate={{ rotateX: 0, y: 0, opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "120px 120px" }}
                >
                  <polygon points="35,120 205,120 220,160 20,160" fill="#F7F3EE" stroke="#161318" strokeWidth="2.5" />
                  <circle cx="120" cy="140" r="14" fill="#0B0A0C" stroke="#D8B26E" strokeWidth="1.5" />
                  <text x="120" y="143" textAnchor="middle" fill="#D8B26E" fontSize="7" fontWeight="bold" fontFamily="serif">
                    OASIS
                  </text>
                </motion.g>
                <motion.g
                  initial={{ scale: 2.2, y: -24, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{ delay: 1.35, type: "spring", stiffness: 320, damping: 18 }}
                  style={{ transformOrigin: "175px 156px" }}
                >
                  <circle cx="175" cy="156" r="16" fill="#2E7D46" stroke="#F7F3EE" strokeWidth="2" />
                  <path
                    d="M 168 156 L 173 161 L 182 151"
                    fill="none"
                    stroke="#F7F3EE"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.g>
              </svg>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-champagne">
                <span className="truncate pr-2">{success.leadPizzaName}</span>
                <span className="text-basil shrink-0">Sealed &amp; Ready</span>
              </div>
              <div className="h-2 rounded-full bg-obsidian border border-champagne/30 overflow-hidden">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2.1, ease: "easeInOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-crimson via-champagne to-basil"
                />
              </div>
              <p className="text-[11px] text-alabaster/85">Redirecting to live scooter delivery tracker...</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
