"use client";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useFulfillment } from "@/lib/oasis/providers";
import { api } from "@/lib/oasis/api";
import { FALLBACK_PIZZAS, type Pizza } from "@/lib/oasis/catalog";
import PizzaCard from "@/components/oasis/menu/PizzaCard";
import OffersStrip from "@/components/oasis/menu/OffersStrip";
import LiveSyncBadge from "@/components/oasis/home/hero/KitchenSyncPill";
import { PizzaCardSkeleton } from "@/components/oasis/menu/MenuSkeletons";

const TABS = [
  { id: "all", label: "All Craft Pizzas" },
  { id: "deals", label: "Hot Deals & Combos" },
  { id: "bestseller", label: "Chef Bestsellers" },
  { id: "veg", label: "Pure Vegetarian" },
  { id: "spicy", label: "Spicy Fire" },
  { id: "cheese_burst", label: "Cheese Burst" },
];

/** Original `AM`: /menu "Artisan Pizza Menu". */
function MenuPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [pizzas, setPizzas] = useState<Pizza[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [tab, setTab] = useState(() => searchParams.get("tab") || searchParams.get("category") || "all");
  const { mode, setMode, openFulfillmentModal } = useFulfillment();

  useEffect(() => {
    const p = searchParams.get("tab") || searchParams.get("category");
    if (p && TABS.some((o) => o.id === p)) setTab(p);
    const r = searchParams.get("search");
    if (r !== null) setSearch(r);
  }, [searchParams]);

  const selectTab = (id: string) => {
    setTab(id);
    const params = new URLSearchParams(searchParams.toString());
    if (id === "all") params.delete("tab");
    else params.set("tab", id);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (pizzas.length === 0) setLoading(true);
        else setSyncing(true);
        const o = await api.get("/pizzas", { timeoutMs: 4500 });
        if (!alive) return;
        if (o.success && Array.isArray(o.data) && o.data.length > 0) {
          setPizzas(o.data as Pizza[]);
          setIsFallback(false);
        } else {
          setPizzas((v) => (v.length > 0 ? v : FALLBACK_PIZZAS));
          setIsFallback(true);
        }
      } catch {
        if (alive) {
          setPizzas((v) => (v.length > 0 ? v : FALLBACK_PIZZAS));
          setIsFallback(true);
        }
      } finally {
        if (alive) {
          setLoading(false);
          setSyncing(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  useEffect(() => {
    if (!isFallback) return;
    let stopped = false;
    const id = window.setInterval(async () => {
      try {
        const o = await api.get("/pizzas", { timeoutMs: 8000 });
        if (!stopped && o.success && Array.isArray(o.data) && o.data.length > 0) {
          setPizzas(o.data as Pizza[]);
          setIsFallback(false);
        }
      } catch {}
    }, 8000);
    return () => {
      stopped = true;
      window.clearInterval(id);
    };
  }, [isFallback]);

  const q = search.toLowerCase();
  const filtered = pizzas.filter((p) => {
    const matches =
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.defaultSauce?.name?.toLowerCase().includes(q) ||
      p.defaultCheese?.name?.toLowerCase().includes(q);
    if (!matches) return false;
    if (tab === "all" || tab === "deals") return true;
    if (tab === "veg") return p.isVegetarian;
    if (tab === "bestseller")
      return p.tags?.some((y) => y.toLowerCase().includes("bestseller") || y.toLowerCase().includes("chef"));
    if (tab === "spicy") return p.tags?.some((y) => y.toLowerCase().includes("spicy"));
    if (tab === "cheese_burst")
      return (
        p.tags?.some((y) => y.toLowerCase().includes("cheese")) ||
        p.name.toLowerCase().includes("cheese") ||
        p.defaultCheese?.name?.toLowerCase().includes("mozzarella")
      );
    return true;
  });

  return (
    <div className="bg-pearl text-obsidian min-h-[calc(100vh-140px)]">
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 lg:py-12 flex flex-col gap-10">
        <section className="flex flex-col gap-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-obsidian">Artisan Pizza Menu</h1>
              <p className="font-body text-body-md text-charcoal/80 mt-1">
                Select any signature pie to inspect ingredients, choose your crust, or customize.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="inline-flex items-center p-1 rounded-full bg-obsidian border border-burgundy/50 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setMode("delivery");
                    openFulfillmentModal();
                  }}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors ${mode === "delivery" ? "bg-crimson text-pearl" : "text-pearl/85 hover:text-champagne"}`}
                >
                  Delivery · 28m
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("takeaway");
                    openFulfillmentModal();
                  }}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors ${mode === "takeaway" ? "bg-crimson text-pearl" : "text-pearl/85 hover:text-champagne"}`}
                >
                  Takeaway · 15m
                </button>
              </div>
              <label className="relative flex items-center w-full sm:w-80">
                <span className="material-symbols-outlined absolute left-3.5 text-charcoal/70 text-title-lg" aria-hidden="true">
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Margherita, Truffle, Spicy..."
                  className="w-full rounded-full bg-alabaster border border-burgundy/25 pl-11 pr-4 py-2.5 text-body-sm text-obsidian placeholder:text-charcoal/55 focus:outline-none focus:border-crimson"
                />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((p) => {
              const active = tab === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectTab(p.id)}
                  className={`px-4 py-2 rounded-full font-label text-label-sm transition-colors duration-state-change ${active ? "bg-obsidian text-pearl shadow-sm" : "bg-alabaster text-obsidian border border-burgundy/25 hover:border-crimson"}`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </section>
        {isFallback && !loading && (
          <div className="-mt-4">
            <LiveSyncBadge
              label="Live Kitchen Syncing · Showing Signature Menu"
              isSyncing={syncing}
              onRefresh={() => setReloadKey((p) => p + 1)}
            />
          </div>
        )}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {[1, 2, 3, 4, 5, 6].map((p) => (
              <PizzaCardSkeleton key={p} />
            ))}
          </div>
        ) : tab === "deals" ? (
          <OffersStrip pizzas={pizzas} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-alabaster rounded-xl border border-burgundy/25 space-y-3 px-4">
            <Sparkles className="w-10 h-10 text-crimson mx-auto" />
            <h2 className="font-headline text-headline-md text-obsidian">No craft pizzas match your search</h2>
            <p className="font-body text-body-sm text-charcoal/80 max-w-md mx-auto">
              Try clearing your search filter or browsing all wood-fired signature pizzas.
            </p>
            <button
              type="button"
              onClick={() => {
                selectTab("all");
                setSearch("");
              }}
              className="px-6 py-2.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-sm shadow-crimson-glow transition-colors duration-state-change"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section className="flex flex-col gap-12 pb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filtered.map((p) => (
                <PizzaCard key={p._id} pizza={p} />
              ))}
            </div>
            <OffersStrip pizzas={pizzas} />
          </section>
        )}
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <MenuPage />
    </Suspense>
  );
}
