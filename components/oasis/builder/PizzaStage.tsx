"use client";
// Ported from original `zM` — the wooden-peel pizza stage on /builder.
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Flame, Sparkles } from "lucide-react";

export type OvenPhase = "idle" | "baking" | "complete";
type Pt = { x: number; y: number };

const FLOUR = Array.from({ length: 12 }, (_t, e) => {
  const r = (e / 12) * Math.PI * 2;
  const i = 86 + (e % 3) * 14;
  return { id: e, dx: Math.cos(r) * i, dy: Math.sin(r) * i, size: e % 2 === 0 ? 4 : 2.5 };
});

const SHREDS = [
  { x: 82, y: 74, rot: 22 },
  { x: 118, y: 78, rot: -35 },
  { x: 64, y: 102, rot: 54 },
  { x: 102, y: 98, rot: -12 },
  { x: 136, y: 106, rot: 38 },
  { x: 76, y: 128, rot: -45 },
  { x: 114, y: 134, rot: 15 },
  { x: 96, y: 60, rot: -20 },
  { x: 126, y: 120, rot: 65 },
  { x: 74, y: 84, rot: 12 },
];

const EMBERS = [
  { id: 1, left: "18%", delay: 0, dur: 1.1 },
  { id: 2, left: "34%", delay: 0.25, dur: 0.95 },
  { id: 3, left: "50%", delay: 0.1, dur: 1.2 },
  { id: 4, left: "66%", delay: 0.35, dur: 1 },
  { id: 5, left: "80%", delay: 0.18, dur: 1.15 },
  { id: 6, left: "26%", delay: 0.55, dur: 1.05 },
  { id: 7, left: "60%", delay: 0.45, dur: 0.9 },
  { id: 8, left: "74%", delay: 0.7, dur: 1.1 },
];

const SMOKE = [
  { id: 1, left: "28%", delay: 0 },
  { id: 2, left: "48%", delay: 0.35 },
  { id: 3, left: "68%", delay: 0.2 },
];

const SPRING = { type: "spring" as const, stiffness: 300, damping: 20 };

const INNER: Pt[] = [
  { x: 100, y: 70 },
  { x: 130, y: 100 },
  { x: 100, y: 130 },
  { x: 70, y: 100 },
];
const OUTER: Pt[] = [
  { x: 100, y: 46 },
  { x: 140, y: 62 },
  { x: 154, y: 100 },
  { x: 138, y: 138 },
  { x: 100, y: 154 },
  { x: 62, y: 138 },
  { x: 46, y: 100 },
  { x: 62, y: 62 },
];

const SIZES = {
  sm: "w-52 h-52",
  md: "w-64 h-64",
  lg: "w-72 h-72 sm:w-80 sm:h-80 max-w-full",
  responsive: "w-[128px] h-[138px] lg:w-80 lg:h-80 max-w-full",
};

