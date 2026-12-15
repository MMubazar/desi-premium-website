"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Original: `R1` — video stage data.
export const OVEN_STAGES = [
  {
    id: 0,
    key: "stage-stretch",
    src: "/videos/stage-stretch.mp4",
    stageTag: "BENCH · STRETCH",
    telemetryHighlight: "hydration",
    fallbackLabel: "48-Hour Sourdough Hand-Stretch",
    posterGradient:
      "radial-gradient(circle at 50% 48%, rgba(216,178,110,0.22) 0%, rgba(107,18,38,0.52) 50%, rgba(11,10,12,0.98) 92%)",
  },
  {
    id: 1,
    key: "stage-toss",
    src: "/videos/stage-toss.mp4",
    stageTag: "AIR · DOUGH TOSS",
    telemetryHighlight: "hydration",
    fallbackLabel: "Artisan Aerial Dough Toss",
    posterGradient:
      "radial-gradient(circle at 52% 44%, rgba(200,29,59,0.32) 0%, rgba(107,18,38,0.58) 50%, rgba(11,10,12,0.98) 92%)",
  },
  {
    id: 2,
    key: "stage-serve",
    src: "/videos/stage-serve.mp4",
    stageTag: "HEARTH · 90S FIRE",
    telemetryHighlight: "deck",
    fallbackLabel: "878°F Stone Hearth Bake & Serve",
    posterGradient:
      "radial-gradient(circle at 60% 54%, rgba(200,29,59,0.48) 0%, rgba(216,178,110,0.20) 44%, rgba(11,10,12,0.98) 88%)",
  },
];

// Original: `hM` — telemetry chips.
const TELEMETRY = [
  { id: "hydration", label: "DOUGH HYDRATION · 68%" },
  { id: "deck", label: "BRICK DECK · 878°F" },
  { id: "bake", label: "BAKE TIME · 90s" },
];

/** Original: `fM` — live oven feed video stage. */
export default function LiveOvenFeed({ activeStage, onSelectStage }: { activeStage: number; onSelectStage?: (n: number) => void }) {
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const stage = OVEN_STAGES[activeStage] ?? OVEN_STAGES[0];

  const markLoaded = useCallback((id: number) => {
    setLoaded((x) => (x[id] ? x : { ...x, [id]: true }));
  }, []);
  const markFailed = useCallback((id: number) => {
    setFailed((x) => (x[id] ? x : { ...x, [id]: true }));
  }, []);
  const videoRef = useCallback(
    (id: number) => (el: HTMLVideoElement | null) => {
      if (!el) return;
      el.muted = true;
      el.playsInline = true;
      if (el.readyState >= 2) markLoaded(id);
      const p = el.play();
      if (p !== undefined) p.catch(() => {});
    },
    [markLoaded],
  );

  return (
    <div
      className="relative w-full aspect-[4/3] bg-obsidian overflow-hidden select-none cursor-pointer group"
      onClick={() => onSelectStage?.((activeStage + 1) % 3)}
      role="region"
      aria-label="Interactive live pizza-making stage"
    >
      <div className="absolute inset-0 pointer-events-none transition-opacity duration-500" style={{ background: stage.posterGradient }} />
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none transition-opacity duration-500 ${loaded[stage.id] && !failed[stage.id] ? "opacity-0" : "opacity-100"}`}
      >
        <div className="w-20 h-20 rounded-full glass-obsidian border-champagne/40 flex items-center justify-center shadow-crimson-glow">
          <span className="material-symbols-outlined text-3xl text-champagne animate-pulse" aria-hidden="true">
            local_fire_department
          </span>
        </div>
        <span className="font-label text-[11px] uppercase tracking-widest text-alabaster/85">{stage.fallbackLabel}</span>
      </div>
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={stage.key}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-0 z-10"
        >
          {!failed[stage.id] && (
            <video
              ref={videoRef(stage.id)}
              src={stage.src}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onLoadedData={() => markLoaded(stage.id)}
              onCanPlay={() => markLoaded(stage.id)}
              onError={() => markFailed(stage.id)}
              aria-label={stage.fallbackLabel}
              className={`w-full h-full object-cover transition-opacity duration-500 ${loaded[stage.id] ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </motion.div>
      </AnimatePresence>
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(11,10,12,0.72) 0%, rgba(11,10,12,0.08) 38%, rgba(11,10,12,0.16) 64%, rgba(11,10,12,0.92) 100%)",
        }}
      />
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full glass-obsidian border-champagne/45 whitespace-nowrap shrink-0">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-basil opacity-80" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-basil" />
          </span>
          <span className="font-label text-[10px] sm:text-label-sm text-champagne uppercase tracking-wider whitespace-nowrap">LIVE OVEN FEED</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full glass-obsidian border-crimson/55 text-pearl font-label text-[10px] sm:text-[11px] tabular-nums whitespace-nowrap shrink-0">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeStage === 2 ? "bg-crimson animate-pulse" : "bg-champagne"}`} />
          <span>{stage.stageTag}</span>
        </div>
      </div>
      <div className="absolute bottom-2.5 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
        {TELEMETRY.map((m) => {
          const hi = m.id === stage.telemetryHighlight || (activeStage === 2 && m.id === "bake");
          return (
            <span
              key={m.id}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded glass-obsidian font-label text-[10px] sm:text-[10.5px] uppercase tracking-wider tabular-nums whitespace-nowrap transition-colors duration-300 ${hi ? "border-champagne/65 text-champagne" : "border-pearl/20 text-pearl/90"}`}
            >
              <span className={`w-1 h-1 rounded-full shrink-0 ${hi ? "bg-crimson" : "bg-pearl/55"}`} />
              {m.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
