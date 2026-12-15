"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Plus, Star } from "lucide-react";
import { useCart, useToast } from "@/lib/oasis/providers";
import { findPizza, presetItem } from "@/lib/oasis/helpers";
import type { Pizza } from "@/lib/oasis/catalog";

type LazyVideoProps = Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "src"> & {
  src: string;
  posterGradient?: string;
  playThreshold?: number;
  eager?: boolean;
};

/** Lazy, viewport-gated looping background video with a gradient poster (original: `Jm`). */
export function LazyVideo({
  src,
  posterGradient = "radial-gradient(circle at 50% 45%, rgba(107,18,38,0.55) 0%, rgba(11,10,12,0.98) 85%)",
  playThreshold = 0.15,
  eager = false,
  className = "",
  style,
  muted = true,
  loop = true,
  playsInline = true,
  ...rest
}: LazyVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const inViewRef = useRef(false);
  const [shouldLoad, setShouldLoad] = useState(eager);
  const [ready, setReady] = useState(false);

  const tryPlay = () => {
    const v = videoRef.current;
    if (!v || !inViewRef.current) return;
    v.muted = true;
    v.playsInline = true;
    const p = v.play();
    if (p !== undefined) p.catch(() => {});
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v || typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      inViewRef.current = true;
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const ratio = entry.intersectionRatio;
        const visible = entry.isIntersecting && ratio >= playThreshold;
        inViewRef.current = visible;
        if (entry.isIntersecting && !shouldLoad) setShouldLoad(true);
        if (visible) tryPlay();
        else if (!v.paused) v.pause();
      },
      { threshold: [0, playThreshold, 0.5], rootMargin: "120px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playThreshold, shouldLoad]);

  const onReady = () => {
    setReady(true);
    tryPlay();
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-obsidian">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-opacity duration-500"
        style={{ background: posterGradient, opacity: ready ? 0 : 1 }}
      />
      <video
        ref={videoRef}
        src={shouldLoad ? src : undefined}
        muted={muted}
        loop={loop}
        playsInline={playsInline}
        preload={eager ? "auto" : "metadata"}
        onLoadedData={onReady}
        onCanPlay={onReady}
        className={`w-full h-full object-cover transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"} ${className}`}
        style={style}
        {...rest}
      />
    </div>
  );
}

type Combo = {
  id: string;
  tier: string;
  title: string;
  itemsSummary: string;
  rating: string;
  mrp: number;
  price: number;
  imageUrl: string;
  keyword: string;
};

const COMBOS: Combo[] = [
  {
    id: "combo-chefs-pick",
    tier: "CHEF'S PICK",
    title: "Hearth Margherita & Truffle Box",
    itemsSummary: "Margherita Superiore + Garlic Knots + San Marzano Dip",
    rating: "4.9 ★",
    mrp: 689,
    price: 499,
    imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=700&q=80",
    keyword: "Margherita",
  },
  {
    id: "combo-signature",
    tier: "SIGNATURE",
    title: "Truffle & Basil Pesto Duo",
    itemsSummary: "Truffle Cremini Melt + Truffle Garlic Knots + Cooler",
    rating: "4.9 ★",
    mrp: 778,
    price: 579,
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80",
    keyword: "Truffle",
  },
  {
    id: "combo-date-night",
    tier: "DATE NIGHT",
    title: "Candles, Sourdough & Tiramisu",
    itemsSummary: "2 Wood-Fired Artisan Pizzas + Espresso Tiramisu Duo",
    rating: "5.0 ★",
    mrp: 1129,
    price: 829,
    imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80",
    keyword: "Verde",
  },
  {
    id: "combo-group",
    tier: "GROUP",
    title: "Fiery Peri-Peri Table Feast",
    itemsSummary: "3 Crowd-Favorite Pies + 2 Sicilian Lemonades + 4 Dips",
    rating: "4.8 ★",
    mrp: 1599,
    price: 1199,
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80",
    keyword: "Peri-Peri",
  },
];

/** "03 · The Wood-Fired Kitchen" combos section (original: `wM`). */
export default function Combos({ pizzas }: { pizzas: Pizza[] }) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const addCombo = (combo: Combo) => {
    const pizza = findPizza(pizzas, combo.keyword);
    if (!pizza) return;
    addItem(
      presetItem(pizza, {
        overrideName: `${combo.tier} · ${combo.title}`,
        overridePrice: combo.price,
        quantity: 1,
      }),
      true,
    );
    showToast(`Added "${combo.title}" combo to your bag!`, "success");
  };

  return (
    <section className="relative bg-pearl pb-8 sm:pb-24">
      <div className="relative min-h-[260px] sm:min-h-[480px] bg-obsidian overflow-hidden">
        <div className="absolute inset-0">
          <LazyVideo
            src="/videos/stage-toss.mp4"
            posterGradient="radial-gradient(circle at 50% 45%, rgba(107,18,38,0.6) 0%, rgba(11,10,12,0.98) 85%)"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/55" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(107,18,38,0.42),transparent_60%)]"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 sm:pt-20 sm:pb-40 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-obsidian border-champagne/40 text-champagne font-label text-xs uppercase tracking-[0.2em]">
              <Flame className="w-3.5 h-3.5 text-crimson" />
              <span>03 · The Wood-Fired Kitchen</span>
            </span>
            <h2 className="font-anton uppercase text-3xl sm:text-5xl lg:text-[56px] text-pearl leading-[0.98] tracking-tight">
              CLEAN FLAVOURS, FIERCE FIRE, HONEST INGREDIENTS
            </h2>
          </div>
          <Link
            href="/menu"
            className="self-start md:self-auto inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-sm font-extrabold shadow-crimson-glow transition-colors shrink-0"
          >
            <span>Explore Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 sm:-mt-28">
        <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto sm:overflow-visible pb-3 sm:pb-0 snap-x snap-mandatory scrollbar-none">
          {COMBOS.map((combo) => {
            const saving = combo.mrp - combo.price;
            return (
              <article
                key={combo.id}
                className="snap-start shrink-0 w-[82%] sm:w-auto group bg-charcoal text-pearl rounded-2xl border border-burgundy/50 overflow-hidden shadow-hearth-card flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1.5"
              >
                <div>
                  <div className="relative h-40 overflow-hidden bg-obsidian">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={combo.imageUrl}
                      alt={combo.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-obsidian/30"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full glass-obsidian border-champagne/45 text-champagne text-[10px] font-extrabold uppercase tracking-wider">
                      {combo.tier}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-basil text-pearl text-[10px] font-extrabold shadow">
                      Save ₹{saving}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 text-champagne font-extrabold">
                        <Star className="w-3.5 h-3.5 fill-champagne" />
                        <span>{combo.rating}</span>
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-basil">100% Pure Veg</span>
                    </div>
                    <h3 className="font-bitter text-lg font-black text-pearl leading-snug">{combo.title}</h3>
                    <p className="text-xs text-alabaster/75 leading-relaxed line-clamp-2">{combo.itemsSummary}</p>
                  </div>
                </div>
                <div className="p-4 pt-2 border-t border-burgundy/35 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs text-alabaster/55 line-through block tabular-nums">₹{combo.mrp}</span>
                    <span className="font-bitter text-xl font-black text-champagne tabular-nums">₹{combo.price}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => addCombo(combo)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-crimson hover:bg-burgundy text-pearl text-xs font-extrabold shadow-crimson-glow transition-colors active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Combo</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