export default function PizzaStage({
  baseName = "Classic Hand-Tossed",
  sauceName = "Zesty San Marzano Marinara",
  cheeseName = "Whole Milk Mozzarella",
  veggieNames = [],
  size = "lg",
  ovenPhase = "idle",
  ovenTemp = 450,
}: {
  baseName?: string;
  sauceName?: string;
  cheeseName?: string;
  veggieNames?: string[];
  size?: keyof typeof SIZES;
  ovenPhase?: OvenPhase;
  ovenTemp?: number;
}) {
  const crust = baseName.includes("Whole Wheat")
    ? { outer: "#5F1F0A", crust: "#8B4513", inner: "#C68B59" }
    : baseName.includes("Thin Crust")
      ? { outer: "#9A6324", crust: "#DCA457", inner: "#F0E3B8" }
      : baseName.includes("Cauliflower")
        ? { outer: "#B89B6A", crust: "#E5D3B5", inner: "#F0E3B8" }
        : baseName.includes("Cheese Burst")
          ? { outer: "#B3360B", crust: "#F45907", inner: "#DCA457" }
          : { outer: "#9A4412", crust: "#C66B27", inner: "#F0E3B8" };
  const sauce = sauceName.includes("Alfredo")
    ? "#F0E3B8"
    : sauceName.includes("BBQ")
      ? "#5F1F0A"
      : sauceName.includes("Pesto")
        ? "#679B2A"
        : sauceName.includes("Peri-Peri")
          ? "#F45907"
          : "#B3360B";
  const cheese = cheeseName.includes("Cheddar")
    ? { base: "#DCA457", spots: "#B37322" }
    : cheeseName.includes("Bocconcini")
      ? { base: "#FBF5DE", spots: "#FFFFFF" }
      : cheeseName.includes("Vegan")
        ? { base: "#F0E3B8", spots: "#E5D3B5" }
        : { base: "#F7ECD0", spots: "#DCA457" };
  const sizeCls = SIZES[size];
  const done = ovenPhase === "complete";

  const topping = (name: string, pt: Pt, i: number) => {
    if (name.includes("Bell Peppers"))
      return (
        <path
          d="M -7 -4 Q 0 8 8 -2"
          fill="none"
          stroke={i % 2 === 0 ? "#679B2A" : "#B3360B"}
          strokeWidth="3.5"
          strokeLinecap="round"
          transform={`rotate(${i * 45})`}
        />
      );
    if (name.includes("Mushrooms"))
      return (
        <g transform={`translate(-6, -6) rotate(${i * 35})`}>
          <path d="M 2 8 C 2 3, 10 3, 10 8 Z" fill="#5F1F0A" />
          <rect x="5" y="8" width="2.5" height="4" fill="#E5D3B5" rx="1" />
        </g>
      );
    if (name.includes("Olives"))
      return (
        <g transform="translate(-5, -5)">
          <circle cx="5" cy="5" r="4.6" fill="#1A0A03" stroke="#5F1F0A" strokeWidth="1" />
          <circle cx="5" cy="5" r="2.1" fill={sauce} />
        </g>
      );
    if (name.includes("Jalapeños") || name.includes("Jalapenos"))
      return (
        <g transform="translate(-6, -6)">
          <circle cx="6" cy="6" r="5" fill="#679B2A" stroke="#365314" strokeWidth="1.5" />
          <circle cx="6" cy="6" r="2.4" fill={cheese.base} />
          <circle cx="5" cy="5" r="0.8" fill="#F0E3B8" />
        </g>
      );
    if (name.includes("Corn"))
      return (
        <g>
          <ellipse cx="3" cy="-2" rx="2.2" ry="1.5" fill="#DCA457" stroke="#B37322" strokeWidth="0.5" />
          <ellipse cx="-2" cy="3" rx="2.2" ry="1.5" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.5" />
        </g>
      );
    if (name.includes("Spinach"))
      return <path d="M -6 0 Q 2 -7 8 0 Q 1 6 -6 0" fill="#679B2A" opacity="0.92" transform={`rotate(${i * 70})`} />;
    if (name.includes("Sun-dried"))
      return (
        <rect
          x="-5"
          y="-2"
          width="10"
          height="4.2"
          rx="1.5"
          fill="#B3360B"
          stroke="#5F1F0A"
          strokeWidth="0.8"
          transform={`rotate(${i * 60 + 20})`}
        />
      );
    if (name.includes("Paneer"))
      return (
        <g transform={`translate(-4.5, -4.5) rotate(${i * 25})`}>
          <rect x="0" y="0" width="9" height="9" rx="1.6" fill="#F0E3B8" stroke="#DCA457" strokeWidth="1" />
          <circle cx="2.5" cy="3" r="0.7" fill="#679B2A" />
          <circle cx="6.2" cy="6.2" r="0.7" fill="#B3360B" />
        </g>
      );
    if (name.includes("Onion"))
      return (
        <path
          d="M -7 1 C -2 -6, 4 -6, 8 1"
          fill="none"
          stroke="#9D174D"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
          transform={`rotate(${i * 50})`}
        />
      );
    return (
      <circle
        cx="0"
        cy="0"
        r="3.2"
        fill={i % 2 === 0 ? "#679B2A" : "#F45907"}
        stroke="#1A0A03"
        strokeWidth="0.6"
        data-x={pt.x}
      />
    );
  };

  const spots = (name: string): Pt[] =>
    name.includes("Bell Peppers")
      ? [...INNER, ...OUTER.slice(0, 4)]
      : name.includes("Mushrooms")
        ? OUTER
        : name.includes("Olives")
          ? [...INNER, ...OUTER.slice(2, 6)]
          : name.includes("Jalapeños") || name.includes("Jalapenos")
            ? INNER
            : name.includes("Corn")
              ? [...INNER, ...OUTER]
              : name.includes("Spinach")
                ? OUTER.slice(0, 5)
                : name.includes("Sun-dried")
                  ? INNER
                  : name.includes("Paneer")
                    ? OUTER.slice(1, 6)
                    : name.includes("Onion")
                      ? OUTER
                      : INNER;

  const burn = done ? 0.85 : 0.55;

  return (
    <div className={`relative flex flex-col items-center justify-center w-full select-none ${size === "responsive" ? "py-0 lg:py-2" : "py-2"}`}>
      <div className={`relative flex items-center justify-center ${sizeCls} mx-auto group`}>
        <motion.div
          animate={{
            scale: ovenPhase === "baking" ? [1, 1.14, 1.04] : done ? 1.1 : 1,
            opacity: ovenPhase === "baking" ? 0.95 : 0.75,
          }}
          transition={{ duration: 0.7, repeat: ovenPhase === "baking" ? Infinity : 0, repeatType: "reverse" }}
          className="absolute inset-1 rounded-full bg-gradient-to-tr from-[#C81D3B]/40 via-[#D8B26E]/25 to-[#6B1226]/45 blur-2xl pointer-events-none"
        />
        <svg
          viewBox="0 0 220 265"
          className="relative z-10 w-full h-full drop-shadow-[0_20px_35px_rgba(0,0,0,0.65)] overflow-visible"
          aria-label="Interactive Custom Pizza Studio Canvas"
        >
          <defs>
            <linearGradient id="peelWood" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6B1226" />
              <stop offset="50%" stopColor="#3B0B17" />
              <stop offset="100%" stopColor="#161318" />
            </linearGradient>
            <radialGradient id="crustGrad" cx="50%" cy="50%" r="50%">
              <stop offset="68%" stopColor={crust.inner} />
              <stop offset="88%" stopColor={crust.crust} />
              <stop offset="100%" stopColor={crust.outer} />
            </radialGradient>
            <radialGradient id="cheeseGrad" cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
              <stop offset="60%" stopColor={cheese.base} stopOpacity="0.96" />
              <stop offset="100%" stopColor={cheese.spots} stopOpacity="0.88" />
            </radialGradient>
            <radialGradient id="bakedSheen" cx="50%" cy="50%" r="50%">
              <stop offset="65%" stopColor="#D8B26E" stopOpacity="0" />
              <stop offset="90%" stopColor="#C81D3B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#6B1226" stopOpacity="0.40" />
            </radialGradient>
          </defs>
          <g>
            <path
              d="M 96 205 L 124 205 L 120 256 C 120 262 100 262 100 256 Z"
              fill="url(#peelWood)"
              stroke="#D8B26E"
              strokeOpacity="0.40"
              strokeWidth="1.2"
            />
            <circle cx="110" cy="249" r="3.5" fill="#0B0A0C" stroke="#D8B26E" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx="110" cy="110" r="104" fill="url(#peelWood)" stroke="#D8B26E" strokeOpacity="0.40" strokeWidth="1.8" />
            <path d="M 35 65 Q 110 52 185 65" fill="none" stroke="#D8B26E" strokeOpacity="0.14" strokeWidth="1" />
            <path d="M 22 110 Q 110 98 198 110" fill="none" stroke="#D8B26E" strokeOpacity="0.14" strokeWidth="1" />
            <path d="M 35 155 Q 110 144 185 155" fill="none" stroke="#D8B26E" strokeOpacity="0.14" strokeWidth="1" />
          </g>
          <g transform="translate(10, 10)">
            <AnimatePresence mode="popLayout">
              <g key={`flour-${baseName}`} className="pointer-events-none">
                <motion.circle
                  cx="100"
                  cy="100"
                  r="86"
                  fill="none"
                  stroke="#F0E3B8"
                  strokeWidth="3"
                  initial={{ scale: 0.72, opacity: 0.65 }}
                  animate={{ scale: 1.16, opacity: 0 }}
                  transition={{ duration: 0.65, ease: "easeOut" }}
                  style={{ transformOrigin: "100px 100px" }}
                />
                {FLOUR.map((f) => (
                  <motion.circle
                    key={f.id}
                    cx="100"
                    cy="100"
                    r={f.size}
                    fill="#F0E3B8"
                    initial={{ x: 0, y: 0, opacity: 0.85, scale: 1 }}
                    animate={{ x: f.dx, y: f.dy, opacity: 0, scale: 0.25 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                ))}
              </g>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.g
                key={baseName}
                initial={{ scale: 0.72, rotate: -18, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0, transition: { duration: 0.14 } }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                style={{ transformOrigin: "100px 100px" }}
              >
                <circle cx="100" cy="100" r="92" fill="url(#crustGrad)" stroke={crust.outer} strokeWidth="3" />
                <ellipse cx="100" cy="12" rx="14" ry="4" fill="#1A0A03" opacity={burn} transform="rotate(-15 100 12)" />
                <ellipse cx="180" cy="80" rx="12" ry="5" fill="#1A0A03" opacity={burn} transform="rotate(35 180 80)" />
                <ellipse cx="120" cy="188" rx="16" ry="4" fill="#1A0A03" opacity={burn} transform="rotate(-5 120 188)" />
                <ellipse cx="20" cy="120" rx="14" ry="4" fill="#1A0A03" opacity={burn} transform="rotate(-40 20 120)" />
              </motion.g>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.g
                key={sauceName}
                initial={{ scale: 0.25, rotate: -65, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "100px 100px" }}
              >
                <circle cx="100" cy="100" r="76" fill={sauce} opacity="0.93" />
                <motion.path
                  d="M 100 100 m -10 0 a 10 10 0 1 0 20 0 a 22 22 0 1 0 -44 0 a 34 34 0 1 0 68 0"
                  fill="none"
                  stroke="#1A0A03"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.18"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
              </motion.g>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.g
                key={cheeseName}
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.35 }}
                style={{ transformOrigin: "100px 100px" }}
              >
                <circle cx="100" cy="100" r="71.5" fill="url(#cheeseGrad)" />
                <circle cx="85" cy="80" r="8" fill="#DCA457" opacity="0.45" />
                <circle cx="120" cy="95" r="10" fill="#DCA457" opacity="0.38" />
                <circle cx="100" cy="125" r="9" fill="#DCA457" opacity="0.42" />
                <circle cx="75" cy="115" r="7" fill="#DCA457" opacity="0.34" />
                <circle cx="125" cy="65" r="6" fill="#DCA457" opacity="0.4" />
                {SHREDS.map((c, i) => (
                  <motion.rect
                    key={i}
                    x={c.x - 3}
                    y={c.y - 1}
                    width="6.5"
                    height="2.2"
                    rx="1.1"
                    fill="#DCA457"
                    initial={{ y: -22, opacity: 0, scale: 0.5 }}
                    animate={{ y: 0, opacity: 0.92, scale: 1 }}
                    transition={{ type: "spring", stiffness: 280, damping: 20, delay: i * 0.025 }}
                    transform={`rotate(${c.rot} ${c.x} ${c.y})`}
                  />
                ))}
              </motion.g>
            </AnimatePresence>
            <AnimatePresence>
              {veggieNames.map((name) => {
                const pts = spots(name);
                return (
                  <motion.g
                    key={name}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.75, transition: { duration: 0.18 } }}
                    style={{ transformOrigin: "100px 100px" }}
                  >
                    {pts.map((pt, i) => (
                      <g key={`${name}-${i}`} transform={`translate(${pt.x}, ${pt.y})`}>
                        <motion.g
                          initial={{ y: -28, scale: 0.25, opacity: 0, rotate: -25 }}
                          animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
                          transition={{ ...SPRING, delay: Math.min(i, 6) * 0.03 }}
                          style={{ transformOrigin: "0px 0px" }}
                        >
                          {topping(name, pt, i)}
                        </motion.g>
                      </g>
                    ))}
                  </motion.g>
                );
              })}
            </AnimatePresence>
            {done && (
              <motion.circle
                cx="100"
                cy="100"
                r="92"
                fill="url(#bakedSheen)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none"
              />
            )}
            <path d="M 100 24 L 100 176" stroke="#1A0A03" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.22" />
            <path d="M 24 100 L 176 100" stroke="#1A0A03" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.22" />
          </g>
        </svg>
        <AnimatePresence>
          {ovenPhase === "baking" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              className="absolute inset-0 z-30 rounded-full overflow-hidden border-4 border-cheese/70 shadow-[0_0_50px_rgba(217,78,31,0.75)] bg-charred"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-ember via-rust/85 to-charred" />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-charred to-espresso border-r border-cheese/45"
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: "0%" }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-charred to-espresso border-l border-cheese/45"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center z-10">
                {SMOKE.map((p) => (
                  <motion.span
                    key={p.id}
                    style={{ left: p.left }}
                    className="absolute bottom-14 w-5 h-5 rounded-full bg-cream/25 blur-sm pointer-events-none"
                    animate={{ y: [-4, -120], opacity: [0, 0.55, 0], scale: [0.7, 1.8] }}
                    transition={{ duration: 1.35, repeat: Infinity, delay: p.delay, ease: "easeOut" }}
                  />
                ))}
                {EMBERS.map((p) => (
                  <motion.span
                    key={p.id}
                    style={{ left: p.left }}
                    className="absolute bottom-8 w-2 h-2 rounded-full bg-champagne shadow-[0_0_8px_#C81D3B] pointer-events-none"
                    animate={{ y: [0, -145], opacity: [0, 1, 0], scale: [0.8, 0.3] }}
                    transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: "easeOut" }}
                  />
                ))}
                <motion.div
                  animate={{ opacity: [0.75, 1, 0.8] }}
                  transition={{ duration: 0.35, repeat: Infinity }}
                  className="px-4 py-3 rounded-2xl bg-obsidian/90 border border-crimson/75 shadow-[0_0_24px_rgba(200,29,59,0.65)] space-y-1"
                >
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-champagne">
                    <Flame className="w-3.5 h-3.5 text-crimson animate-pulse" />
                    Wood-Fired Hearth
                  </div>
                  <div className="font-headline text-4xl font-black text-pearl tabular-nums tracking-tight">
                    {ovenTemp}°F
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-crimson">Blistering Crust...</p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ scale: 2, rotate: -14, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 18 }}
              className="absolute bottom-6 inset-x-0 flex justify-center z-30 pointer-events-none"
            >
              <div className="px-5 py-2 rounded-2xl bg-charred/95 border-2 border-ember shadow-ember-glow flex items-center gap-2">
                <CircleCheck className="w-4 h-4 text-basil" />
                <span className="font-headline text-lg sm:text-xl font-black tracking-wider text-cheese">ORDER UP!</span>
                <Sparkles className="w-4 h-4 text-ember" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
