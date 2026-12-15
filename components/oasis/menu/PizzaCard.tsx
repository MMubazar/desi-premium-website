"use client";
import type React from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, SlidersVertical } from "lucide-react";
import { useCart, useToast } from "@/lib/oasis/providers";
import type { Pizza } from "@/lib/oasis/catalog";

/** Builder deep-link replacing the original `navigate("/builder", { state: { presetPizza } })`. */
export const builderPresetHref = (pizza: Pizza, baseId?: string) =>
  `/builder?preset=${encodeURIComponent(pizza._id)}${baseId && baseId !== pizza.defaultBase._id ? `&base=${encodeURIComponent(baseId)}` : ""}`;

/** Original `xN`: menu pizza card. */
export default function PizzaCard({ pizza: t }: { pizza: Pizza }) {
  const router = useRouter();
  const { addItem, cart, updateQuantity } = useCart();
  const { showToast } = useToast();
  const c = cart.find((n) => n.pizzaId === t._id && n.type === "preset");
  const u = c ? c.quantity : 0;

  const add = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem(
      {
        type: "preset",
        pizzaId: t._id,
        name: t.name,
        base: { id: t.defaultBase._id, name: t.defaultBase.name, price: t.defaultBase.priceModifier || 0 },
        sauce: { id: t.defaultSauce._id, name: t.defaultSauce.name, price: t.defaultSauce.priceModifier || 0 },
        cheese: { id: t.defaultCheese._id, name: t.defaultCheese.name, price: t.defaultCheese.priceModifier || 0 },
        veggies: (t.defaultVeggies || []).map((v) => ({ id: v._id, name: v.name, price: v.priceModifier || 0 })),
        unitPrice: t.basePrice,
        quantity: 1,
      },
      true,
    );
    showToast(`Added "${t.name}" to your order!`, "success");
  };
  const customize = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(builderPresetHref(t));
  };
  const spicy = t.tags?.some((n) => n.toLowerCase().includes("spicy"));
  const chef = t.tags?.some((n) => n.toLowerCase().includes("chef"));
  const best = t.tags?.some((n) => n.toLowerCase().includes("bestseller"));

  return (
    <article
      onClick={() => router.push(`/pizza/${t._id}`)}
      className="group bg-alabaster text-obsidian rounded-lg border border-burgundy/20 hover:border-crimson overflow-hidden shadow-warm-sm hover:shadow-hearth-card transition-all duration-state-change flex flex-col justify-between h-full cursor-pointer"
    >
      <div>
        <div className="aspect-[4/3] w-full bg-obsidian overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={t.imageUrl}
            alt={t.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        </div>
        <div className="p-5 flex flex-col gap-2">
          <header className="flex items-start justify-between gap-3">
            <h3 className="font-headline text-title-lg text-obsidian group-hover:text-crimson transition-colors">{t.name}</h3>
            <span className="font-body text-title-lg font-extrabold text-obsidian tabular-nums shrink-0">₹{t.basePrice}</span>
          </header>
          <p className="font-body text-body-sm text-charcoal/80 line-clamp-2 text-pretty">{t.description}</p>
        </div>
      </div>
      <footer className="px-5 pb-5 pt-2 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {t.isVegetarian ? (
            <span className="px-2.5 py-1 rounded-full bg-basil text-pearl font-label text-label-sm">Pure Veg</span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-charcoal text-pearl font-label text-label-sm">Classic</span>
          )}
          {spicy ? (
            <span className="px-2.5 py-1 rounded-full bg-burgundy text-pearl font-label text-label-sm">Spicy Fire</span>
          ) : best ? (
            <span className="px-2.5 py-1 rounded-full bg-champagne text-obsidian font-label text-label-sm font-black">Bestseller</span>
          ) : chef ? (
            <span className="px-2.5 py-1 rounded-full bg-champagne text-obsidian font-label text-label-sm font-black">Chef Pick</span>
          ) : null}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={customize}
            title="Customize in 4-Step Studio"
            aria-label={`Customize ${t.name}`}
            className="p-2 rounded-full bg-pearl border border-burgundy/25 text-obsidian hover:border-crimson hover:text-crimson transition-colors"
          >
            <SlidersVertical className="w-3.5 h-3.5" />
          </button>
          {u > 0 && c ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-full border-2 border-crimson bg-pearl px-1.5 py-0.5"
            >
              <button
                type="button"
                onClick={() => updateQuantity(c.cartItemId, u - 1)}
                className="p-1 text-crimson hover:text-burgundy"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="px-1.5 font-label text-xs text-obsidian tabular-nums">{u}</span>
              <button
                type="button"
                onClick={() => updateQuantity(c.cartItemId, u + 1)}
                className="p-1 text-crimson hover:text-burgundy"
                aria-label="Increase quantity"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={add}
              className="px-4 py-2 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-sm shadow-sm transition-colors duration-state-change"
            >
              + Add
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}
