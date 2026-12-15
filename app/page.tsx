"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Flame, UtensilsCrossed } from "lucide-react";
import { api } from "@/lib/oasis/api";
import { FALLBACK_PIZZAS, type Pizza } from "@/lib/oasis/catalog";
import Hero from "@/components/oasis/home/Hero";
import SetTable from "@/components/oasis/home/SetTable";
import Combos from "@/components/oasis/home/Combos";
import ArtOfOasis from "@/components/oasis/home/ArtOfOasis";
import Sides from "@/components/oasis/home/Sides";
import Offers from "@/components/oasis/home/Offers";
import MenuBook from "@/components/oasis/home/MenuBook";
import FireSteam from "@/components/oasis/home/FireSteam";
import Moods from "@/components/oasis/home/Moods";

gsap.registerPlugin(ScrollTrigger);

type PizzasRes = { data?: Pizza[] };

/** Home page (original: `TM`). */
export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pizzas, setPizzas] = useState<Pizza[]>(FALLBACK_PIZZAS);
  const [isFallbackMode, setIsFallbackMode] = useState(false);
  const [isSyncingLive, setIsSyncingLive] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setIsSyncingLive(true);
        const res = await api.get<PizzasRes>("/pizzas", { timeoutMs: 4500 });
        if (alive) {
          if (res.success && Array.isArray(res.data) && res.data.length > 0) {
            setPizzas(res.data);
            setIsFallbackMode(false);
          } else {
            setPizzas((b) => (b.length > 0 ? b : FALLBACK_PIZZAS));
            setIsFallbackMode(true);
          }
        }
      } catch {
        if (alive) {
          setPizzas((x) => (x.length > 0 ? x : FALLBACK_PIZZAS));
          setIsFallbackMode(true);
        }
      } finally {
        if (alive) setIsSyncingLive(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [retryKey]);

  useEffect(() => {
    if (!isFallbackMode) return;
    let cancelled = false;
    const id = window.setInterval(async () => {
      try {
        const res = await api.get<PizzasRes>("/pizzas", { timeoutMs: 8000 });
        if (!cancelled && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setPizzas(res.data);
          setIsFallbackMode(false);
        }
      } catch {}
    }, 8000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [isFallbackMode]);

  useEffect(() => {
    if ((typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(".gsap-hero-glow", {
        yPercent: -10,
        ease: "none",
        scrollTrigger: {
          trigger: ".gsap-hero-section",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="bg-pearl text-obsidian overflow-x-clip">
      <Hero pizzas={pizzas} isFallbackMode={isFallbackMode} isSyncingLive={isSyncingLive} onRetrySync={() => setRetryKey((p) => p + 1)} />
      <section className="md:hidden px-4 pt-5 pb-3 space-y-2.5 bg-pearl">
        <div className="flex items-center justify-between">
          <span className="font-label text-[11px] uppercase tracking-[0.2em] text-crimson font-extrabold">Quick Storefront Shortcuts</span>
          <span className="text-[11px] font-bold text-basil">100% Pure Veg</span>
        </div>
        <div className="grid grid-cols-1 gap-3">
          <Link
            href="/menu"
            className="p-5 rounded-2xl bg-alabaster border border-burgundy/25 hover:border-crimson shadow-warm-sm flex items-center justify-between gap-4 transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-obsidian text-champagne flex items-center justify-center shrink-0 shadow-sm">
                <UtensilsCrossed className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="font-bitter text-lg font-black text-obsidian leading-tight">Explore Full Menu</h2>
                <p className="text-xs text-charcoal/80 mt-0.5 truncate">{pizzas.length} wood-fired classics &amp; spice creations</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-crimson text-pearl text-xs font-extrabold shrink-0">
              <span>Menu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
          <Link
            href="/builder"
            className="p-5 rounded-2xl bg-obsidian text-pearl border border-burgundy/55 hover:border-champagne shadow-hearth-card flex items-center justify-between gap-4 transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-crimson text-pearl flex items-center justify-center shrink-0 shadow-crimson-glow">
                <Flame className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="font-bitter text-lg font-black text-pearl leading-tight">Open 878°F Custom Builder</h2>
                <p className="text-xs text-alabaster/80 mt-0.5 truncate">Hand-craft base, sauce, cheese &amp; veggies</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-champagne text-obsidian text-xs font-extrabold shrink-0">
              <span>Build</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </section>
      <SetTable pizzas={pizzas} />
      <Combos pizzas={pizzas} />
      <ArtOfOasis />
      <Sides pizzas={pizzas} />
      <Offers pizzas={pizzas} />
      <MenuBook pizzas={pizzas} />
      <FireSteam />
      <Moods />
    </div>
  );
}
