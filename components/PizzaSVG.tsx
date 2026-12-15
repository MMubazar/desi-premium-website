import { BASES, CHEESES, SAUCES, VEGGIES } from "@/lib/data";

// Deterministic pseudo-random so toppings don't jump around between renders
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function Topping({ id, x, y, r, color }: { id: string; x: number; y: number; r: number; color: string }) {
  const rot = (x * 7 + y * 3) % 360;
  switch (id) {
    case "peppers":
      return <path d={`M${x - 7} ${y} q7 -9 14 0`} stroke={color} strokeWidth="3.2" fill="none" strokeLinecap="round" transform={`rotate(${rot} ${x} ${y})`} />;
    case "onions":
      return <path d={`M${x - 6} ${y + 2} a6 6 0 0 1 12 0`} stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" transform={`rotate(${rot} ${x} ${y})`} />;
    case "mushrooms":
      return (
        <g transform={`rotate(${rot} ${x} ${y})`}>
          <path d={`M${x - 6} ${y} a6 5 0 0 1 12 0 z`} fill={color} />
          <rect x={x - 2} y={y} width="4" height="5" rx="1" fill="#c9a98a" />
        </g>
      );
    case "olives":
      return <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth="2.6" />;
    case "jalapenos":
      return (
        <g>
          <circle cx={x} cy={y} r={r + 1} fill={color} />
          <circle cx={x} cy={y} r={r - 1.5} fill="#cfe8a4" />
        </g>
      );
    case "corn":
      return <circle cx={x} cy={y} r={2.4} fill={color} stroke="#c99a0a" strokeWidth=".6" />;
    case "spinach":
      return <ellipse cx={x} cy={y} rx="6" ry="3" fill={color} transform={`rotate(${rot} ${x} ${y})`} />;
    case "paneer":
      return <rect x={x - 4} y={y - 4} width="8" height="8" rx="1.5" fill={color} stroke="#d9b98a" strokeWidth=".8" transform={`rotate(${rot} ${x} ${y})`} />;
    default:
      return null;
  }
}

export default function PizzaSVG({
  base, sauce, cheese, veggies, size = 260, firing = false,
}: { base: string; sauce: string; cheese: string; veggies: string[]; size?: number; firing?: boolean }) {
  const b = BASES.find((x) => x.id === base);
  const s = SAUCES.find((x) => x.id === sauce);
  const c = CHEESES.find((x) => x.id === cheese);
  const cheeseBlobs = Array.from({ length: 14 }, (_, i) => {
    const r = rng(i + 11);
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 62;
    return { x: 100 + Math.cos(a) * d, y: 100 + Math.sin(a) * d, rx: 9 + r() * 7, ry: 7 + r() * 6 };
  });

  return (
    <svg viewBox="0 0 200 250" width={size} height={size * 1.25} className={`pizza-svg ${firing ? "firing" : ""}`} aria-label="Your pizza preview">
      <defs>
        <radialGradient id="pan" cx="50%" cy="50%" r="50%">
          <stop offset="80%" stopColor="#2a1418" />
          <stop offset="100%" stopColor="#6b1a26" />
        </radialGradient>
        <radialGradient id="crust" cx="50%" cy="45%" r="55%">
          <stop offset="70%" stopColor={b?.color ?? "#e8b46a"} />
          <stop offset="100%" stopColor="#8a4a1a" />
        </radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="0.6" /></filter>
      </defs>
      {/* handle */}
      <rect x="92" y="190" width="16" height="52" rx="6" fill="#6b1a26" />
      <circle cx="100" cy="230" r="3" fill="#1a0a0d" />
      <circle cx="100" cy="100" r="98" fill="url(#pan)" />
      <circle cx="100" cy="100" r="86" fill="url(#crust)" className="pz-crust" />
      {base === "burst" && <circle cx="100" cy="100" r="80" fill="none" stroke="#ffe7a8" strokeWidth="3" strokeDasharray="4 5" opacity=".8" />}
      <circle cx="100" cy="100" r="74" fill={s?.color ?? "#c8341f"} className="pz-layer" key={`s-${sauce}`} />
      <g className="pz-layer" key={`c-${cheese}`} filter="url(#soft)">
        {cheeseBlobs.map((bl, i) => (
          <ellipse key={i} cx={bl.x} cy={bl.y} rx={bl.rx} ry={bl.ry} fill={c?.color ?? "#fbf1d6"} opacity={cheese === "cashew" ? 0.85 : 0.95} />
        ))}
      </g>
      {veggies.map((v, vi) => {
        const def = VEGGIES.find((x) => x.id === v);
        if (!def) return null;
        const r = rng(vi * 31 + v.length * 7 + 3);
        return (
          <g key={v} className="pz-top">
            {Array.from({ length: 6 }, (_, i) => {
              const a = r() * Math.PI * 2;
              const d = 12 + Math.sqrt(r()) * 56;
              return <Topping key={i} id={v} x={100 + Math.cos(a) * d} y={100 + Math.sin(a) * d} r={3.2} color={def.color!} />;
            })}
          </g>
        );
      })}
      {/* basil garnish */}
      <path d="M96 96 q4 -8 10 -2 q-4 6 -10 2z" fill="#3c7d2c" />
      <path d="M108 110 q5 -6 9 0 q-5 5 -9 0z" fill="#3c7d2c" />
    </svg>
  );
}
