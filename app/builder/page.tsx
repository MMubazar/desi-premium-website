"use client";
// Ported from original `BM` — the Custom Pizza Builder page (/builder).
// A pizza to customise is passed as `/builder?preset=<pizzaId>[&base=<baseId>]`
// (the original used react-router location.state.presetPizza).
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Flame, Minus, Plus, ShieldCheck, SlidersVertical } from "lucide-react";
import { api } from "@/lib/oasis/api";
import { BASES, CHEESES, FALLBACK_PIZZAS, SAUCES, VEGGIES, type Ingredient, type Pizza } from "@/lib/oasis/catalog";
import { builderPrice } from "@/lib/oasis/helpers";
import { useCart, useToast } from "@/lib/oasis/providers";
import LoadingScreen from "@/components/oasis/LoadingScreen";
import PizzaStage, { type OvenPhase } from "@/components/oasis/builder/PizzaStage";
import KitchenSyncPill from "@/components/oasis/home/hero/KitchenSyncPill";

type Step = "base" | "sauce" | "cheese" | "veggie";
type Breakdown = { basePizzaPrice?: number } & Record<string, unknown>;
type IngredientsRes = { data?: { bases?: Ingredient[]; sauces?: Ingredient[]; cheeses?: Ingredient[]; veggies?: Ingredient[] } };
type PriceRes = { data?: { unitPrice: number; breakdown: Breakdown } };

const isOut = (t?: Ingredient) => (t ? !t.isAvailable || t.availableQuantity <= 0 || t.stockStatus === "OUT_OF_STOCK" : true);
const isLow = (t: Ingredient) => !isOut(t) && (t.stockStatus === "LOW_STOCK" || t.availableQuantity <= t.lowStockThreshold);

const stepMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.18 },
  className: "space-y-4",
};

function StockBadge({ item }: { item: Ingredient }) {
  if (isOut(item))
    return (
      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-burgundy/15 text-burgundy border border-burgundy/40 uppercase whitespace-nowrap">
        Out of Stock
      </span>
    );
  if (isLow(item))
    return (
      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-champagne/30 text-obsidian border border-champagne whitespace-nowrap">
        Low ({item.availableQuantity} left)
      </span>
    );
  return (
    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-basil/15 text-basil border border-basil/35 whitespace-nowrap">
      In Stock
    </span>
  );
}

function OptionCard({ item, selected, onPick, priceLabel }: { item: Ingredient; selected: boolean; onPick: () => void; priceLabel: string }) {
  const out = isOut(item);
  return (
    <motion.button
      type="button"
      disabled={out}
      whileHover={out ? undefined : { y: -2 }}
      whileTap={out ? undefined : { scale: 0.985 }}
      onClick={() => !out && onPick()}
      className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between ${out ? "bg-pearl/50 border-burgundy/40 opacity-60 cursor-not-allowed" : selected ? "bg-pearl border-2 border-crimson shadow-warm-md" : "bg-pearl/85 border-burgundy/25 hover:border-crimson/70"}`}
    >
      <div className="flex items-start justify-between gap-2 w-full">
        <div>
          <p className="font-serif font-bold text-sm text-obsidian">{item.name}</p>
          <p className="text-xs text-charcoal/80 mt-0.5 line-clamp-2">{item.description}</p>
        </div>
        <div
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selected ? "border-crimson bg-crimson" : "border-charcoal/30"}`}
        >
          {selected && <Check className="w-3 h-3 text-pearl" />}
        </div>
      </div>
      <div className="pt-3 mt-3 border-t border-burgundy/15 flex items-center justify-between w-full text-xs font-bold">
        <span className="text-burgundy">{priceLabel}</span>
        <StockBadge item={item} />
      </div>
    </motion.button>
  );
}

function StepHeader({ title, sub, badge }: { title: React.ReactNode; sub: string; badge?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="font-serif text-xl font-black text-obsidian">{title}</h2>
        <p className="text-xs text-charcoal/80">{sub}</p>
      </div>
      {badge ?? <span className="text-[11px] font-extrabold text-obsidian bg-champagne px-3 py-1 rounded-full">Pick 1 Required</span>}
    </div>
  );
}

function NextBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-5 py-2.5 rounded-full bg-obsidian hover:bg-burgundy text-champagne text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
    >
      <span>{label}</span>
      <ChevronRight className="w-4 h-4" />
    </button>
  );
}

function BackBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-4 py-2.5 rounded-full border border-burgundy/30 text-charcoal hover:text-obsidian hover:border-crimson text-xs font-bold inline-flex items-center gap-1 transition-colors"
    >
      <ChevronLeft className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}

function usePresetPizza(): Pizza | undefined {
  const sp = useSearchParams();
  const pizzaId = sp.get("preset");
  const baseId = sp.get("base");
  return useMemo(() => {
    if (!pizzaId) return undefined;
    const p = FALLBACK_PIZZAS.find((x) => x._id === pizzaId);
    if (!p) return undefined;
    const b = baseId ? BASES.find((x) => x._id === baseId) : undefined;
    return b ? { ...p, defaultBase: { _id: b._id, name: b.name, priceModifier: b.priceModifier || 0 } } : p;
  }, [pizzaId, baseId]);
}

function Builder() {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const preset = usePresetPizza();
  const [bases, setBases] = useState<Ingredient[]>([]);
  const [sauces, setSauces] = useState<Ingredient[]>([]);
  const [cheeses, setCheeses] = useState<Ingredient[]>([]);
  const [veggies, setVeggies] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [baseId, setBaseId] = useState("");
  const [sauceId, setSauceId] = useState("");
  const [cheeseId, setCheeseId] = useState("");
  const [veggieIds, setVeggieIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [pizzaName, setPizzaName] = useState("My Custom Artisan Pizza");
  const [unitPrice, setUnitPrice] = useState(199);
  const [breakdown, setBreakdown] = useState<Breakdown | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [step, setStep] = useState<Step>("base");
  const [ovenPhase, setOvenPhase] = useState<OvenPhase>("idle");
  const [ovenTemp, setOvenTemp] = useState(450);
  const stageRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const raf = useRef<number | null>(null);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    if (raf.current !== null) {
      window.cancelAnimationFrame(raf.current);
      raf.current = null;
    }
  };
  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    let alive = true;
    const apply = (We: Ingredient[], st: Ingredient[], ct: Ingredient[], vs: Ingredient[], fb: boolean) => {
      setBases(We);
      setSauces(st);
      setCheeses(ct);
      setVeggies(vs);
      setIsFallback(fb);
      const firstAvail = (list: Ingredient[]) =>
        list.find((e) => e.isAvailable && e.availableQuantity > 0 && e.stockStatus !== "OUT_OF_STOCK") || list[0];
      const resolve = (list: Ingredient[], id?: string, name?: string) => {
        if (id) {
          const x = list.find((o) => o._id === id);
          if (x) return x._id;
        }
        if (name) {
          const x = list.find((o) => o.name.toLowerCase() === name.toLowerCase());
          if (x) return x._id;
        }
        return firstAvail(list)?._id || "";
      };
      setBaseId((prev) => {
        const name = bases.find((z) => z._id === prev)?.name || preset?.defaultBase?.name;
        return prev ? resolve(We, prev, name) : resolve(We, preset?.defaultBase?._id || "", preset?.defaultBase?.name);
      });
      setSauceId((prev) => {
        const name = sauces.find((z) => z._id === prev)?.name || preset?.defaultSauce?.name;
        return prev ? resolve(st, prev, name) : resolve(st, preset?.defaultSauce?._id || "", preset?.defaultSauce?.name);
      });
      setCheeseId((prev) => {
        const name = cheeses.find((z) => z._id === prev)?.name || preset?.defaultCheese?.name;
        return prev ? resolve(ct, prev, name) : resolve(ct, preset?.defaultCheese?._id || "", preset?.defaultCheese?.name);
      });
      if (preset) {
        setPizzaName((n) => (n === "My Custom Artisan Pizza" ? `Customized ${preset.name}` : n));
        setVeggieIds((prev) =>
          prev.length > 0
            ? prev.map((id) => resolve(vs, id, veggies.find((x) => x._id === id)?.name)).filter(Boolean)
            : (preset.defaultVeggies || []).map((v) => resolve(vs, v._id, v.name)).filter(Boolean),
        );
      } else {
        setVeggieIds((prev) => {
          if (prev.length > 0) return prev.map((id) => resolve(vs, id, veggies.find((x) => x._id === id)?.name)).filter(Boolean);
          const avail = vs.filter((v) => v.isAvailable && v.availableQuantity > 0 && v.stockStatus !== "OUT_OF_STOCK");
          return avail.length >= 2 ? [avail[0]._id, avail[1]._id] : [];
        });
      }
    };
    (async () => {
      try {
        if (bases.length === 0) setLoading(true);
        else setSyncing(true);
        const res = await api.get<IngredientsRes>("/builder/ingredients", { timeoutMs: 4500 });
        if (alive && res && res.success && res.data && Array.isArray(res.data.bases) && res.data.bases.length > 0)
          apply(res.data.bases || BASES, res.data.sauces || SAUCES, res.data.cheeses || CHEESES, res.data.veggies || VEGGIES, false);
        else if (alive) apply(BASES, SAUCES, CHEESES, VEGGIES, true);
      } catch {
        if (alive) apply(BASES, SAUCES, CHEESES, VEGGIES, true);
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
  }, [preset, reloadKey]);

  useEffect(() => {
    if (!isFallback) return;
    let stopped = false;
    const iv = window.setInterval(async () => {
      try {
        const res = await api.get<IngredientsRes>("/builder/ingredients", { timeoutMs: 8000 });
        if (!stopped && res?.success && (res?.data?.bases?.length ?? 0) > 0) setReloadKey((k) => k + 1);
      } catch {}
    }, 8000);
    return () => {
      stopped = true;
      window.clearInterval(iv);
    };
  }, [isFallback]);

  const base = useMemo(() => bases.find((x) => x._id === baseId), [bases, baseId]);
  const sauce = useMemo(() => sauces.find((x) => x._id === sauceId), [sauces, sauceId]);
  const cheese = useMemo(() => cheeses.find((x) => x._id === cheeseId), [cheeses, cheeseId]);
  const chosenVeggies = useMemo(() => veggies.filter((x) => veggieIds.includes(x._id)), [veggies, veggieIds]);

  useEffect(() => {
    if (!baseId || !sauceId || !cheeseId) return;
    const local = builderPrice({ base, sauce, cheese, veggies: chosenVeggies });
    if (isFallback || baseId.startsWith("fb-") || sauceId.startsWith("fb-") || cheeseId.startsWith("fb-")) {
      setUnitPrice(local.unitPrice);
      setBreakdown(local.breakdown as Breakdown);
      setCalculating(false);
      return;
    }
    let alive = true;
    const t = setTimeout(async () => {
      try {
        setCalculating(true);
        const res = await api.post<PriceRes>(
          "/builder/preview-price",
          { baseId, sauceId, cheeseId, veggieIds },
          { timeoutMs: 4500 },
        );
        if (alive && res && res.success && res.data) {
          setUnitPrice(res.data.unitPrice);
          setBreakdown(res.data.breakdown);
        } else if (alive) {
          setUnitPrice(local.unitPrice);
          setBreakdown(local.breakdown as Breakdown);
        }
      } catch {
        if (alive) {
          setUnitPrice(local.unitPrice);
          setBreakdown(local.breakdown as Breakdown);
        }
      } finally {
        if (alive) setCalculating(false);
      }
    }, 150);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [isFallback, baseId, sauceId, cheeseId, veggieIds, base, sauce, cheese, chosenVeggies]);

  const anyOut = isOut(base) || isOut(sauce) || isOut(cheese) || chosenVeggies.some((v) => isOut(v));
  const hasCore = !!(base && sauce && cheese);
  const canFire = hasCore && !anyOut && ovenPhase === "idle";

  const toggleVeggie = (v: Ingredient) => {
    if (isOut(v)) {
      showToast(`${v.name} is currently out of stock.`, "warning");
      return;
    }
    setVeggieIds((prev) => (prev.includes(v._id) ? prev.filter((x) => x !== v._id) : [...prev, v._id]));
  };

  const fire = () => {
    if (!base || !sauce || !cheese) {
      showToast("Please choose a base, sauce, and cheese before firing your pizza.", "warning");
      return;
    }
    if (anyOut) {
      showToast("One or more selected ingredients are out of stock. Please swap them first.", "warning");
      return;
    }
    if (ovenPhase !== "idle") return;
    if (window.innerWidth < 1024 && stageRef.current) stageRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    clearTimers();
    setOvenPhase("baking");
    setOvenTemp(450);
    const start = performance.now();
    const from = 450;
    const to = 878;
    const dur = 1480;
    const tick = (now: number) => {
      const p = Math.min(now - start, dur) / dur;
      const eased = 1 - Math.pow(1 - p, 3);
      setOvenTemp(Math.round(from + (to - from) * eased));
      if (p < 1) raf.current = window.requestAnimationFrame(tick);
    };
    raf.current = window.requestAnimationFrame(tick);
    const t1 = window.setTimeout(() => {
      setOvenTemp(878);
      setOvenPhase("complete");
    }, 1520);
    const t2 = window.setTimeout(() => {
      addItem(
        {
          type: "custom",
          name: pizzaName.trim() || "Custom Artisan Pizza",
          base: { id: base._id, name: base.name, price: base.priceModifier || 0 },
          sauce: { id: sauce._id, name: sauce.name, price: sauce.priceModifier || 0 },
          cheese: { id: cheese._id, name: cheese.name, price: cheese.priceModifier || 0 },
          veggies: chosenVeggies.map((v) => ({ id: v._id, name: v.name, price: v.priceModifier || 0 })),
          unitPrice,
          quantity,
        },
        true,
      );
      showToast(`Fired "${pizzaName.trim() || "Custom Artisan Pizza"}" at 878°F — added to your order!`, "success");
    }, 2050);
    const t3 = window.setTimeout(() => {
      setOvenPhase("idle");
      setOvenTemp(450);
    }, 2600);
    timers.current.push(t1, t2, t3);
  };

  if (loading)
    return (
      <div className="bg-pearl min-h-[calc(100vh-140px)] flex items-center justify-center pb-24 -mb-20">
        <LoadingScreen
          isLoading
          fullScreen={false}
          message="Loading Artisan Pizza Studio..."
          subMessage="Fetching fresh dough bases, simmered sauces & cheeses"
        />
      </div>
    );

  const steps: { id: Step; tabLabel: string; countLabel: string }[] = [
    { id: "base", tabLabel: "1. Base", countLabel: `${bases.length}` },
    { id: "sauce", tabLabel: "2. Sauce", countLabel: `${sauces.length}` },
    { id: "cheese", tabLabel: "3. Cheese", countLabel: `${cheeses.length}` },
    { id: "veggie", tabLabel: "4. Veggies", countLabel: `${veggieIds.length}` },
  ];
  const veggieTotal = chosenVeggies.reduce((n, v) => n + (v.priceModifier || 0), 0);
  const chip = (color: string) =>
    `px-2 py-0.5 lg:px-3 lg:py-1 rounded-full bg-charcoal border border-burgundy/45 ${color} font-label text-[10px] lg:text-label-sm truncate max-w-[78px] sm:max-w-[110px] lg:max-w-none`;

  return (
    <div className="bg-pearl text-obsidian pb-32 -mb-20 min-h-[calc(100vh-140px)]">
      <section className="bg-obsidian text-pearl border-b border-burgundy/50 py-5 sm:py-7 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{ background: "radial-gradient(ellipse at 78% 20%, rgba(107,18,38,0.45) 0%, rgba(11,10,12,0.95) 75%)" }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[11px] font-extrabold text-champagne uppercase tracking-[0.2em] inline-flex items-center gap-1.5 glass-obsidian px-3.5 py-1 rounded-full border-champagne/40">
              <SlidersVertical className="w-3.5 h-3.5 text-crimson" />
              <span>Wood-Fired Culinary Studio</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-black text-pearl">
              Craft Your <span className="italic text-champagne">Signature</span> Pie
            </h1>
            <p className="text-xs sm:text-sm text-alabaster/85 max-w-xl">
              Layer fresh dough, simmered sauce, golden cheese, and farm vegetables on the peel — then fire it in our
              interactive stone hearth.
            </p>
          </div>
          <div className="w-full md:w-80">
            <label className="block text-[10px] font-extrabold text-champagne uppercase tracking-widest mb-1.5">
              Name Your Creation
            </label>
            <input
              type="text"
              value={pizzaName}
              onChange={(e) => setPizzaName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-charcoal border border-champagne/45 text-xs sm:text-sm font-bold text-pearl placeholder:text-alabaster/50 focus:outline-none focus:border-crimson focus:ring-2 focus:ring-crimson/25"
              placeholder="My Custom Artisan Pizza"
            />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 lg:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          <div
            ref={stageRef}
            className="lg:col-span-5 sticky top-[64px] z-30 lg:top-24 bg-obsidian/95 backdrop-blur-md text-pearl rounded-xl border border-burgundy/60 ring-1 ring-champagne/25 px-3 py-2.5 lg:p-6 shadow-2xl flex flex-col items-center gap-1.5 lg:gap-5"
          >
            <div className="w-full flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full bg-charcoal text-champagne border border-burgundy/50 font-label text-[10px] lg:text-label-sm uppercase">
                Wooden Peel Live Stage
              </span>
              <div className="flex items-center gap-1 px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full bg-crimson text-pearl font-label text-[10px] lg:text-label-sm tabular-nums shadow-crimson-glow">
                <span className="material-symbols-outlined text-xs lg:text-body-sm" aria-hidden="true">
                  thermostat
                </span>
                <span>{ovenPhase === "baking" ? `${ovenTemp}°F FIRING` : ovenPhase === "complete" ? "ORDER UP!" : "878°F READY"}</span>
              </div>
            </div>
            <div className="w-full h-[138px] lg:h-auto flex items-center justify-center">
              <PizzaStage
                size="responsive"
                baseName={base?.name}
                sauceName={sauce?.name}
                cheeseName={cheese?.name}
                veggieNames={chosenVeggies.map((v) => v.name)}
                ovenPhase={ovenPhase}
                ovenTemp={ovenTemp}
              />
            </div>
            <div className="w-full flex flex-nowrap lg:flex-wrap items-center justify-center gap-1 lg:gap-2 overflow-hidden">
              <span className={chip("text-pearl")}>{base?.name || "Choose Base"}</span>
              <span className={chip("text-pearl")}>{sauce?.name || "Choose Sauce"}</span>
              <span className={chip("text-champagne")}>{cheese?.name || "Choose Cheese"}</span>
              <span className="px-2 py-0.5 lg:px-3 lg:py-1 rounded-full bg-basil text-pearl font-label text-[10px] lg:text-label-sm tabular-nums shrink-0">
                {chosenVeggies.length} {chosenVeggies.length === 1 ? "Veggie" : "Veggies"}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-6">
            {isFallback && (
              <KitchenSyncPill
                label="Live Kitchen Syncing · Showing Artisan Pantry"
                isSyncing={syncing}
                onRefresh={() => setReloadKey((k) => k + 1)}
              />
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="tablist" aria-label="Custom pizza steps">
              {steps.map((s, i) => {
                const active = step === s.id;
                const label = s.id === "base" ? "Pizza Base" : s.id === "sauce" ? "Sauce" : s.id === "cheese" ? "Cheese" : "Veggies";
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`px-4 py-3 rounded-lg font-label text-label-sm text-left transition-colors ${active ? "bg-obsidian text-pearl border-2 border-crimson shadow-crimson-glow" : "bg-alabaster text-obsidian border border-burgundy/25 hover:border-crimson"}`}
                  >
                    <span className={`block ${active ? "text-champagne" : "text-burgundy font-bold"}`}>Step {i + 1}</span>
                    <span className="tabular-nums">
                      {label} ({s.countLabel})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="bg-alabaster rounded-xl border border-burgundy/25 p-5 sm:p-7 shadow-warm-md">
              <AnimatePresence mode="wait">
                {step === "base" && (
                  <motion.div key="step-base" {...stepMotion}>
                    <StepHeader
                      title={<>Step 1: Choose Pizza Base ({bases.length} options)</>}
                      sub="Watch each crust spin onto the wooden peel with a fresh flour-dust puff."
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {bases.map((b) => (
                        <OptionCard
                          key={b._id}
                          item={b}
                          selected={baseId === b._id}
                          onPick={() => setBaseId(b._id)}
                          priceLabel={b.priceModifier === 0 ? "Standard Included" : `+₹${b.priceModifier}`}
                        />
                      ))}
                    </div>
                    <div className="pt-2 flex justify-end">
                      <NextBtn label="Next: 2. Sauce" onClick={() => setStep("sauce")} />
                    </div>
                  </motion.div>
                )}
                {step === "sauce" && (
                  <motion.div key="step-sauce" {...stepMotion}>
                    <StepHeader
                      title={<>Step 2: Choose Sauce ({sauces.length} options)</>}
                      sub="Select a simmered base sauce to swirl smoothly onto your dough."
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {sauces.map((s) => (
                        <OptionCard
                          key={s._id}
                          item={s}
                          selected={sauceId === s._id}
                          onPick={() => setSauceId(s._id)}
                          priceLabel={s.priceModifier === 0 ? "Standard Included" : `+₹${s.priceModifier}`}
                        />
                      ))}
                    </div>
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <BackBtn label="Back to Base" onClick={() => setStep("base")} />
                      <NextBtn label="Next: 3. Cheese" onClick={() => setStep("cheese")} />
                    </div>
                  </motion.div>
                )}
                {step === "cheese" && (
                  <motion.div key="step-cheese" {...stepMotion}>
                    <StepHeader
                      title="Step 3: Choose Cheese Type"
                      sub="Sprinkle rich mozzarella, cheddar blend, or artisanal plant-based cheese."
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {cheeses.map((c) => (
                        <OptionCard
                          key={c._id}
                          item={c}
                          selected={cheeseId === c._id}
                          onPick={() => setCheeseId(c._id)}
                          priceLabel={`+₹${c.priceModifier}`}
                        />
                      ))}
                    </div>
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <BackBtn label="Back to Sauce" onClick={() => setStep("sauce")} />
                      <NextBtn label="Next: 4. Veggies" onClick={() => setStep("veggie")} />
                    </div>
                  </motion.div>
                )}
                {step === "veggie" && (
                  <motion.div key="step-veggie" {...stepMotion}>
                    <StepHeader
                      title="Step 4: Multi-Select Fresh Vegetables"
                      sub="Drop farm toppings onto your pie with playful spring physics."
                      badge={
                        <span className="text-[11px] font-extrabold text-pearl bg-basil px-3 py-1 rounded-full">
                          {veggieIds.length} Selected
                        </span>
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {veggies.map((v) => {
                        const out = isOut(v);
                        const sel = veggieIds.includes(v._id);
                        return (
                          <motion.button
                            key={v._id}
                            type="button"
                            disabled={out}
                            whileHover={out ? undefined : { y: -2 }}
                            whileTap={out ? undefined : { scale: 0.97 }}
                            onClick={() => toggleVeggie(v)}
                            className={`text-left p-3.5 rounded-2xl border transition-all flex flex-col justify-between ${out ? "bg-pearl/50 border-burgundy/40 opacity-60 cursor-not-allowed" : sel ? "bg-pearl border-2 border-crimson shadow-sm" : "bg-pearl/85 border-burgundy/25 hover:border-crimson/70"}`}
                          >
                            <div className="flex items-start justify-between gap-2 w-full">
                              <p className="font-serif font-bold text-xs sm:text-sm text-obsidian">{v.name}</p>
                              <div
                                className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${sel ? "border-crimson bg-crimson" : "border-charcoal/30"}`}
                              >
                                {sel && <Check className="w-2.5 h-2.5 text-pearl" />}
                              </div>
                            </div>
                            <div className="pt-2 mt-2 border-t border-burgundy/15 flex items-center justify-between gap-1 w-full">
                              <span className="text-[11px] font-extrabold text-burgundy">+₹{v.priceModifier}</span>
                              <StockBadge item={v} />
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <BackBtn label="Back to Cheese" onClick={() => setStep("cheese")} />
                      {hasCore && (
                        <button
                          type="button"
                          onClick={fire}
                          disabled={!canFire}
                          className="px-6 py-3 rounded-full bg-crimson hover:bg-burgundy disabled:opacity-60 text-pearl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-crimson-glow transition-all active:scale-95"
                        >
                          <Flame className="w-4 h-4" />
                          <span>{ovenPhase === "baking" ? `Firing ${ovenTemp}°F...` : "FIRE IT 878°F"}</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <aside className="bg-obsidian text-pearl rounded-xl border border-burgundy/60 ring-1 ring-champagne/30 p-5 shadow-xl flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-burgundy/40 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-champagne text-title-lg" aria-hidden="true">
                    receipt_long
                  </span>
                  <div>
                    <h3 className="font-headline text-title-lg text-champagne">Live Kitchen Ticket</h3>
                    <p className="font-body text-xs text-alabaster/80">{pizzaName.trim() || "My Custom Artisan Pizza"}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-basil text-pearl font-label text-label-sm">
                  {calculating ? "Calculating..." : isFallback ? "Studio Estimate" : "Server-Verified"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-body-sm">
                <span className="text-pearl/80">Base: {base?.name || "—"}</span>
                <span className="text-right font-bold tabular-nums">{base?.priceModifier ? `+₹${base.priceModifier}` : "Included"}</span>
                <span className="text-pearl/80">Sauce: {sauce?.name || "—"}</span>
                <span className="text-right font-bold tabular-nums">{sauce?.priceModifier ? `+₹${sauce.priceModifier}` : "Included"}</span>
                <span className="text-pearl/80">Cheese: {cheese?.name || "—"}</span>
                <span className="text-right font-bold tabular-nums">+₹{cheese?.priceModifier || 0}</span>
                <span className="text-pearl/80">
                  Veggies ({chosenVeggies.length}): {chosenVeggies.length > 0 ? chosenVeggies.map((v) => v.name).join(", ") : "None"}
                </span>
                <span className="text-right font-bold tabular-nums">+₹{veggieTotal}</span>
              </div>
              <div className="border-t border-burgundy/40 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-label text-label-lg text-pearl">Estimated Unit Total</span>
                  <span className="font-headline text-headline-md text-champagne tabular-nums">₹{unitPrice}</span>
                  <span className="text-xs text-alabaster/75">(Hearth ₹{breakdown?.basePizzaPrice ?? 199})</span>
                </div>
                {hasCore && (
                  <button
                    type="button"
                    onClick={fire}
                    disabled={!canFire}
                    className="px-6 py-2.5 rounded-full bg-crimson hover:bg-burgundy disabled:opacity-60 text-pearl font-label text-label-sm inline-flex items-center justify-center gap-2 shadow-crimson-glow transition-colors"
                  >
                    <Flame className="w-4 h-4" />
                    <span>
                      {ovenPhase === "baking" ? `Baking at ${ovenTemp}°F...` : ovenPhase === "complete" ? "ORDER UP!" : "FIRE IT 878°F"}
                    </span>
                  </button>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 z-40 glass-obsidian border-x-0 border-b-0 p-3 sm:p-4 text-pearl">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center border border-champagne/40 rounded-full bg-charcoal overflow-hidden">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 px-3 text-pearl hover:text-champagne transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-sm font-black text-pearl tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-2 px-3 text-pearl hover:text-champagne transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-black text-2xl text-champagne tabular-nums">₹{unitPrice * quantity}</span>
                <span className="text-xs text-alabaster/80">(₹{unitPrice} each)</span>
              </div>
              <span className="text-[10px] text-basil font-extrabold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                {isFallback ? "Studio Pricing Ready" : "Server-Verified Authoritative Pricing"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={fire}
            disabled={!canFire}
            className="w-full sm:w-auto py-3 px-8 rounded-full bg-crimson hover:bg-burgundy disabled:opacity-55 text-pearl font-extrabold text-sm flex items-center justify-center gap-2 shadow-crimson-glow hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Flame className="w-4 h-4" />
            <span>
              {hasCore
                ? ovenPhase === "baking"
                  ? `Firing in Hearth (${ovenTemp}°F)...`
                  : ovenPhase === "complete"
                    ? "ORDER UP!"
                    : "FIRE IT 878°F"
                : "Choose Base, Sauce & Cheese"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense>
      <Builder />
    </Suspense>
  );
}
