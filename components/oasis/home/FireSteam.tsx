"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { Flame, MoveHorizontal, Sparkles } from "lucide-react";
import { LazyVideo } from "@/components/oasis/home/Combos";

/** 08 · Fire & Steam Interactive Wipe (original: `SM`). */
export default function FireSteam() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const userTook = useRef(false);
  const dragging = useRef(false);
  const rect = useRef({ left: 0, width: 600 });

  useEffect(() => {
    const measure = () => {
      if (!stageRef.current) return;
      const r = stageRef.current.getBoundingClientRect();
      rect.current = { left: r.left, width: Math.max(200, r.width) };
    };
    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (userTook.current) return;
      const t = (now - start) / 1000;
      setPos(50 + Math.sin(t * 1.15) * 16);
      raf = window.requestAnimationFrame(tick);
    };
    if (!(typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      raf = window.requestAnimationFrame(tick);
    }
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const moveTo = (clientX: number) => {
    if (!stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    const pct = ((clientX - r.left) / Math.max(1, r.width)) * 100;
    setPos(Math.max(10, Math.min(90, pct)));
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    userTook.current = true;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e.clientX);
  };
  const onUp = () => {
    dragging.current = false;
  };

  return (
    <section className="relative bg-obsidian text-pearl py-8 sm:py-24 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden whitespace-nowrap mb-3 sm:mb-6 opacity-80">
        <div
          style={{ WebkitTextStroke: "1.5px rgba(216,178,110,0.28)", color: "transparent" }}
          className="font-anton text-5xl sm:text-7xl lg:text-8xl tracking-tight uppercase inline-block"
        >
          878°F FIRE &amp; STEAM · WOOD-FIRED STONE HEARTH · 90 SECOND BLISTER · OASIS PIZZA ·
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.2em] text-champagne font-extrabold">
              <Sparkles className="w-3.5 h-3.5 text-crimson" />
              <span>08 · Fire &amp; Steam Interactive Wipe</span>
            </span>
            <h2 className="font-anton uppercase text-3xl sm:text-5xl text-pearl mt-1">HEARTH AT 878°F VS. FRESH OUT OF OVEN</h2>
          </div>
          <Link
            href="/builder"
            className="self-start md:self-auto inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-sm font-extrabold shadow-crimson-glow transition-colors shrink-0"
          >
            <Flame className="w-4 h-4" />
            <span>Build Custom Pizza</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            ref={stageRef}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            role="slider"
            aria-label="Drag handle to compare Hearth Fire vs Fresh Steam video stations"
            aria-valuemin={10}
            aria-valuemax={90}
            aria-valuenow={Math.round(pos)}
            tabIndex={0}
            className="lg:col-span-9 relative aspect-[16/10] sm:aspect-[16/9] rounded-3xl overflow-hidden border-2 border-burgundy/60 shadow-2xl select-none touch-none cursor-ew-resize bg-charcoal"
          >
            <div className="absolute inset-0">
              <LazyVideo src="/videos/stage-serve.mp4" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/35" />
              <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 text-right z-10 max-w-[200px] sm:max-w-xs pointer-events-none">
                <span className="inline-block px-2.5 py-1 rounded-full glass-obsidian border-champagne/45 text-champagne text-[10px] font-extrabold uppercase tracking-wider">
                  03 STEAM · FRESH OUT OF OVEN
                </span>
                <p className="font-bitter font-bold text-xs sm:text-sm text-pearl mt-1 drop-shadow">Crisp blistered crust sliced hot onto your box</p>
              </div>
            </div>
            <div style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} className="absolute inset-0 z-10 pointer-events-none">
              <LazyVideo src="/videos/stage-toss.mp4" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/35" />
              <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-10 max-w-[200px] sm:max-w-xs">
                <span className="inline-block px-2.5 py-1 rounded-full glass-burgundy border-champagne/40 text-pearl text-[10px] font-extrabold uppercase tracking-wider shadow">
                  02 FIRE · HEARTH AT 878°F
                </span>
                <p className="font-bitter font-bold text-xs sm:text-sm text-pearl mt-1 drop-shadow">Hand-tossed dough entering oak flame chamber</p>
              </div>
            </div>
            <div
              style={{ left: `${pos}%` }}
              className="absolute top-0 bottom-0 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center justify-center"
            >
              <div className="w-0.5 flex-1 bg-champagne/80 shadow-[0_0_12px_rgba(216,178,110,0.85)]" />
              <div className="w-11 h-11 rounded-full glass-obsidian border-2 border-champagne/85 text-champagne flex items-center justify-center transition-colors">
                <MoveHorizontal className="w-5 h-5" />
              </div>
              <div className="w-0.5 flex-1 bg-champagne/80 shadow-[0_0_12px_rgba(216,178,110,0.85)]" />
            </div>
          </div>
          <div className="hidden md:flex lg:col-span-3 glass-obsidian rounded-3xl p-6 flex-col justify-between gap-6">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-burgundy border-champagne/40 text-champagne text-[11px] font-extrabold uppercase tracking-wider">
                <Flame className="w-3.5 h-3.5 text-crimson" />
                <span>878°F Studio</span>
              </span>
              <h3 className="font-headline text-2xl font-black text-pearl leading-tight">Craft Your Own Pie in 4 Steps</h3>
              <p className="font-body text-xs text-alabaster/80 leading-relaxed">
                Pick from 5 slow-fermented bases, 5 simmered sauces, 4 cheeses, and 8 fresh vegetables—then slide it onto our virtual 878°F brick deck.
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="p-3 rounded-2xl bg-obsidian border border-burgundy/40">
                  <span className="font-anton text-2xl text-champagne block">878°F</span>
                  <span className="text-[10px] text-alabaster/70 uppercase font-bold">Stone Deck</span>
                </div>
                <div className="p-3 rounded-2xl bg-obsidian border border-burgundy/40">
                  <span className="font-anton text-2xl text-crimson block">90s</span>
                  <span className="text-[10px] text-alabaster/70 uppercase font-bold">Hearth Bake</span>
                </div>
              </div>
            </div>
            <Link
              href="/builder"
              className="w-full py-3 rounded-full bg-champagne hover:bg-pearl text-obsidian font-label text-xs font-extrabold text-center transition-colors"
            >
              Launch 878°F Studio →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
