"use client";
import { ArrowRight, Flame, Plus, Sparkles, Tag } from "lucide-react";
import { useCart, useToast } from "@/lib/oasis/providers";
import type { Pizza } from "@/lib/oasis/catalog";

type Combo = {
  id: string;
  badge: string;
  title: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice: number;
  savings: number;
  pizzaName: string;
  imageUrl: string;
  tags: string[];
};

/** Original `O1`: "Wood-Fired Feast Offers / Hot Deals & Value Combos". */
export default function OffersStrip({ pizzas: t }: { pizzas: Pizza[] }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const combos: Combo[] = [
    {
      id: "combo_hearth_box",
      badge: "WOOD-FIRED FAVORITE",
      title: "Hearth Duo Feast Box",
      tagline: "Wood-Fired Craft for Two",
      description: "Margherita Superiore + Golden Corn & Jalapeño Delight with artisan garlic crust dips.",
      price: 649,
      originalPrice: 878,
      savings: 229,
      pizzaName: "Margherita Superiore",
      imageUrl:
        t.find((h) => h.name.includes("Margherita"))?.imageUrl ||
        "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=800&auto=format&fit=crop&q=80",
      tags: ["Best Value", "2 Classic Pies"],
    },
    {
      id: "combo_fire_burst",
      badge: "SPICY OVEN EDITION",
      title: "Fiery Peri-Peri Party Combo",
      tagline: "Roasted Paneer & Molten Crust",
      description: "Fiery Peri-Peri Paneer paired with extra mozzarella drizzle and spicy peri-peri dip.",
      price: 499,
      originalPrice: 579,
      savings: 80,
      pizzaName: "Fiery Peri-Peri Paneer",
      imageUrl:
        t.find((h) => h.name.includes("Peri-Peri"))?.imageUrl ||
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80",
      tags: ["Spicy", "Cheese Burst"],
    },
    {
      id: "combo_farm_fresh",
      badge: "PURE VEG SPECIAL",
      title: "Rustic Garden Family Meal",
      tagline: "Crisp Herb & Garden Feast",
      description: "Rustic Farmhouse Garden + Verde Pesto Genovese paired with wild cremini mushrooms.",
      price: 689,
      originalPrice: 898,
      savings: 209,
      pizzaName: "Rustic Farmhouse Garden",
      imageUrl:
        t.find((h) => h.name.includes("Farmhouse"))?.imageUrl ||
        "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80",
      tags: ["Garden Fresh", "Pure Veg"],
    },
  ];

  const claim = (h: Combo) => {
    const p = t.find((m) => m.name.toLowerCase() === h.pizzaName.toLowerCase()) || t[0];
    if (p) {
      addItem({
        type: "preset",
        pizzaId: p._id,
        name: h.title,
        base: { id: p.defaultBase._id, name: p.defaultBase.name, price: p.defaultBase.priceModifier || 0 },
        sauce: { id: p.defaultSauce._id, name: p.defaultSauce.name, price: p.defaultSauce.priceModifier || 0 },
        cheese: { id: p.defaultCheese._id, name: p.defaultCheese.name, price: p.defaultCheese.priceModifier || 0 },
        veggies: (p.defaultVeggies || []).map((m) => ({ id: m._id, name: m.name, price: m.priceModifier || 0 })),
        unitPrice: h.price,
        quantity: 1,
      });
      showToast(`Added combo "${h.title}" to your order!`, "success");
    } else {
      showToast("Loading menu deals — please try again in a moment.", "info");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase tracking-wider text-crimson">
            <Sparkles className="w-3.5 h-3.5 text-crimson" />
            <span>Wood-Fired Feast Offers</span>
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-obsidian mt-1">Hot Deals &amp; Value Combos</h2>
        </div>
        <p className="font-body text-body-sm text-charcoal/80 max-w-md">
          High-value oven combinations crafted fresh to unlock free delivery at checkout.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {combos.map((h, p) => (
          <article
            key={h.id}
            className={`group rounded-xl bg-obsidian text-pearl border border-burgundy/55 ring-1 ring-champagne/25 hover:border-crimson overflow-hidden shadow-hearth-card transition-all duration-surface-enter flex flex-col justify-between ${p === combos.length - 1 ? "md:col-span-2 lg:col-span-1" : ""}`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={h.imageUrl}
                alt={h.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out opacity-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/35 to-transparent" />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-label-sm uppercase bg-obsidian/90 text-champagne border border-champagne/45">
                  <Flame className="w-3 h-3 text-crimson" />
                  <span>{h.badge}</span>
                </span>
              </div>
              <div className="absolute bottom-3 right-3">
                <span className="px-3 py-1 rounded-full font-label text-label-sm bg-champagne text-obsidian font-black inline-flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  <span>Save ₹{h.savings}</span>
                </span>
              </div>
            </div>
            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-1.5">
                <p className="font-label text-label-sm uppercase tracking-wider text-champagne">{h.tagline}</p>
                <h3 className="font-headline text-title-lg text-pearl leading-snug">{h.title}</h3>
                <p className="font-body text-body-sm text-pearl/80 line-clamp-2">{h.description}</p>
              </div>
              <div className="pt-4 border-t border-burgundy/40 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline text-2xl font-black text-champagne tabular-nums">₹{h.price}</span>
                    <span className="text-xs text-alabaster/60 line-through tabular-nums">₹{h.originalPrice}</span>
                  </div>
                  <span className="text-[11px] text-basil font-extrabold uppercase tracking-wider">Verified Value Bundle</span>
                </div>
                <button
                  type="button"
                  onClick={() => claim(h)}
                  className="px-4 py-2.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-sm inline-flex items-center gap-1.5 shadow-crimson-glow transition-colors duration-state-change shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Claim Deal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
