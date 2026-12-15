"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useCart, useToast } from "@/lib/oasis/providers";
import { api } from "@/lib/oasis/api";
import { BASES, FALLBACK_PIZZAS, type IngredientRef, type Pizza } from "@/lib/oasis/catalog";
import PizzaCard, { builderPresetHref } from "@/components/oasis/menu/PizzaCard";
import LiveSyncBadge from "@/components/oasis/home/hero/KitchenSyncPill";
import { PizzaDetailSkeleton } from "@/components/oasis/menu/MenuSkeletons";
import PaymentInterrupted from "@/components/oasis/PaymentInterrupted";

type BaseOpt = IngredientRef & { isAvailable?: boolean };

/** Original `RM`: /pizza/:id detail page. */
export default function PizzaDetailPage() {
  const params = useParams<{ id: string }>();
  const t = params?.id ? decodeURIComponent(params.id) : undefined;
  const router = useRouter();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [pizza, setPizza] = useState<Pizza | null>(null);
  const [bases, setBases] = useState<BaseOpt[]>([]);
  const [baseId, setBaseId] = useState("");
  const [related, setRelated] = useState<Pizza[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [qty, setQty] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    const useFallback = () => {
      const f = FALLBACK_PIZZAS.find((g) => g._id === t) || FALLBACK_PIZZAS[0];
      if (!f) return false;
      setPizza(f);
      setBaseId(f.defaultBase._id);
      setRelated(FALLBACK_PIZZAS.filter((g) => g._id !== f._id).slice(0, 3));
      setBases(BASES);
      setIsFallback(true);
      return true;
    };
    if (t)
      (async () => {
        if (t.startsWith("fb-")) {
          useFallback();
          setLoading(false);
          return;
        }
        try {
          setLoading(true);
          setError(null);
          const [h, se, te] = await Promise.all([
            api.get(`/pizzas/${t}`, { timeoutMs: 4500 }),
            api.get("/pizzas", { timeoutMs: 4500 }).catch(() => ({ success: false, data: [] as unknown })),
            api.get("/builder/ingredients", { timeoutMs: 4500 }).catch(() => ({ success: false, data: null as unknown })),
          ]);
          if (!alive) return;
          if (h.success && h.data) {
            const ne = h.data as Pizza;
            setPizza(ne);
            setBaseId(ne.defaultBase?._id || "");
            setIsFallback(false);
          } else if (!useFallback()) setError("Pizza recipe not found.");
          if (se.success && Array.isArray(se.data) && se.data.length > 0)
            setRelated((se.data as Pizza[]).filter((ne) => ne._id !== t).slice(0, 3));
          else setRelated(FALLBACK_PIZZAS.filter((ne) => ne._id !== t).slice(0, 3));
          const ing = te.data as { bases?: BaseOpt[] } | null;
          if (te.success && ing?.bases) setBases(ing.bases.filter((ne) => ne.isAvailable));
          else setBases(BASES);
        } catch {
          if (alive && !useFallback()) setError("Unable to reach Oasis Pizza server right now.");
        } finally {
          if (alive) setLoading(false);
        }
      })();
    return () => {
      alive = false;
    };
  }, [t, reloadKey]);

  if (loading)
    return (
      <div className="bg-surface min-h-[calc(100vh-140px)]">
        <PizzaDetailSkeleton />
      </div>
    );
  if (error || !pizza)
    return (
      <div className="bg-surface min-h-[calc(100vh-140px)] max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <PaymentInterrupted
          variant="network"
          title="Could Not Load Pizza Details"
          message={error || "The requested signature pizza recipe is unavailable."}
          onRetry={() => setReloadKey((k) => k + 1)}
          onSecondaryAction={() => router.push("/menu")}
          secondaryLabel="Back to Signature Menu"
        />
      </div>
    );

  const a = pizza;
  const P: BaseOpt = bases.find((b) => b._id === baseId) || {
    _id: a.defaultBase._id,
    name: a.defaultBase.name,
    priceModifier: a.defaultBase.priceModifier || 0,
  };
  const R = a.defaultBase?.priceModifier || 0;
  const O = P.priceModifier || 0;
  const V = Math.max(99, a.basePrice - R + O);
  const z = V * qty;
  const changed = P._id !== a.defaultBase._id;

  const addToCart = () => {
    addItem({
      type: changed ? "custom" : "preset",
      pizzaId: a._id,
      name: changed ? `${a.name} (${P.name})` : a.name,
      base: { id: P._id, name: P.name, price: P.priceModifier || 0 },
      sauce: { id: a.defaultSauce._id, name: a.defaultSauce.name, price: a.defaultSauce.priceModifier || 0 },
      cheese: { id: a.defaultCheese._id, name: a.defaultCheese.name, price: a.defaultCheese.priceModifier || 0 },
      veggies: (a.defaultVeggies || []).map((v) => ({ id: v._id, name: v.name, price: v.priceModifier || 0 })),
      unitPrice: V,
      quantity: qty,
    });
    showToast(`Added ${qty}x "${a.name}" to your order!`, "success");
  };
  const customize = () => router.push(builderPresetHref(a, P._id));
  const crusts: BaseOpt[] =
    bases.length > 0
      ? bases.slice(0, 3)
      : [{ _id: a.defaultBase._id, name: a.defaultBase.name, priceModifier: a.defaultBase.priceModifier || 0 }];

  return (
    <div className="bg-pearl text-obsidian min-h-[calc(100vh-140px)]">
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 lg:py-12 flex flex-col gap-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-2 font-label text-label-sm text-charcoal/80">
            <Link href="/" className="hover:text-crimson transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-charcoal/50" />
            <Link href="/menu" className="hover:text-crimson transition-colors">
              Menu
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-charcoal/50" />
            <span className="text-obsidian font-bold truncate">{a.name}</span>
          </nav>
          {isFallback && (
            <LiveSyncBadge label="Live Kitchen Syncing · Showing Signature Menu" onRefresh={() => setReloadKey((k) => k + 1)} />
          )}
        </div>
        <section className="bg-alabaster rounded-xl border border-burgundy/25 p-5 sm:p-8 shadow-hearth-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <div className="relative rounded-lg overflow-hidden bg-obsidian border border-burgundy/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.imageUrl} alt={a.name} className="w-full aspect-[4/3] object-cover" />
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-basil text-pearl font-label text-label-sm uppercase">
                  {a.isVegetarian ? "Pure Veg" : "Classic"}
                </span>
                <span className="px-3 py-1 rounded-full bg-champagne text-obsidian font-label text-label-sm uppercase font-black">
                  Stone Baked
                </span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-headline text-headline-md text-obsidian">{a.name}</h1>
                <p className="font-body text-body-sm text-charcoal/80 mt-1">
                  11-inch Wood-Fired Artisan Pie · <span className="text-burgundy font-bold">4.9 ★</span> (Verified Favorite)
                </p>
              </div>
              <span className="font-headline text-headline-md text-crimson tabular-nums shrink-0">₹{V}</span>
            </div>
            <p className="font-body text-body-md text-obsidian/90">{a.description}</p>
            <div className="bg-pearl rounded-lg border border-burgundy/20 p-4 grid grid-cols-2 gap-3">
              <div>
                <p className="font-label text-label-sm text-burgundy uppercase">Base</p>
                <p className="font-body text-body-sm font-bold text-obsidian">{P.name}</p>
              </div>
              <div>
                <p className="font-label text-label-sm text-burgundy uppercase">Sauce</p>
                <p className="font-body text-body-sm font-bold text-obsidian">{a.defaultSauce?.name}</p>
              </div>
              <div>
                <p className="font-label text-label-sm text-burgundy uppercase">Cheese</p>
                <p className="font-body text-body-sm font-bold text-obsidian">{a.defaultCheese?.name}</p>
              </div>
              <div>
                <p className="font-label text-label-sm text-burgundy uppercase">Veggies</p>
                <p className="font-body text-body-sm font-bold text-obsidian">
                  {a.defaultVeggies?.map((v) => v.name).join(", ") || "Sweet Basil"}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-lg text-obsidian">Select Crust</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {crusts.map((b) => {
                  const k = b._id === P._id;
                  const S = Math.max(0, (b.priceModifier || 0) - R);
                  return (
                    <button
                      key={b._id}
                      type="button"
                      onClick={() => setBaseId(b._id)}
                      className={`px-3.5 py-2.5 rounded-lg font-label text-label-sm text-left transition-colors ${k ? "bg-obsidian text-pearl border-2 border-crimson shadow-sm" : "bg-pearl text-obsidian border border-burgundy/25 hover:border-crimson"}`}
                    >
                      <span className="block truncate">{b.name}</span>
                      <span className={`text-[11px] tabular-nums ${k ? "text-champagne" : "text-burgundy font-bold"}`}>
                        {S > 0 ? `(+₹${S})` : "(+₹0)"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <div className="inline-flex items-center justify-between rounded-full bg-pearl border border-burgundy/30 px-3 py-2 gap-4">
                <button
                  type="button"
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 rounded-full bg-alabaster hover:bg-obsidian text-obsidian hover:text-pearl font-label text-label-lg transition-colors"
                >
                  -
                </button>
                <span className="font-label text-label-lg text-obsidian tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((n) => n + 1)}
                  aria-label="Increase quantity"
                  className="w-8 h-8 rounded-full bg-alabaster hover:bg-obsidian text-obsidian hover:text-pearl font-label text-label-lg transition-colors"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={addToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-lg shadow-crimson-glow transition-colors duration-state-change"
              >
                <span>Add to Cart · ₹{z}</span>
              </button>
              <button
                type="button"
                onClick={customize}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-obsidian hover:bg-charcoal text-champagne font-label text-label-sm border border-champagne/40 transition-colors"
              >
                <span>Customize This Pizza</span>
              </button>
            </div>
          </div>
        </section>
        {related.length > 0 && (
          <section className="flex flex-col gap-5 pb-12">
            <h2 className="font-headline text-headline-md text-obsidian">More Wood-Fired Favorites</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {related.map((p) => (
                <PizzaCard key={p._id} pizza={p} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
