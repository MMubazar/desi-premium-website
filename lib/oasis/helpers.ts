import { BUILDER_BASE_PRICE, type Ingredient, type Pizza } from "./catalog";
import type { NewCartItem } from "./providers";

/** Build a "preset" cart item from a catalogue pizza (original: `nl`). */
export function presetItem(p: Pizza, opts?: { overrideName?: string; overridePrice?: number; quantity?: number }): NewCartItem {
  return {
    type: "preset",
    pizzaId: p._id,
    name: opts?.overrideName || p.name,
    imageUrl: p.imageUrl,
    base: { id: p.defaultBase._id, name: p.defaultBase.name, price: p.defaultBase.priceModifier || 0 },
    sauce: { id: p.defaultSauce._id, name: p.defaultSauce.name, price: p.defaultSauce.priceModifier || 0 },
    cheese: { id: p.defaultCheese._id, name: p.defaultCheese.name, price: p.defaultCheese.priceModifier || 0 },
    veggies: (p.defaultVeggies || []).map((v) => ({ id: v._id, name: v.name, price: v.priceModifier || 0 })),
    unitPrice: opts?.overridePrice ?? p.basePrice,
    quantity: opts?.quantity ?? 1,
  };
}

/** Find a catalogue pizza by keyword in its name or tags, else the first one (original: `el`). */
export function findPizza(list: Pizza[], keyword?: string): Pizza | undefined {
  if (!list.length) return undefined;
  if (!keyword) return list[0];
  const k = keyword.toLowerCase();
  return list.find((p) => p.name.toLowerCase().includes(k)) || list.find((p) => p.tags?.some((t) => t.toLowerCase().includes(k))) || list[0];
}

/** Client-side builder price preview (original: `uM`). */
export function builderPrice({ base, sauce, cheese, veggies }: { base?: Ingredient; sauce?: Ingredient; cheese?: Ingredient; veggies: Ingredient[] }) {
  const a = base?.priceModifier || 0;
  const l = sauce?.priceModifier || 0;
  const c = cheese?.priceModifier || 0;
  const u = veggies.reduce((n, v) => n + (v.priceModifier || 0), 0);
  return {
    unitPrice: BUILDER_BASE_PRICE + a + l + c + u,
    breakdown: {
      basePrice: BUILDER_BASE_PRICE,
      base: base ? { id: base._id, name: base.name, price: a, inStock: true } : null,
      sauce: sauce ? { id: sauce._id, name: sauce.name, price: l, inStock: true } : null,
      cheese: cheese ? { id: cheese._id, name: cheese.name, price: c, inStock: true } : null,
      veggies: veggies.map((v) => ({ id: v._id, name: v.name, price: v.priceModifier || 0, inStock: true })),
    },
  };
}
