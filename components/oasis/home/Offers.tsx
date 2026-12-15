"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from "lucide-react";
import { useCart, useToast } from "@/lib/oasis/providers";
import { findPizza, presetItem } from "@/lib/oasis/helpers";
import type { Pizza } from "@/lib/oasis/catalog";

type Offer = {
  id: string;
  sealText: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  price: number;
  mrp: number;
  imageUrl: string;
  keyword: string;
  includes: string;
};

const OFFERS: Offer[] = [
  {
    id: "offer-weekend-30",
    sealText: "UP TO SAVE 30%",
    eyebrow: "06 · WEEKEND HEARTH SPECIAL",
    title: "The Royal Burgundy Feast Box",
    subtitle: "2 Signature Wood-Fired Pies + Truffle Garlic Knots + 2 Sicilian Lemonades",
    price: 899,
    mrp: 1285,
    imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=700&q=80",
    keyword: "Margherita",
    includes: "Includes FREE doorstep delivery & extra chilli honey drizzle",
  },
  {
    id: "offer-midnight-25",
    sealText: "SAVE ₹220 TONIGHT",
    eyebrow: "06 · MIDNIGHT OVEN DROP",
    title: "Double Cheese Burst & Cooler Combo",
    subtitle: "Fiery Peri-Peri Paneer + Espresso Tiramisu Cup + Sparkling Blood Orange Cooler",
    price: 629,
    mrp: 849,
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80",
    keyword: "Peri-Peri",
    includes: "Baked fresh up to 23:30 · Sealed hot craft box",
  },
  {
    id: "offer-garden-20",
    sealText: "PURE VEG VALUE",
    eyebrow: "06 · SUNDAY TABLE PROMO",
    title: "Artisan Garden Trio Spread",
    subtitle: "Truffle Cremini Melt + Verde Pesto Genovese + Wood-Fired Rosemary Focaccia",
    price: 849,
    mrp: 1099,
    imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80",
    keyword: "Truffle",
    includes: "48-hour sourdough bases · 100% Vegetarian kitchen",
  },
];

/** "06 · Weekend Hearth Special" offers carousel (original: `_M`). */
export default function Offers({ pizzas }: { pizzas: Pizza[] }) {
  const [index, setIndex] = useState(0);
  const { addItem } = useCart();
  const { showToast } = useToast();
  const offer = OFFERS[index];

  const orderNow = () => {
    const pizza = findPizza(pizzas, offer.keyword);
    if (!pizza) return;
    addItem(presetItem(pizza, { overrideName: offer.title, overridePrice: offer.price, quantity: 1 }), true);
    showToast(`Added "${offer.title}" weekend offer to your order!`, "success");
  };

  return (
    <section className="bg-pearl py-8 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-[28px] sm:rounded-[32px] bg-burgundy text-pearl overflow-hidden border border-champagne/40 shadow-hearth-card p-5 sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            style={{
              background:
                "repeating-conic-gradient(from 0deg at 75% 50%, rgba(216,178,110,0.06) 0deg 10deg, transparent 10deg 22deg)",
            }}
            className="pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-obsidian/40 blur-[90px]"
          />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-label uppercase tracking-[0.2em] text-champagne font-extrabold">
                  <Sparkles className="w-3.5 h-3.5 text-champagne" />
                  <span>{offer.eyebrow}</span>
                </span>
                <span className="px-3.5 py-1 rounded-full border-2 border-dashed border-champagne text-champagne bg-obsidian/45 font-label text-xs font-black uppercase tracking-wider">
                  {offer.sealText}
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24 }}
                  className="space-y-3"
                >
                  <h2 className="font-anton uppercase text-3xl sm:text-5xl text-pearl leading-[1.02]">{offer.title}</h2>
                  <p className="font-body text-sm sm:text-base text-pearl/90 max-w-xl">{offer.subtitle}</p>
                  <p className="text-xs text-champagne font-semibold">{offer.includes}</p>
                  <div className="flex items-baseline gap-3 pt-1">
                    <span className="font-bitter text-4xl font-black text-champagne tabular-nums">₹{offer.price}</span>
                    <span className="text-sm text-pearl/65 line-through tabular-nums">₹{offer.mrp}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-basil text-pearl text-[11px] font-extrabold">
                      Save ₹{offer.mrp - offer.price}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={orderNow}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-obsidian hover:bg-crimson text-champagne hover:text-pearl border border-champagne/40 font-label text-sm font-extrabold shadow-lg transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Order Now</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIndex((i) => (i - 1 + OFFERS.length) % OFFERS.length)}
                    aria-label="Previous offer"
                    className="w-10 h-10 rounded-full bg-obsidian/60 hover:bg-obsidian text-pearl border border-champagne/35 flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndex((i) => (i + 1) % OFFERS.length)}
                    aria-label="Next offer"
                    className="w-10 h-10 rounded-full bg-obsidian/60 hover:bg-obsidian text-pearl border border-champagne/35 flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-60 h-60 sm:w-72 sm:h-72 rounded-full p-2.5 bg-obsidian/80 border-2 border-champagne/60 shadow-2xl">
                <motion.img
                  key={offer.imageUrl}
                  src={offer.imageUrl}
                  alt={offer.title}
                  animate={{ rotate: [0, 360] }}
                  transition={{ repeat: Infinity, duration: 36, ease: "linear" }}
                  className="w-full h-full object-cover rounded-full"
                />
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-crimson border border-champagne/50 text-pearl text-xs font-extrabold whitespace-nowrap shadow-crimson-glow">
                  Weekend Offer #{index + 1}
                </div>
              </div>
              <div className="flex items-center gap-2 mt-7">
                {OFFERS.map((o, i) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`View offer ${i + 1}`}
                    className={`h-2.5 rounded-full transition-all ${i === index ? "w-8 bg-champagne" : "w-2.5 bg-pearl/40 hover:bg-pearl/70"}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
