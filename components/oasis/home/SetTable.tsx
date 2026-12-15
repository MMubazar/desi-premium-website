"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Sparkles, Trash2, Utensils } from "lucide-react";
import type { Pizza } from "@/lib/oasis/catalog";
import { findPizza, presetItem } from "@/lib/oasis/helpers";
import { useCart, useToast } from "@/lib/oasis/providers";

type Category = "all" | "signature" | "spicy" | "cheese" | "sides";
type TableItem = {
  id: string;
  name: string;
  category: Exclude<Category, "all">;
  price: number;
  imageUrl: string;
  subtitle: string;
  catalogPizza?: Pizza;
};
type Seat = { slotIndex: number; item: TableItem; quantity: number };

// Original: `gM` — sides & drinks.
const SIDES = [
  {
    id: "side-truffle-knots",
    name: "Truffle Garlic Knots",
    price: 169,
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80",
    subtitle: "4 wood-baked sourdough knots brushed with white truffle oil",
    catalogKeyword: "Truffle",
  },
  {
    id: "side-focaccia",
    name: "Wood-Fired Focaccia",
    price: 189,
    imageUrl: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=400&q=80",
    subtitle: "Sea salt, rosemary & warm San Marzano dipping cup",
    catalogKeyword: "Margherita",
  },
  {
    id: "side-lemonade",
    name: "Sicilian Blood Lemonade",
    price: 129,
    imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=400&q=80",
    subtitle: "Cold-pressed blood orange & sparkling mint cooler",
    catalogKeyword: "Verde",
  },
  {
    id: "side-tiramisu",
    name: "Espresso Tiramisu Cup",
    price: 219,
    imageUrl: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=400&q=80",
    subtitle: "Mascarpone crema layered over dark cocoa espresso",
    catalogKeyword: "BBQ",
  },
];

// Original: `bM` — plate seat positions around the table.
const SEATS = [
  { top: "14%", left: "50%" },
  { top: "31%", left: "83%" },
  { top: "69%", left: "83%" },
  { top: "86%", left: "50%" },
  { top: "69%", left: "17%" },
  { top: "31%", left: "17%" },
];

const FILTERS: { id: Category; label: string }[] = [
  { id: "all", label: "All Plates" },
  { id: "signature", label: "Signature" },
  { id: "spicy", label: "Spicy Fire" },
  { id: "cheese", label: "Cheese Melt" },
  { id: "sides", label: "Sides & Drinks" },
];

