"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useCart, useToast } from "@/lib/oasis/providers";
import { findPizza, presetItem } from "@/lib/oasis/helpers";
import type { Pizza } from "@/lib/oasis/catalog";

type Pairing = {
  id: string;
  num: string;
  title: string;
  note: string;
  price: number;
  imageUrl: string;
  keyword: string;
};

const PAIRINGS: Pairing[] = [
  {
    id: "pair-01",
    num: "01",
    title: "Truffle Garlic Knots",
    note: "Warm braided dough knotted in white truffle butter & roasted confit garlic.",
    price: 169,
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80",
    keyword: "Truffle",
  },
  {
    id: "pair-02",
    num: "02",
    title: "Wood-Fired Focaccia",
    note: "Sea salt & wild rosemary hearth bread served alongside crushed San Marzano.",
    price: 189,
    imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=500&q=80",
    keyword: "Margherita",
  },
  {
    id: "pair-03",
    num: "03",
    title: "Sicilian Blood Lemonade",
    note: "Sparkling Etna blood orange citrus, fresh crushed mint & raw cane sugar.",
    price: 129,
    imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=80",
    keyword: "Verde",
  },
  {
    id: "pair-04",
    num: "04",
    title: "Espresso Tiramisu Cup",
    note: "Velvety mascarpone zabaglione dusted with dark cocoa over roast savoiardi.",
    price: 219,
    imageUrl: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=500&q=80",
    keyword: "BBQ",
  },
  {
    id: "pair-05",
    num: "05",
    title: "Calabrian Chilli Honey Dip",
    note: "Wildflower golden honey infused with crushed smoky Calabria chillies.",
    price: 79,
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80",
    keyword: "Peri-Peri",
  },
  {
    id: "pair-06",
    num: "06",
    title: "Charred Sweet Corn Ribs",
    note: "Oven-blistered corn ribs brushed with smoked paprika lime aioli.",
    price: 159,
    imageUrl: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=500&q=80",
    keyword: "Farmhouse",
  },
  {
    id: "pair-07",
    num: "07",
    title: "Pesto Mozzarella Bombs",
    note: "Crispy wood-baked dough spheres filled with oozing pesto & mozzarella.",
    price: 199,
    imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=80",
    keyword: "Verde",
  },
  {
    id: "pair-08",
    num: "08",
    title: "Roasted Garlic Aioli Dip",
    note: "Whipped velvety garlic herb crust-dipper finished with lemon zest.",
    price: 69,
    imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=500&q=80",
    keyword: "Margherita",
  },
];

const RIBBON = "TRUFFLE GARLIC KNOTS · WOOD-FIRED FOCACCIA · SICILIAN LEMONADE · TIRAMISU CUP · CHILLI HONEY DIP · ";

/** "05 · Chef's Pairings & Sides Reel" with the wavy marquee ribbon (original: `NM`). */
export default function Sides({ pizzas }: { pizzas: Pizza[] }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const reelRef = useRef<HTMLDivElement>(null);
  const metrics = useRef({ stepWidth: 320, maxScroll: 1 });
  const [index, setIndex] = useState(0);
  const [tilt, setTilt] = useState(0);

  useEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;
    const measure = () => {
      const card = reel.querySelector<HTMLElement>("[data-reel-card]");
      metrics.current = {
        stepWidth: (card?.offsetWidth || 290) + 20,
        maxScroll: Math.max(1, reel.scrollWidth - reel.clientWidth),
      };
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(reel);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;
    let last = reel.scrollLeft;
    let timer: number | null = null;
    const onScroll = () => {
      const x = reel.scrollLeft;
      const delta = x - last;
      last = x;
      setTilt(Math.max(-4, Math.min(4, delta * 0.12)));
      const { stepWidth } = metrics.current;
      setIndex(Math.min(PAIRINGS.length - 1, Math.max(0, Math.round(x / stepWidth))));
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setTilt(0), 120);
    };
    reel.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      reel.removeEventListener("scroll", onScroll);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const step = (dir: number) => {
    const reel = reelRef.current;
    if (reel) reel.scrollBy({ left: dir * metrics.current.stepWidth, behavior: "smooth" });
  };

  const addPairing = (p: Pairing) => {
    const pizza = findPizza(pizzas, p.keyword);
    if (!pizza) return;
    addItem(presetItem(pizza, { overrideName: p.title, overridePrice: p.price, quantity: 1 }), true);
    showToast(`Added "${p.title}" pairing to your order!`, "success");
  };

  const progress = ((index + 1) / PAIRINGS.length) * 100;

  return (
    <section className="bg-pearl text-obsidian pb-8 sm:pb-20 overflow-hidden">
      <div className="bg-obsidian border-b border-burgundy/40 py-2 overflow-hidden">
        <svg viewBox="0 0 1440 86" className="w-full h-14 sm:h-16 select-none" aria-hidden="true">
          <defs>
            <path id="oasis-wave-ribbon-path" d="M -120 45 Q 180 12, 480 45 T 1080 45 T 1680 45 T 2280 45" />
          </defs>
          <text fill="#D8B26E" fontSize="15" fontWeight="800" letterSpacing="3" className="font-label uppercase">
            <textPath href="#oasis-wave-ribbon-path" startOffset="0%">
              {`${RIBBON}${RIBBON}${RIBBON}`}
              <animate attributeName="startOffset" from="0%" to="-33%" dur="22s" repeatCount="indefinite" />
            </textPath>
          </text>
        </svg>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-16 space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-label text-xs uppercase tracking-[0.2em] text-crimson font-extrabold block mb-1">
              05 · Chef&apos;s Pairings &amp; Sides Reel
            </span>
            <h2 className="font-anton uppercase text-3xl sm:text-5xl text-obsidian">SIDES BUILT TO DIP &amp; POUR</h2>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="font-anton text-lg text-obsidian tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(PAIRINGS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous pairing"
              className="w-10 h-10 rounded-full bg-alabaster hover:bg-obsidian hover:text-pearl border border-burgundy/25 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next pairing"
              className="w-10 h-10 rounded-full bg-obsidian hover:bg-crimson text-pearl flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div ref={reelRef} className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-none">
          {PAIRINGS.map((p) => (
            <article
              key={p.id}
              data-reel-card
              style={{ transform: `rotate(${tilt}deg)`, transition: "transform 160ms ease-out" }}
              className="snap-start shrink-0 w-[275px] sm:w-[300px] bg-alabaster rounded-3xl border border-burgundy/25 overflow-hidden shadow-warm-md flex flex-col justify-between group"
            >
              <div className="relative h-44 overflow-hidden bg-obsidian">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.imageUrl}
                  alt={p.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute -bottom-3 right-4 font-anton text-6xl text-crimson drop-shadow-[0_4px_12px_rgba(11,10,12,0.85)] select-none leading-none">
                  {p.num}
                </span>
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bitter text-xl font-black text-obsidian">{p.title}</h3>
                  <p className="text-xs text-charcoal/80 mt-1 leading-relaxed">{p.note}</p>
                </div>
                <div className="pt-3 border-t border-burgundy/15 flex items-center justify-between">
                  <span className="font-bitter text-xl font-black text-burgundy tabular-nums">₹{p.price}</span>
                  <button
                    type="button"
                    onClick={() => addPairing(p)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-crimson hover:bg-burgundy text-pearl text-xs font-extrabold shadow-sm transition-colors active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="w-full h-1.5 rounded-full bg-alabaster border border-burgundy/20 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-burgundy via-crimson to-champagne rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </section>
  );
}
