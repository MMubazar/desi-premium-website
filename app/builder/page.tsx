"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Flame, Minus, Plus, RefreshCw, Zap } from "lucide-react";
import { useStore } from "@/lib/store";
import {
  BASES, BuilderOption, CHEESES, DEFAULT_VEGGIES, FREE_DELIVERY_THRESHOLD, SAUCES, VEGGIES, builderPrice, inr,
} from "@/lib/data";
import PizzaSVG from "@/components/PizzaSVG";

const STEPS = [
  { key: "base", label: "Pizza Base", count: BASES.length },
  { key: "sauce", label: "Sauce", count: SAUCES.length },
  { key: "cheese", label: "Cheese", count: CHEESES.length },
  { key: "veggies", label: "Veggies", count: VEGGIES.length },
] as const;

export default function BuilderPage() {
  const { addCustom, setCartOpen } = useStore();
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("My Custom Artisan Pizza");
  const [base, setBase] = useState("classic");
  const [sauce, setSauce] = useState("marinara");
  const [cheese, setCheese] = useState("mozz");
  const [veggies, setVeggies] = useState<string[]>(DEFAULT_VEGGIES);
  const [qty, setQty] = useState(1);
  const [firing, setFiring] = useState(false);
  const [temp, setTemp] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1300);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const unit = builderPrice(base, sauce, cheese, veggies);
  const total = unit * qty;

  const fire = () => {
    if (firing) return;
    setFiring(true);
    setTemp(412);
    timer.current = setInterval(() => {
      setTemp((t) => {
        const next = t + 19;
        if (next >= 878) {
          clearInterval(timer.current!);
          setTimeout(() => {
            addCustom({ name: name.trim() || "My Custom Artisan Pizza", base, sauce, cheese, veggies, qty });
            setFiring(false);
            setTemp(0);
            setCartOpen(true);
          }, 700);
          return 878;
        }
        return next;
      });
    }, 45);
  };

  const pick = (o: BuilderOption) => {
    if (step === 0) setBase(o.id);
    if (step === 1) setSauce(o.id);
    if (step === 2) setCheese(o.id);
    if (step === 3) setVeggies((v) => (v.includes(o.id) ? v.filter((x) => x !== o.id) : [...v, o.id]));
  };
  const selected = (o: BuilderOption) =>
    step === 0 ? base === o.id : step === 1 ? sauce === o.id : step === 2 ? cheese === o.id : veggies.includes(o.id);

  const opts = step === 0 ? BASES : step === 1 ? SAUCES : step === 2 ? CHEESES : VEGGIES;
  const titles = [
    ["Step 1: Choose Pizza Base (5 options)", "Watch each crust spin onto the wooden peel with a fresh flour-dust pull."],
    ["Step 2: Choose Sauce (5 options)", "Select a simmered base sauce to swirl smoothly onto your dough."],
    ["Step 3: Choose Cheese Type", "Sprinkle rich mozzarella, cheddar blend, or artisan plant-based cheese."],
    ["Step 4: Multi-Select Fresh Vegetables", "Drop farm-fresh toppings onto your pie with playful spring physics."],
  ];
  const bName = BASES.find((x) => x.id === base)!.name;
  const sName = SAUCES.find((x) => x.id === sauce)!.name;
  const cName = CHEESES.find((x) => x.id === cheese)!.name;

  if (loading) {
    return (
      <div className="page-light builder-loading">
        <div className="bl-card">
          <div className="bl-oven"><Flame size={34} /></div>
          <span className="mono-label gold">Wood-Fired Artisanal Kitchen</span>
          <h2 className="display light">Loading Artisan Pizza Studio…</h2>
          <p>Firing up fresh dough bases, simmered sauces & cheeses</p>
          <div className="bl-bar"><div /></div>
          <div className="bl-meta"><span>Syncing kitchen inventory</span><span>878°F warming</span></div>
        </div>
      </div>
    );
  }

  return (
    <div className="builder">
      <section className="b-hero">
        <div className="wrap b-hero-inner">
          <div>
            <span className="pill pill-red-outline mono">♨ Wood-Fired Culinary Studio</span>
            <h1 className="b-title">Craft Your <em>Signature</em> Pie</h1>
            <p>Layer fresh dough, simmered sauce, golden cheese, and farm vegetables on the peel — then fire it in our interactive stone hearth.</p>
          </div>
          <div className="b-name">
            <label className="mono-label">Name Your Creation</label>
            <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
      </section>

      <section className="page-light b-main">
        <div className="wrap b-grid">
          <div className="b-stage-col">
            <div className={`b-stage ${firing ? "hot" : ""}`}>
              <div className="b-stage-head">
                <span className="mono-label">Wooden Peel Live Stage</span>
                <span className="chip-red"><Zap size={10} /> {firing ? `${temp}°F Firing` : "878°F Ready"}</span>
              </div>
              <div className="b-pizza">
                {firing ? (
                  <div className="fire-ring">
                    <div className="fire-glow" />
                    <div className="temp-box">
                      <span className="mono-label gold">Wood-Fired Hearth</span>
                      <strong>{temp}°F</strong>
                      <small>{temp >= 878 ? "Perfect leopard char!" : "Blistering crust…"}</small>
                    </div>
                  </div>
                ) : (
                  <PizzaSVG base={base} sauce={sauce} cheese={cheese} veggies={veggies} size={250} />
                )}
              </div>
              <div className="b-summary">
                <span>{bName}</span>
                <span>{sName}</span>
                <span className="gold">{cName}</span>
                <span className="chip-green">{veggies.length} {veggies.length === 1 ? "Veggie" : "Veggies"}</span>
              </div>
            </div>
          </div>

          <div className="b-steps-col">
            <div className="sync-pill light">
              <span className={`dot-gold ${syncing ? "pulse" : ""}`} />
              <span>Live Kitchen Syncing · Showing Artisan Pantry</span>
              <button onClick={() => { setSyncing(true); setTimeout(() => setSyncing(false), 900); }}>
                <RefreshCw size={10} className={syncing ? "spin" : ""} /> Refresh
              </button>
            </div>
            <div className="b-tabs">
              {STEPS.map((s, i) => (
                <button key={s.key} className={step === i ? "on" : ""} onClick={() => setStep(i)}>
                  <small>Step {i + 1}</small>
                  <strong>{s.label} ({i === 3 ? veggies.length : s.count})</strong>
                </button>
              ))}
            </div>
            <div className="b-panel" key={step}>
              <div className="b-panel-head">
                <div>
                  <h3>{titles[step][0]}</h3>
                  <p>{titles[step][1]}</p>
                </div>
                {step === 3 ? (
                  <span className="chip-green">{veggies.length} Selected</span>
                ) : (
                  <span className="chip-gold">Pick 1 Required</span>
                )}
              </div>
              <div className={`b-opts ${step === 3 ? "three" : ""}`}>
                {opts.map((o) => {
                  const on = selected(o);
                  return (
                    <button key={o.id} className={`b-opt ${on ? "on" : ""}`} onClick={() => pick(o)}>
                      <div className="b-opt-top">
                        <strong>{o.name}</strong>
                        <span className={`radio ${on ? "on" : ""}`}>{on && step === 3 ? <Check size={9} /> : null}</span>
                      </div>
                      {o.desc && <p>{o.desc}</p>}
                      <div className="b-opt-foot">
                        <span className={o.price === 0 ? "std" : ""}>{o.price === 0 ? "Standard Included" : `+₹${o.price}`}</span>
                        <span className="instock">In Stock</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="b-panel-nav">
                {step > 0 ? (
                  <button className="btn btn-ghost-light sm" onClick={() => setStep(step - 1)}>
                    <ChevronLeft size={12} /> Back to {STEPS[step - 1].label.replace("Pizza ", "")}
                  </button>
                ) : <span />}
                {step < 3 ? (
                  <button className="btn btn-black sm" onClick={() => setStep(step + 1)}>
                    Next: {STEPS[step + 1].label.replace("Pizza ", "")} <ChevronRight size={12} />
                  </button>
                ) : (
                  <button className="btn btn-red sm" onClick={fire} disabled={firing}>
                    <Flame size={12} /> {firing ? `Firing ${temp}°F…` : "Fire It 878°F"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="b-bar">
        <div className="wrap b-bar-inner">
          <div className="b-bar-left">
            <div className="stepper dark">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Minus size={12} /></button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty + 1)} aria-label="Increase"><Plus size={12} /></button>
            </div>
            <div>
              <strong className="b-price">{inr(total)}</strong> <small>({inr(unit)} each)</small>
              <small className="green block">{total >= FREE_DELIVERY_THRESHOLD ? "Free delivery unlocked" : `Add ${inr(FREE_DELIVERY_THRESHOLD - total)} for free delivery`}</small>
            </div>
          </div>
          <button className="btn btn-red" onClick={fire} disabled={firing}>
            <Flame size={14} /> {firing ? `Firing ${temp}°F…` : "Fire It 878°F"}
          </button>
        </div>
      </div>
    </div>
  );
}
