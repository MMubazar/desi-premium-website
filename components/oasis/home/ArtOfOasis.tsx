"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

type Strip = { id: string; num: string; title: string; detail: string; imageUrl: string };

const STRIPS: Strip[] = [
  {
    id: "strip-1",
    num: "01",
    title: "48h Sourdough",
    detail: "Wild-fermented cold-proofed dough at 68% hydration for a featherlight crumb.",
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "strip-2",
    num: "02",
    title: "878°F Brick Hearth",
    detail: "Seasoned oak flames lick the volcanic dome, caramelizing crust in 90 seconds.",
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "strip-3",
    num: "03",
    title: "Hand-Stretched Crust",
    detail: "Zero mechanical rollers—pressed gently by fingertip to trap airy cornicione.",
    imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "strip-4",
    num: "04",
    title: "San Marzano Crush",
    detail: "Uncooked vine tomatoes milled with sea salt, extra-virgin oil & torn sweet basil.",
    imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "strip-5",
    num: "05",
    title: "Fior di Latte",
    detail: "Fresh hand-pulled porcelain mozzarella that melts into silky golden pools.",
    imageUrl: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "strip-6",
    num: "06",
    title: "Charred Veggies",
    detail: "Locally sourced cremini, bell peppers & marinated paneer blistered at high heat.",
    imageUrl: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "strip-7",
    num: "07",
    title: "Herb & Truffle Oil",
    detail: "Cold-infused rosemary, roasted garlic & truffle finish brushed right off the peel.",
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "strip-8",
    num: "08",
    title: "Midnight Box Seal",
    detail: "Insulated vented craft box sealed warm for crisp arrival at your doorstep.",
    imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80",
  },
];

/** "04 · Eight Pillars of Craft — The Art of Oasis" expanding columns (original: `jM`). */
export default function ArtOfOasis() {
  const [active, setActive] = useState(0);
  const lockUntil = useRef(0);
  const mobileRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntil.current) return;
        const best = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best) {
          const idx = Number((best.target as HTMLElement).dataset.stripIndex);
          if (!Number.isNaN(idx)) setActive(idx);
        }
      },
      { threshold: 0.65 },
    );
    mobileRefs.current.forEach((el) => {
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const tapStrip = (idx: number) => {
    lockUntil.current = Date.now() + 4000;
    setActive(idx);
  };

  return (
    <section className="bg-obsidian text-pearl py-8 sm:py-20 border-y border-burgundy/40 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.2em] text-champagne font-extrabold">
              <Sparkles className="w-3.5 h-3.5 text-crimson" />
              <span>04 · Eight Pillars of Craft</span>
            </span>
            <h2 className="font-anton uppercase text-3xl sm:text-5xl text-pearl mt-1">THE ART OF OASIS</h2>
          </div>
          <p className="font-body text-sm text-alabaster/75 max-w-md">
            Hover any column on desktop—or tap a craft stage on mobile—to inspect how every pie earns its tiger-spotted
            blister.
          </p>
        </div>

        <div className="hidden md:flex h-[430px] gap-2.5 w-full">
          {STRIPS.map((strip, idx) => {
            const isActive = idx === active;
            return (
              <div
                key={strip.id}
                onMouseEnter={() => setActive(idx)}
                onClick={() => setActive(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setActive(idx);
                }}
                aria-label={`${strip.num} ${strip.title}`}
                className={`relative rounded-2xl overflow-hidden cursor-pointer border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isActive ? "flex-[3.4] border-champagne/60 shadow-crimson-glow" : "flex-[0.75] border-burgundy/45 opacity-80 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={strip.imageUrl} alt={strip.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${isActive ? "bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/20" : "bg-obsidian/65"}`}
                />
                <div className="relative h-full p-4 flex flex-col justify-between">
                  <span
                    className={`font-anton text-2xl tabular-nums transition-colors ${isActive ? "text-crimson" : "text-champagne/80"}`}
                  >
                    {strip.num}
                  </span>
                  {isActive ? (
                    <div className="space-y-1.5 max-w-xs">
                      <h3 className="font-bitter text-2xl font-black text-pearl leading-tight">{strip.title}</h3>
                      <p className="text-xs text-alabaster/90 leading-relaxed">{strip.detail}</p>
                    </div>
                  ) : (
                    <div className="flex items-end justify-center pb-2">
                      <span
                        style={{ writingMode: "vertical-rl" }}
                        className="rotate-180 font-label text-xs font-extrabold uppercase tracking-[0.2em] text-pearl/90 whitespace-nowrap"
                      >
                        {strip.title}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="md:hidden space-y-2.5">
          {STRIPS.map((strip, idx) => {
            const isActive = idx === active;
            return (
              <button
                key={strip.id}
                ref={(el) => {
                  mobileRefs.current[idx] = el;
                }}
                data-strip-index={idx}
                type="button"
                onClick={() => tapStrip(idx)}
                className={`w-full text-left relative rounded-2xl overflow-hidden border transition-all duration-300 ${isActive ? "h-56 border-champagne/60 shadow-crimson-glow" : "h-16 border-burgundy/40"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={strip.imageUrl} alt={strip.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 ${isActive ? "bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/30" : "bg-obsidian/80"}`}
                />
                <div className="relative h-full p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-anton text-xl text-crimson tabular-nums">{strip.num}</span>
                      <span className="font-bitter font-bold text-base text-pearl">{strip.title}</span>
                    </div>
                    <span className="text-[10px] font-label uppercase tracking-wider text-champagne">
                      {isActive ? "Expanded" : "Tap"}
                    </span>
                  </div>
                  {isActive && <p className="text-xs text-alabaster/90 leading-relaxed">{strip.detail}</p>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
