import {
  BASES,
  CHEESES,
  COMBOS,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  GST_RATE,
  OFFERS,
  PROMO_CODE,
  PROMO_RATE,
  SAUCES,
  VEGGIES,
  builderPrice,
  byId,
} from "./data";

export type CartLine =
  | { key: string; type: "product"; productId: string; crust?: string; qty: number }
  | { key: string; type: "combo"; comboId: string; qty: number }
  | {
      key: string;
      type: "custom";
      name: string;
      base: string;
      sauce: string;
      cheese: string;
      veggies: string[];
      qty: number;
    };

export type LineView = {
  key: string;
  title: string;
  tag: string;
  detail: string;
  toppings: string;
  img?: string;
  unit: number;
  qty: number;
  total: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function describeLine(line: CartLine): LineView | null {
  if (line.type === "product") {
    const p = byId(line.productId);
    if (!p) return null;
    const crust = line.crust ? BASES.find((b) => b.id === line.crust) : undefined;
    const unit = p.price + (crust?.price ?? 0);
    const sauce = p.desc.match(/(San Marzano|alfredo|pesto|peri-peri|BBQ|chilli|marinara)/i)?.[0];
    return {
      key: line.key,
      title: p.name,
      tag: p.kind === "pizza" ? "Signature" : p.kind === "drink" ? "Cooler" : p.kind === "dessert" ? "Dessert" : "Side",
      detail: [crust ? crust.name : p.crust.split(" · ")[0], sauce ? `Zesty ${sauce}` : null, p.crust.split(" · ")[1]]
        .filter(Boolean)
        .join(" · "),
      toppings: p.toppings.join(", "),
      img: p.img,
      unit,
      qty: line.qty,
      total: unit * line.qty,
    };
  }
  if (line.type === "combo") {
    const c = COMBOS.find((x) => x.id === line.comboId);
    const o = OFFERS.find((x) => x.id === line.comboId);
    if (c)
      return {
        key: line.key,
        title: c.name,
        tag: "Combo",
        detail: c.items,
        toppings: `${c.badge} · Save ₹${c.was - c.price}`,
        img: c.img,
        unit: c.price,
        qty: line.qty,
        total: c.price * line.qty,
      };
    if (o)
      return {
        key: line.key,
        title: o.title,
        tag: "Offer",
        detail: o.items,
        toppings: o.note,
        img: o.img,
        unit: o.price,
        qty: line.qty,
        total: o.price * line.qty,
      };
    return null;
  }
  const unit = builderPrice(line.base, line.sauce, line.cheese, line.veggies);
  const n = (list: { id: string; name: string }[], id: string) => list.find((x) => x.id === id)?.name ?? id;
  return {
    key: line.key,
    title: line.name || "My Custom Artisan Pizza",
    tag: "Custom",
    detail: [n(BASES, line.base), n(SAUCES, line.sauce), n(CHEESES, line.cheese)].join(" · "),
    toppings: line.veggies.map((v) => n(VEGGIES, v)).join(", ") || "No veggies",
    unit,
    qty: line.qty,
    total: unit * line.qty,
  };
}

export type Totals = {
  lines: LineView[];
  itemCount: number;
  subtotal: number;
  discount: number;
  gst: number;
  delivery: number;
  total: number;
  freeDelivery: boolean;
};

export function computeTotals(lines: CartLine[], mode: "delivery" | "takeaway", promo?: string | null): Totals {
  const views = lines.map(describeLine).filter((x): x is LineView => !!x);
  const subtotal = views.reduce((s, l) => s + l.total, 0);
  const itemCount = views.reduce((s, l) => s + l.qty, 0);
  const discount = promo && promo.toUpperCase() === PROMO_CODE ? round2(subtotal * PROMO_RATE) : 0;
  const taxable = subtotal - discount;
  const gst = round2(taxable * GST_RATE);
  const freeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const delivery = mode === "takeaway" || subtotal === 0 || freeDelivery ? 0 : DELIVERY_FEE;
  return {
    lines: views,
    itemCount,
    subtotal,
    discount,
    gst,
    delivery,
    total: round2(taxable + gst + delivery),
    freeDelivery,
  };
}
