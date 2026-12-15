"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Disc, Flame, Plus, Sparkles, Store, Truck, Video, ZoomIn } from "lucide-react";
import type { Pizza } from "@/lib/oasis/catalog";
import { presetItem } from "@/lib/oasis/helpers";
import { useCart, useFulfillment, useToast } from "@/lib/oasis/providers";
import LiveOvenFeed from "./hero/LiveOvenFeed";
import KitchenSyncPill from "./hero/KitchenSyncPill";
import PlateGarnish from "./hero/PlateGarnish";

// Original: `pM` — oven feed stage buttons.
const STAGE_BUTTONS = [
  { id: 0, label: "1. Stretch" },
  { id: 1, label: "2. Toss" },
  { id: 2, label: "3. 90s Fire" },
];

const EASE_TRANSITION = "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)";

/** Original: `xM` — home hero with the rotating stone table. */
export default function Hero({
  pizzas,
  isFallbackMode,
  isSyncingLive,
  onRetrySync,
}: {
  pizzas: Pizza[];
  isFallbackMode: boolean;
  isSyncingLive: boolean;
  onRetrySync: () => void;
}) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { mode, setMode, openFulfillmentModal } = useFulfillment();
  const tablePizzas = useMemo(() => pizzas.slice(0, 6), [pizzas]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [isViewing, setIsViewing] = useState(false);
  const [view, setView] = useState<"table" | "oven">("table");
  const [ovenStage, setOvenStage] = useState(0);
  const tableRef = useRef<HTMLDivElement>(null);
  const [radius, setRadius] = useState(145);
  const drag = useRef({ dragging: false, startX: 0, startRotation: 0, moved: false });

  useEffect(() => {
    const measure = () => {
      if (!tableRef.current) return;
      const w = tableRef.current.clientWidth;
      setRadius(Math.max(96, Math.min(168, w * 0.34)));
    };
    measure();
    if (typeof ResizeObserver === "undefined" || !tableRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(tableRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (view !== "oven") return;
    const id = window.setInterval(() => {
      setOvenStage((s) => (s + 1) % 3);
    }, 4200);
    return () => window.clearInterval(id);
  }, [view]);

  const count = Math.max(1, tablePizzas.length);
  const step = 360 / count;
  const active = tablePizzas[activeIndex % count] || tablePizzas[0];

  const goTo = (index: number, dir?: 1 | -1) => {
    const target = ((index % count) + count) % count;
    const current = activeIndex % count;
    let delta = target - current;
    if (dir === 1 && delta <= 0) delta += count;
    if (dir === -1 && delta >= 0) delta -= count;
    setActiveIndex(target);
    setRotation((r) => r - delta * step);
    setIsViewing(false);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = { dragging: true, startX: e.clientX, startRotation: rotation, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.dragging) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    setRotation(drag.current.startRotation + dx * 0.45);
  };
  const onPointerEnd = () => {
    if (!drag.current.dragging) return;
    drag.current.dragging = false;
    const n = Math.round(-rotation / step);
    const idx = ((n % count) + count) % count;
    setActiveIndex(idx);
    setRotation(-n * step);
  };

  const addActive = () => {
    if (!active) return;
    addItem(presetItem(active, { quantity: 1 }), true);
    showToast(`Added "${active.name}" to your order!`, "success");
  };

  // The original reads the drag ref during render to switch off the CSS transition while dragging.
  const isDragging = drag.current.dragging;

  return (
    <section className="gsap-hero-section relative bg-obsidian text-pearl overflow-hidden">
      <div
        aria-hidden="true"
        className="gsap-hero-glow pointer-events-none absolute -top-24 left-1/3 w-[680px] h-[540px] rounded-full bg-burgundy/45 blur-[130px]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-0 w-[420px] h-[420px] rounded-full bg-crimson/20 blur-[120px]" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:pt-8 sm:pb-16 lg:py-16 min-h-[82dvh] lg:min-h-0 flex flex-col justify-center">
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-obsidian text-xs font-label text-pearl">
              <span className="w-2 h-2 rounded-full bg-basil animate-pulse" />
              <span>Open now · Until 23:30</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-burgundy border-champagne/25 text-[11px] font-label uppercase tracking-wider text-champagne">
              100% Pure Veg · 878°F Wood Hearth
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center p-1 rounded-full glass-obsidian">
              <button
                type="button"
                onClick={() => {
                  setMode("delivery");
                  openFulfillmentModal();
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-label inline-flex items-center gap-1.5 transition-colors ${mode === "delivery" ? "bg-crimson text-pearl" : "text-pearl/80 hover:text-champagne"}`}
              >
                <Truck className="w-3 h-3" />
                <span>Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("takeaway");
                  openFulfillmentModal();
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-label inline-flex items-center gap-1.5 transition-colors ${mode === "takeaway" ? "bg-crimson text-pearl" : "text-pearl/80 hover:text-champagne"}`}
              >
                <Store className="w-3 h-3" />
                <span>Takeaway</span>
              </button>
            </div>
            <div className="inline-flex items-center p-1 rounded-full glass-obsidian border-champagne/30">
              <button
                type="button"
                onClick={() => setView("table")}
                className={`px-3 py-1 rounded-full text-[11px] font-label inline-flex items-center gap-1.5 transition-colors ${view === "table" ? "bg-champagne text-obsidian font-extrabold" : "text-pearl/80 hover:text-champagne"}`}
              >
                <Disc className="w-3 h-3" />
                <span>Stone Table</span>
              </button>
              <button
                type="button"
                onClick={() => setView("oven")}
                className={`px-3 py-1 rounded-full text-[11px] font-label inline-flex items-center gap-1.5 transition-colors ${view === "oven" ? "bg-crimson text-pearl" : "text-pearl/80 hover:text-champagne"}`}
              >
                <Video className="w-3 h-3" />
                <span>Live Oven Feed</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-5 z-10">
            <div className="flex items-center gap-2 text-xs font-label uppercase tracking-[0.2em] text-champagne">
              <Sparkles className="w-3.5 h-3.5 text-crimson" />
              <span>01 · Signature Wood-Fired Table</span>
            </div>
            <AnimatePresence mode="wait">
              {active && (
                <motion.div
                  key={active._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-basil text-pearl text-[10px] font-extrabold uppercase tracking-wider">Pure Veg</span>
                    {(active.tags || []).slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-charcoal border border-burgundy/50 text-champagne text-[10px] font-bold uppercase tracking-wider"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h1 className="font-anton uppercase tracking-tight text-4xl sm:text-5xl lg:text-[62px] text-pearl leading-[0.98]">{active.name}</h1>
                  <div className="flex items-baseline gap-3">
                    <span className="font-bitter text-3xl sm:text-4xl font-black text-champagne tabular-nums">₹{active.basePrice}</span>
                    <span className="text-xs text-alabaster/70 font-medium">
                      {active.defaultBase?.name} · {active.defaultCheese?.name}
                    </span>
                  </div>
                  <p className="font-body text-sm sm:text-base text-alabaster/85 max-w-xl leading-relaxed">{active.description}</p>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setView("table");
                  setIsViewing((v) => !v);
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-sm font-extrabold shadow-crimson-glow transition-all active:scale-95"
              >
                <ZoomIn className="w-4 h-4" />
                <span>{isViewing ? "Reset Plate View" : "View the Pizza"}</span>
              </button>
              <button
                type="button"
                onClick={addActive}
                className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full bg-champagne hover:bg-pearl text-obsidian font-label text-sm font-extrabold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add ₹{active?.basePrice || 349}</span>
              </button>
              <Link
                href="/builder"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-charcoal hover:bg-burgundy/40 text-pearl border border-champagne/40 font-label text-sm font-bold transition-colors"
              >
                <Flame className="w-4 h-4 text-champagne" />
                <span>878°F Builder</span>
              </Link>
            </div>
            {active && (
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                <Link
                  href={`/pizza/${active._id}`}
                  className="inline-flex items-center gap-1 text-champagne hover:text-pearl font-bold transition-colors"
                >
                  <span>Full Ingredients & Crust Options</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a href="#set-your-table" className="text-alabaster/75 hover:text-champagne font-semibold underline underline-offset-4">
                  Jump to Set Your Own Table ↓
                </a>
              </div>
            )}
            {isFallbackMode && (
              <div className="pt-1">
                <KitchenSyncPill variant="dark" label="Live Kitchen Syncing · Signature Preview" isSyncing={isSyncingLive} onRefresh={onRetrySync} />
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            {view === "table" ? (
              <div className="flex flex-col items-center space-y-4">
                <div
                  ref={tableRef}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerEnd}
                  onPointerCancel={onPointerEnd}
                  role="region"
                  aria-label="Rotating wood-fired stone pizza table"
                  className="relative w-full max-w-[300px] sm:max-w-[440px] lg:max-w-[490px] aspect-square mx-auto rounded-full select-none touch-none cursor-grab active:cursor-grabbing overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-3 rounded-full bg-charcoal border-2 border-burgundy/60 shadow-[inset_0_0_65px_rgba(107,18,38,0.55),0_25px_70px_rgba(0,0,0,0.85)]"
                  />
                  <div aria-hidden="true" className="absolute inset-10 rounded-full border border-dashed border-champagne/25" />
                  {active && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                      <motion.div
                        animate={{
                          scale: isViewing ? 1.24 : 1,
                          boxShadow: isViewing ? "0 25px 60px rgba(200, 29, 59, 0.55)" : "0 14px 35px rgba(0, 0, 0, 0.65)",
                        }}
                        transition={{ type: "spring", stiffness: 220, damping: 20 }}
                        onClick={() => {
                          if (!drag.current.moved) setIsViewing((v) => !v);
                        }}
                        className="relative w-28 h-28 sm:w-44 sm:h-44 rounded-full p-1.5 bg-obsidian border-2 border-champagne/70 cursor-pointer"
                      >
                        <img src={active.imageUrl} alt={active.name} className="w-full h-full object-cover rounded-full" />
                        <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-crimson text-pearl text-[10px] font-extrabold whitespace-nowrap shadow-md">
                          ₹{active.basePrice}
                        </span>
                      </motion.div>
                    </div>
                  )}
                  <PlateGarnish visible={isViewing} />
                  <div
                    style={{ transform: `rotate(${rotation}deg)`, transition: isDragging ? "none" : EASE_TRANSITION }}
                    className="absolute inset-0 pointer-events-none"
                  >
                    {tablePizzas.map((p, i) => {
                      const angle = ((i * step + 90) * Math.PI) / 180;
                      const x = Math.cos(angle) * radius;
                      const y = Math.sin(angle) * radius;
                      const isActive = i === activeIndex;
                      return (
                        <button
                          key={p._id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (drag.current.moved) return;
                            if (isActive) setIsViewing((v) => !v);
                            else goTo(i);
                          }}
                          style={{
                            transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${-rotation}deg)`,
                            transition: isDragging ? "none" : EASE_TRANSITION,
                          }}
                          aria-label={`Select ${p.name}`}
                          className={`pointer-events-auto absolute left-1/2 top-1/2 w-14 h-14 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 transition-colors ${isActive ? "border-crimson ring-4 ring-champagne/45 shadow-crimson-glow z-20" : "border-champagne/40 hover:border-champagne opacity-90 hover:opacity-100 z-10"}`}
                        >
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex - 1, -1)}
                    aria-label="Spin table counter-clockwise"
                    className="w-10 h-10 rounded-full glass-obsidian hover:bg-crimson text-pearl flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="px-4 py-1.5 rounded-full glass-obsidian border-champagne/30 text-[11px] font-label uppercase tracking-wider text-champagne">
                    Drag Table · {activeIndex + 1} / {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex + 1, 1)}
                    aria-label="Spin table clockwise"
                    className="w-10 h-10 rounded-full glass-obsidian hover:bg-crimson text-pearl flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="glass-obsidian rounded-3xl overflow-hidden">
                <LiveOvenFeed activeStage={ovenStage} onSelectStage={setOvenStage} />
                <div className="p-4 glass-obsidian border-x-0 border-b-0 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {STAGE_BUTTONS.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setOvenStage(b.id)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-label font-bold transition-colors ${ovenStage === b.id ? "bg-crimson text-pearl" : "bg-charcoal text-alabaster/80 hover:text-champagne border border-burgundy/30"}`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                  <Link href="/builder" className="text-xs font-bold text-champagne hover:text-pearl inline-flex items-center gap-1">
                    <span>Open 878°F Builder</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
