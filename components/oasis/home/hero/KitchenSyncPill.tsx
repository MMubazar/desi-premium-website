"use client";

import { RefreshCw } from "lucide-react";

/** Original: `kh` — "Live Kitchen Syncing" pill with a Refresh button. */
export default function KitchenSyncPill({
  label = "Live Kitchen Syncing · Showing Signature Menu",
  isSyncing = false,
  onRefresh,
  variant = "light",
}: {
  label?: string;
  isSyncing?: boolean;
  onRefresh?: () => void;
  variant?: "light" | "dark";
}) {
  const dark = variant === "dark";
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs shadow-warm-sm self-start border ${dark ? "bg-charcoal border-champagne/35 text-pearl" : "bg-alabaster border-burgundy/25 text-obsidian"}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-champagne opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-champagne" />
      </span>
      <span className={`font-label text-[11px] font-bold ${dark ? "text-pearl" : "text-obsidian"}`}>{label}</span>
      <button
        type="button"
        onClick={onRefresh}
        disabled={isSyncing}
        aria-label="Sync live kitchen menu"
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-[10px] font-bold transition-colors disabled:opacity-60 ${dark ? "bg-obsidian hover:bg-crimson text-champagne hover:text-pearl border border-champagne/30" : "bg-obsidian hover:bg-burgundy text-pearl"}`}
      >
        <RefreshCw className={`w-3 h-3 text-champagne ${isSyncing ? "animate-spin" : ""}`} />
        <span>{isSyncing ? "Syncing" : "Refresh"}</span>
      </button>
    </div>
  );
}
