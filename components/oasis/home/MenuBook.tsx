"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, Flame, Plus } from "lucide-react";
import type { Pizza } from "@/lib/oasis/catalog";
import { findPizza, presetItem } from "@/lib/oasis/helpers";
import { useCart, useToast } from "@/lib/oasis/providers";

type BookEntry = { id: string; name: string; note: string; price: number; keyword: string };
type BookChapter = {
  id: string;
  chapterNum: string;
  label: string;
  title: string;
  story: string;
  imageUrl: string;
  entries: BookEntry[];
};

/** 07 · Interactive Leather-Bound Edition — "The Menu, Open the Book" (original: `kM`). */
export default function MenuBook({ pizzas }: { pizzas: Pizza[] }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [spread, setSpread] = useState(0);
  const autoOpened = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);

  const chapters = useMemo<BookChapter[]>(() => {
    const first = pizzas.slice(0, 3);
    const rest = pizzas.slice(3);
    return [
      {
        id: "signature",
        chapterNum: "I",
        label: "Signature Classics",
        title: "Signature Wood-Fired Classics",
        story:
          "Slow-fermented 48-hour dough charred on volcanic deck stone at 878°F and topped immediately with cold-milled San Marzano tomatoes.",
        imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=700&q=80",
        entries: (first.length ? first : pizzas).map((b) => ({
          id: b._id,
          name: b.name,
          note: `${b.defaultBase?.name || "Hand-Tossed"} · ${b.defaultCheese?.name || "Mozzarella"}`,
          price: b.basePrice,
          keyword: b.name,
        })),
      },
      {
        id: "artisan-veg",
        chapterNum: "II",
        label: "Artisan Veg",
        title: "Artisan Garden & Herb Creations",
        story:
          "Seasonal market greens, stoneground wheat crusts, Ligurian pine-nut pesto, and roasted cremini mushrooms layered in pure vegetarian kitchen zones.",
        imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80",
        entries: [
          ...rest.map((b) => ({
            id: b._id,
            name: b.name,
            note: `${b.defaultSauce?.name || "Herb Pesto"} · ${b.defaultCheese?.name || "Mozzarella"}`,
            price: b.basePrice,
            keyword: b.name,
          })),
          {
            id: "book-herb-burrata",
            name: "Burrata & Heirloom Basil Reserve",
            note: "Creamy pulled burrata · blistered cherry tomato confit",
            price: 469,
            keyword: "Margherita",
          },
        ],
      },
      {
        id: "fiery-spicy",
        chapterNum: "III",
        label: "Fiery & Spicy",
        title: "Blistered Peri-Peri & Smoky Hearth",
        story:
          "Bold Calabria chilli heat, hickory chipotle marinades, marinated cottage cheese, and molten sharp cheddar inside hand-stuffed rims.",
        imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80",
        entries: [
          { id: "book-peri", name: "Fiery Peri-Peri Paneer", note: "Double Cheese Burst · Calabrian peri-peri · jalapenos", price: 479, keyword: "Peri-Peri" },
          { id: "book-bbq", name: "Smoky Chipotle BBQ Fiesta", note: "Hickory BBQ glaze · charred red onions · aged cheddar", price: 449, keyword: "BBQ" },
          { id: "book-diavola", name: "Hot Honey Chilli Diavola (Veg)", note: "Red chilli oil drizzle · pickled jalapenos · fior di latte", price: 419, keyword: "Peri-Peri" },
        ],
      },
      {
        id: "sides-dips",
        chapterNum: "IV",
        label: "Sides & Dips",
        title: "Hearth Knots, Focaccia & Craft Dips",
        story:
          "Small-batch sourdough sides pulled straight from our oak deck to soak up every last drop of herb oil and marinara.",
        imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80",
        entries: [
          { id: "book-knots", name: "Truffle Garlic Knots (4 pcs)", note: "White truffle butter & warm Marinara cup", price: 169, keyword: "Truffle" },
          { id: "book-focaccia", name: "Wood-Fired Rosemary Focaccia", note: "Flaky Maldon sea salt & olive oil emulsion", price: 189, keyword: "Margherita" },
          { id: "book-bombs", name: "Pesto Mozzarella Dough Bombs", note: "6 crispy molten basil pesto dough bites", price: 199, keyword: "Verde" },
          { id: "book-honey-dip", name: "Calabrian Chilli Honey Dip", note: "Infused wildflower crust-dipping glaze", price: 79, keyword: "Peri-Peri" },
        ],
      },
      {
        id: "desserts-drinks",
        chapterNum: "V",
        label: "Desserts & Drinks",
        title: "Sweet Finishes & Cold-Pressed Sips",
        story:
          "Bright Sicilian blood-orange coolers and slow-set dark espresso tiramisu cups crafted each morning for midnight delivery.",
        imageUrl: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=700&q=80",
        entries: [
          { id: "book-tiramisu", name: "Espresso Tiramisu Cup", note: "Mascarpone crema · cocoa dust · savoiardi soak", price: 219, keyword: "BBQ" },
          { id: "book-lemonade", name: "Sicilian Blood-Orange Lemonade", note: "Pressed blood orange · sparkling garden mint", price: 129, keyword: "Verde" },
          { id: "book-brownie", name: "878°F Cast-Iron Chocolate Tart", note: "Warm sea-salt dark ganache tart", price: 239, keyword: "Margherita" },
        ],
      },
    ];
  }, [pizzas]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !autoOpened.current && spread === 0) {
          autoOpened.current = true;
          window.setTimeout(() => {
            setSpread((j) => (j === 0 ? 1 : j));
          }, 550);
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [spread]);

  const chapter = spread > 0 ? chapters[spread - 1] : null;

  const addEntry = (m: BookEntry) => {
    const pizza = findPizza(pizzas, m.keyword);
    if (pizza) {
      addItem(presetItem(pizza, { overrideName: m.name, overridePrice: m.price, quantity: 1 }), true);
      showToast(`Added "${m.name}" from Menu Book!`, "success");
    }
  };

  return (
    <section ref={sectionRef} className="bg-obsidian text-pearl py-8 sm:py-24 border-y border-burgundy/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.2em] text-champagne font-extrabold">
              <BookOpen className="w-3.5 h-3.5 text-crimson" />
              <span>07 · Interactive Leather-Bound Edition</span>
            </span>
            <h2 className="font-anton uppercase text-3xl sm:text-5xl text-pearl mt-1">THE MENU — OPEN THE BOOK</h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSpread(0)}
              className={`px-3 py-1.5 rounded-full text-xs font-label font-bold transition-colors ${spread === 0 ? "bg-champagne text-obsidian" : "bg-charcoal text-pearl/80 hover:text-champagne border border-burgundy/40"}`}
            >
              Cover
            </button>
            {chapters.map((m, x) => {
              const b = x + 1;
              const active = spread === b;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSpread(b)}
                  className={`px-3 py-1.5 rounded-full text-xs font-label font-bold transition-colors ${active ? "bg-crimson text-pearl shadow-crimson-glow" : "bg-charcoal text-pearl/80 hover:text-champagne border border-burgundy/40"}`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {spread === 0 ? (
              <motion.div
                key="book-cover"
                initial={{ opacity: 0, rotateY: -8 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: 8 }}
                transition={{ duration: 0.35 }}
                style={{ transform: "none" }}
                className="max-w-md mx-auto rounded-3xl bg-gradient-to-br from-charcoal via-obsidian to-charcoal border-2 border-champagne/65 shadow-[0_30px_70px_rgba(0,0,0,0.8)] p-5 sm:p-10 text-center space-y-4 sm:space-y-6"
              >
                <div className="border border-champagne/35 rounded-2xl p-6 space-y-5">
                  <div className="w-16 h-16 rounded-full bg-crimson border border-champagne/60 mx-auto flex items-center justify-center shadow-crimson-glow">
                    <Flame className="w-8 h-8 text-champagne" />
                  </div>
                  <span className="block text-[11px] font-label uppercase tracking-[0.28em] text-champagne">
                    Oasis Pizza · 878°F Wood-Fired
                  </span>
                  <h3 className="font-headline text-3xl sm:text-4xl font-black text-pearl leading-tight">
                    The Hearth <span className="italic text-champagne">Book</span>
                  </h3>
                  <p className="text-xs text-alabaster/75 leading-relaxed">
                    Five curated chapters of 100% Pure Veg sourdough pies, hearth knots, fiery spice creations &amp; midnight desserts.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSpread(1)}
                    className="w-full py-3.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-xs font-extrabold uppercase tracking-wider shadow-crimson-glow transition-colors"
                  >
                    Open Chapter I →
                  </button>
                </div>
              </motion.div>
            ) : (
              chapter && (
                <motion.div
                  key={chapter.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="bg-pearl text-obsidian rounded-3xl border-2 border-champagne/55 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
                >
                  <div className="md:col-span-5 bg-alabaster p-6 sm:p-8 border-b md:border-b-0 md:border-r border-burgundy/20 flex flex-col justify-between gap-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs font-label uppercase tracking-[0.2em] text-burgundy font-bold">
                        <span>Chapter {chapter.chapterNum}</span>
                        <span>Pure Veg Kitchen</span>
                      </div>
                      <div className="relative h-44 sm:h-52 rounded-2xl overflow-hidden border border-burgundy/25 shadow-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={chapter.imageUrl} alt={chapter.title} loading="lazy" className="w-full h-full object-cover" />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent"
                        />
                      </div>
                      <h3 className="font-headline text-2xl sm:text-3xl font-black text-obsidian leading-tight">{chapter.title}</h3>
                      <p className="font-body text-xs sm:text-sm text-charcoal/80 leading-relaxed">{chapter.story}</p>
                    </div>
                    <div className="pt-3 border-t border-burgundy/15 flex items-center justify-between text-[11px] font-bold text-burgundy">
                      <span>
                        Spread {spread} of {chapters.length}
                      </span>
                      <span>878°F Baked Fresh</span>
                    </div>
                  </div>
                  <div className="md:col-span-7 bg-pearl p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-burgundy/15">
                        <span className="font-label text-xs uppercase tracking-[0.18em] text-crimson font-extrabold">{chapter.label}</span>
                        <span className="text-[11px] text-charcoal/70 font-semibold">Tap + for instant bag add</span>
                      </div>
                      <div className="space-y-4">
                        {chapter.entries.map((m) => (
                          <div key={m.id} className="flex items-start justify-between gap-3 group">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-baseline gap-2">
                                <span aria-label="100% Pure Veg" className="w-2.5 h-2.5 rounded-full bg-basil shrink-0 translate-y-[-1px]" />
                                <h4 className="font-bitter font-bold text-sm sm:text-base text-obsidian shrink-0 max-w-[68%] truncate">{m.name}</h4>
                                <span aria-hidden="true" className="flex-1 border-b border-dotted border-burgundy/35 hidden sm:block" />
                                <span className="font-bitter font-black text-sm sm:text-base text-burgundy tabular-nums shrink-0 ml-auto">
                                  ₹{m.price}
                                </span>
                              </div>
                              <p className="text-xs text-charcoal/75 mt-0.5 pl-4">{m.note}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => addEntry(m)}
                              aria-label={`Add ${m.name} to cart`}
                              className="shrink-0 w-8 h-8 rounded-full bg-obsidian hover:bg-crimson text-champagne hover:text-pearl flex items-center justify-center transition-colors shadow-sm"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-burgundy/15 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSpread((m) => Math.max(0, m - 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-burgundy/25 text-obsidian hover:border-crimson text-xs font-bold transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>{spread === 1 ? "Close Cover" : "Previous Spread"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpread((m) => (m < chapters.length ? m + 1 : 0))}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-crimson hover:bg-burgundy text-pearl text-xs font-extrabold shadow-sm transition-colors"
                      >
                        <span>{spread === chapters.length ? "Back to Cover" : "Turn Page"}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