/** Original: `yM` — "Set Your Own Table" pre-order composer. */
export default function SetTable({ pizzas }: { pizzas: Pizza[] }) {
  const { addItem, openCartDrawer } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const [filter, setFilter] = useState<Category>("all");
  const [seats, setSeats] = useState<Seat[]>([]);

  const items = useMemo<TableItem[]>(() => {
    const pizzaItems: TableItem[] = pizzas.map((p) => {
      const tags = (p.tags || []).join(" ").toLowerCase();
      const category = tags.includes("spicy") ? "spicy" : tags.includes("cheese") || tags.includes("white") ? "cheese" : "signature";
      return {
        id: p._id,
        name: p.name,
        category,
        price: p.basePrice,
        imageUrl: p.imageUrl,
        subtitle: `${p.defaultBase?.name || "Sourdough"} · ${p.defaultCheese?.name || "Mozzarella"}`,
        catalogPizza: p,
      };
    });
    const sideItems: TableItem[] = SIDES.map((s) => ({
      id: s.id,
      name: s.name,
      category: "sides",
      price: s.price,
      imageUrl: s.imageUrl,
      subtitle: s.subtitle,
      catalogPizza: findPizza(pizzas, s.catalogKeyword),
    }));
    return [...pizzaItems, ...sideItems];
  }, [pizzas]);

  const visible = useMemo(() => (filter === "all" ? items : items.filter((i) => i.category === filter)), [items, filter]);

  const addToTable = (item: TableItem) => {
    setSeats((cur) => {
      if (cur.find((s) => s.item.id === item.id)) return cur.map((s) => (s.item.id === item.id ? { ...s, quantity: s.quantity + 1 } : s));
      const used = new Set(cur.map((s) => s.slotIndex));
      const free = [0, 1, 2, 3, 4, 5].find((i) => !used.has(i));
      if (free === undefined) {
        showToast("All 6 plates on your table are set — tap an existing dish or increment its count!", "info");
        return cur;
      }
      return [...cur, { slotIndex: free, item, quantity: 1 }];
    });
  };

  const removeOne = (id: string) => {
    setSeats((cur) => cur.map((s) => (s.item.id === id ? { ...s, quantity: s.quantity - 1 } : s)).filter((s) => s.quantity > 0));
  };

  const subtotal = seats.reduce((n, s) => n + s.item.price * s.quantity, 0);
  const totalQty = seats.reduce((n, s) => n + s.quantity, 0);

  const sendTable = (toCheckout: boolean) => {
    if (seats.length === 0) {
      showToast("Tap + on any pizza or side to set your table first.", "warning");
      return;
    }
    seats.forEach((s) => {
      const p = s.item.catalogPizza || findPizza(pizzas);
      if (p) addItem(presetItem(p, { overrideName: s.item.name, overridePrice: s.item.price, quantity: s.quantity }), false);
    });
    showToast(`Added ${totalQty} item(s) from your table to the bag!`, "success");
    if (toCheckout) router.push("/checkout");
    else openCartDrawer();
  };

  return (
    <section id="set-your-table" className="hidden md:block bg-pearl text-obsidian py-14 sm:py-20 border-b border-burgundy/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.2em] text-crimson font-extrabold">
              <Utensils className="w-3.5 h-3.5" />
              <span>02 · Interactive Pre-Order Composer</span>
            </span>
            <h2 className="font-anton uppercase text-3xl sm:text-4xl lg:text-5xl text-obsidian tracking-tight">Set Your Own Table</h2>
          </div>
          <p className="font-body text-sm text-charcoal/80 max-w-md">
            Tap any craft pizza or wood-fired side to drop it onto a live plate setting, then send the entire table to checkout in one click.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-alabaster rounded-3xl border border-burgundy/25 p-5 sm:p-6 shadow-hearth-card flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-xs font-label uppercase tracking-wider text-burgundy font-bold mb-4">
              <span>{seats.length} / 6 Seats Set</span>
              {seats.length > 0 && (
                <button type="button" onClick={() => setSeats([])} className="inline-flex items-center gap-1 text-crimson hover:text-obsidian transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
            <div className="relative w-full max-w-[360px] aspect-square mx-auto">
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full bg-gradient-to-br from-charcoal to-obsidian border-4 border-champagne/40 shadow-[inset_0_0_50px_rgba(107,18,38,0.5),0_20px_45px_rgba(11,10,12,0.3)]"
              />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-burgundy/35 border border-champagne/50 flex flex-col items-center justify-center text-center p-2 z-10">
                <Sparkles className="w-4 h-4 text-champagne mb-0.5" />
                <span className="font-bitter text-[11px] font-black text-pearl leading-tight">Your Oasis Table</span>
                <span className="text-[10px] text-champagne font-bold tabular-nums mt-0.5">₹{subtotal}</span>
              </div>
              {SEATS.map((pos, i) => {
                const seat = seats.find((s) => s.slotIndex === i);
                return (
                  <div key={i} style={{ top: pos.top, left: pos.left }} className="absolute -translate-x-1/2 -translate-y-1/2 z-20">
                    <AnimatePresence mode="wait">
                      {seat ? (
                        <motion.div
                          key={seat.item.id}
                          initial={{ scale: 0.4, opacity: 0, y: -14 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          exit={{ scale: 0.4, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 320, damping: 18 }}
                          className="relative group"
                        >
                          <button
                            type="button"
                            onClick={() => addToTable(seat.item)}
                            title={`${seat.item.name} — tap to add another`}
                            className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full border-2 border-champagne bg-obsidian overflow-hidden shadow-lg"
                          >
                            <img src={seat.item.imageUrl} alt={seat.item.name} className="w-full h-full object-cover" />
                          </button>
                          <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-crimson text-pearl text-[10px] font-extrabold shadow-sm tabular-nums">
                            ×{seat.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeOne(seat.item.id)}
                            aria-label={`Remove one ${seat.item.name}`}
                            className="absolute -bottom-1 -left-1 w-5 h-5 rounded-full bg-obsidian border border-champagne/60 text-pearl hover:bg-crimson flex items-center justify-center shadow"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                        </motion.div>
                      ) : (
                        <div
                          aria-label={`Open plate seat ${i + 1}`}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-dashed border-champagne/35 bg-charcoal/55 flex items-center justify-center text-[10px] font-bold text-champagne/60"
                        >
                          #{i + 1}
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => {
                const on = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-label font-bold transition-colors ${on ? "bg-obsidian text-champagne shadow-sm" : "bg-alabaster text-obsidian border border-burgundy/20 hover:border-crimson"}`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
            <div data-lenis-prevent className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {visible.map((item) => {
                const seat = seats.find((s) => s.item.id === item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-2xl border transition-colors flex items-center justify-between gap-3 ${seat ? "bg-alabaster border-crimson shadow-sm" : "bg-alabaster/70 border-burgundy/20 hover:border-crimson/60"}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-xl object-cover shrink-0 border border-burgundy/20" loading="lazy" />
                      <div className="min-w-0">
                        <p className="font-serif font-bold text-sm text-obsidian truncate">{item.name}</p>
                        <p className="text-[11px] text-charcoal/75 truncate">{item.subtitle}</p>
                        <span className="text-xs font-extrabold text-burgundy tabular-nums">₹{item.price}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToTable(item)}
                      aria-label={`Add ${item.name} to table`}
                      className="shrink-0 w-9 h-9 rounded-full bg-crimson hover:bg-burgundy text-pearl flex items-center justify-center shadow-sm transition-transform active:scale-90"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-3 lg:sticky lg:top-28 bg-obsidian text-pearl rounded-3xl border border-burgundy/55 p-5 shadow-hearth-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-burgundy/40">
              <div>
                <span className="text-[10px] font-label uppercase tracking-[0.2em] text-champagne block">Live Pre-Order Ticket</span>
                <h3 className="font-anton uppercase text-2xl text-pearl tracking-wide">YOUR TABLE</h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-charcoal border border-champagne/40 text-champagne text-xs font-extrabold tabular-nums">{totalQty}</span>
            </div>
            {seats.length === 0 ? (
              <div className="py-8 text-center space-y-2 text-xs text-alabaster/70">
                <Utensils className="w-7 h-7 mx-auto text-champagne/60" />
                <p>No plates set yet. Tap + on any menu item to start building your feast.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1" data-lenis-prevent>
                {seats.map((s) => (
                  <div key={s.item.id} className="flex items-center justify-between gap-2 text-xs pb-2 border-b border-burgundy/25 last:border-b-0">
                    <div className="min-w-0">
                      <p className="font-bold text-pearl truncate">
                        {s.quantity}× {s.item.name}
                      </p>
                      <span className="text-[11px] text-alabaster/70 tabular-nums">₹{s.item.price} each</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-bold text-champagne tabular-nums">₹{s.item.price * s.quantity}</span>
                      <button
                        type="button"
                        onClick={() => removeOne(s.item.id)}
                        aria-label={`Remove ${s.item.name}`}
                        className="w-5 h-5 rounded-full bg-charcoal hover:bg-crimson text-pearl flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="pt-3 border-t border-burgundy/40 space-y-2 text-xs">
              <div className="flex justify-between text-alabaster/80">
                <span>Delivery Threshold (₹500+)</span>
                <span className={subtotal >= 500 ? "text-basil font-extrabold" : "text-champagne font-bold"}>
                  {subtotal >= 500 ? "FREE Unlocked!" : subtotal === 0 ? "₹40 Std" : `₹${500 - subtotal} away`}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="font-bold text-pearl">Table Subtotal</span>
                <span className="font-bitter text-2xl font-black text-champagne tabular-nums">₹{subtotal}</span>
              </div>
            </div>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => sendTable(false)}
                className="w-full py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-crimson-glow transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add Table to Cart</span>
              </button>
              <button
                type="button"
                onClick={() => sendTable(true)}
                className="w-full py-2.5 rounded-full bg-charcoal hover:bg-champagne text-champagne hover:text-obsidian border border-champagne/40 font-label text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
