"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Clock, Sparkles } from "lucide-react";

type Mood = {
  id: string;
  dayTag: string;
  title: string;
  subtitle: string;
  recommendation: string;
  pairing: string;
  imageUrl: string;
  menuUrl: string;
  tiltClass: string;
};

/** Weekly mood cards (original: `qp`). */
const MOODS: Mood[] = [
  {
    id: "mood-truffle",
    dayTag: "TUESDAYS",
    title: "Truffle Tuesdays",
    subtitle: "White garlic alfredo, wild cremini mushrooms & olive oil aroma.",
    recommendation: "Recommended Pie: Truffle Cremini Melt on Italian Thin Crust",
    pairing: "Pair with Truffle Garlic Knots & Sparkling Lemonade",
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
    menuUrl: "/menu?tab=bestseller",
    tiltClass: "-rotate-2",
  },
  {
    id: "mood-latenight",
    dayTag: "AFTER 21:00",
    title: "Late Night Craving",
    subtitle: "Double cheese burst crusts baked hot right up until 23:30.",
    recommendation: "Recommended Pie: Double Cheese Burst Fiery Peri-Peri",
    pairing: "Pair with Roasted Garlic Aioli & Espresso Tiramisu Cup",
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80",
    menuUrl: "/menu?tab=cheese_burst",
    tiltClass: "rotate-2",
  },
  {
    id: "mood-family",
    dayTag: "FRIDAY NIGHTS",
    title: "Family Feast",
    subtitle: "Generous table boxes stacked with classic crowd-pleasers & savings.",
    recommendation: "Recommended Box: Hearth Duo Feast Box + Garden Trio",
    pairing: "Unlocks FREE Delivery on orders ₹500+",
    imageUrl: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=600&q=80",
    menuUrl: "/menu?tab=deals",
    tiltClass: "-rotate-1",
  },
  {
    id: "mood-spice",
    dayTag: "SATURDAY HEAT",
    title: "Fiery Spice Night",
    subtitle: "Calabrian chillies, pickled jalapenos & smoky chipotle paneer.",
    recommendation: "Recommended Pie: Smoky Chipotle BBQ Fiesta",
    pairing: "Cool down with Sicilian Blood-Orange Lemonade",
    imageUrl: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=600&q=80",
    menuUrl: "/menu?tab=spicy",
    tiltClass: "rotate-2",
  },
  {
    id: "mood-sunday",
    dayTag: "SUNDAYS",
    title: "Sourdough Sundays",
    subtitle: "100% pure veg 48-hour slow-fermented Neapolitan heritage crusts.",
    recommendation: "Recommended Pie: Margherita Superiore & Verde Pesto Genovese",
    pairing: "Pair with Wood-Fired Rosemary Focaccia",
    imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80",
    menuUrl: "/menu?tab=veg",
    tiltClass: "-rotate-2",
  },
];

/** 09 · At Oasis This Week — "Every Night Has a Mood" (original: `CM`). */
export default function Moods() {
  const [active, setActive] = useState<Mood>(MOODS[0]);
  const [paused, setPaused] = useState(false);
  const loop = [...MOODS, ...MOODS];

  return (
    <section className="bg-pearl py-8 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[28px] sm:rounded-[32px] bg-burgundy text-pearl border border-champagne/40 shadow-hearth-card overflow-hidden py-7 sm:py-14 space-y-5 sm:space-y-8">
          <div className="px-6 sm:px-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.2em] text-champagne font-extrabold">
                <Sparkles className="w-3.5 h-3.5 text-champagne" />
                <span>09 · AT OASIS THIS WEEK</span>
              </span>
              <h2 className="font-anton uppercase text-3xl sm:text-5xl text-pearl mt-1">EVERY NIGHT HAS A MOOD</h2>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-obsidian/55 border border-champagne/35 text-xs text-champagne font-bold self-start md:self-auto">
              <Clock className="w-3.5 h-3.5" />
              <span>Hover or tap a card to explore &amp; filter</span>
            </div>
          </div>
          <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="overflow-hidden py-3">
            <div
              style={{
                display: "flex",
                gap: "1.25rem",
                width: "max-content",
                animation: "oasisMoodMarquee 32s linear infinite",
                animationPlayState: paused ? "paused" : "running",
              }}
              className="px-4"
            >
              {loop.map((l, c) => {
                const isActive = active.id === l.id;
                return (
                  <button
                    key={`${l.id}-${c}`}
                    type="button"
                    onMouseEnter={() => {
                      setActive(l);
                      setPaused(true);
                    }}
                    onClick={() => {
                      setActive(l);
                      setPaused((h) => !h);
                    }}
                    className={`group text-left w-64 sm:w-72 rounded-2xl bg-charcoal border transition-all duration-300 overflow-hidden shrink-0 ${isActive ? "rotate-0 -translate-y-2 border-champagne shadow-crimson-glow" : `${l.tiltClass} border-champagne/30 hover:rotate-0 hover:-translate-y-2 hover:border-champagne`}`}
                  >
                    <div className="relative h-36 overflow-hidden bg-obsidian">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={l.imageUrl}
                        alt={l.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-obsidian/90 border border-champagne/40 text-champagne text-[10px] font-extrabold uppercase tracking-wider">
                        {l.dayTag}
                      </span>
                      <span
                        className={`absolute bottom-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isActive ? "bg-crimson text-pearl" : "bg-obsidian/85 text-champagne group-hover:bg-crimson group-hover:text-pearl"}`}
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="p-4 space-y-1">
                      <h3 className="font-bitter text-lg font-black text-pearl">{l.title}</h3>
                      <p className="text-xs text-alabaster/75 line-clamp-2 leading-relaxed">{l.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="px-6 sm:px-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-obsidian/85 border border-champagne/40 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="text-[11px] font-label uppercase tracking-[0.2em] text-champagne font-bold">
                    {active.dayTag} SPOTLIGHT · {active.title}
                  </span>
                  <p className="font-bitter text-lg sm:text-xl font-black text-pearl">{active.recommendation}</p>
                  <p className="text-xs text-alabaster/80">{active.pairing}</p>
                </div>
                <Link
                  href={active.menuUrl}
                  className="self-start md:self-auto shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-crimson hover:bg-pearl text-pearl hover:text-obsidian font-label text-xs font-extrabold shadow-crimson-glow transition-colors"
                >
                  <span>Filter Menu for {active.title}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes oasisMoodMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
