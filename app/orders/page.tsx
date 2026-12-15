"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Flame, ShoppingBag } from "lucide-react";
import { api, type Order } from "@/lib/oasis/api";
import ProtectedRoute from "@/components/oasis/ProtectedRoute";
import PaymentInterrupted from "@/components/oasis/PaymentInterrupted";
import StatusBadge from "@/components/oasis/account/StatusBadge";
import { OrderListSkeleton } from "@/components/oasis/menu/MenuSkeletons";

/** Original `KM`: /orders — Order History. */
function OrderHistory() {
  const [t, e] = useState<Order[]>([]);
  const [r, i] = useState(true);
  const [a, l] = useState<string | null>(null);
  useEffect(() => {
    (async () => {
      try {
        i(true);
        const u = await api.get("/orders/my");
        if (u.success && Array.isArray(u.data)) e(u.data as Order[]);
        else l("Failed to load past orders");
      } catch (u) {
        l((u as Error).message || "Unable to retrieve order history");
      } finally {
        i(false);
      }
    })();
  }, []);
  return r ? (
    <div className="bg-pearl text-obsidian pb-24 -mb-20 min-h-[calc(100vh-140px)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-obsidian">Order History</h1>
          <p className="text-sm text-charcoal/80 mt-1">Loading your handcrafted pizza orders...</p>
        </div>
        <OrderListSkeleton />
      </div>
    </div>
  ) : (
    <div className="bg-pearl text-obsidian pb-24 -mb-20 min-h-[calc(100vh-140px)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="border-b border-burgundy/25 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-burgundy">
              <Flame className="w-3.5 h-3.5 text-crimson" />
              Your Hearth Activity
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-black text-obsidian mt-1">Order History</h1>
            <p className="text-sm text-charcoal/80 mt-1 font-medium">
              Review all previous orders and open real-time preparation & delivery tracking.
            </p>
          </div>
          <Link
            href="/menu"
            className="px-5 py-2.5 rounded-full bg-obsidian hover:bg-charcoal text-champagne text-xs font-extrabold self-start sm:self-auto transition-all border border-champagne/30"
          >
            Order Again
          </Link>
        </div>
        {a ? (
          <PaymentInterrupted variant="network" title="Could Not Load Order History" message={a} onRetry={() => window.location.reload()} />
        ) : t.length === 0 ? (
          <div className="text-center py-20 bg-alabaster rounded-xl border border-burgundy/25 p-8 space-y-4 shadow-hearth-card">
            <div className="w-20 h-20 rounded-full bg-obsidian border border-champagne/45 flex items-center justify-center mx-auto text-3xl shadow-sm">
              🍕
            </div>
            <h3 className="font-serif text-2xl font-black text-obsidian">No Orders Placed Yet</h3>
            <p className="text-sm text-charcoal/80 max-w-sm mx-auto">
              Ready for your first stone-deck pizza? Explore our craft menu or build your own creation!
            </p>
            <div className="pt-2">
              <Link
                href="/menu"
                className="px-7 py-3.5 rounded-full bg-crimson hover:bg-burgundy text-pearl text-sm font-extrabold shadow-crimson-glow transition-all inline-flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Explore Menu</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {t.map((c) => (
              <div
                className="p-6 rounded-xl bg-alabaster border border-burgundy/25 hover:border-crimson shadow-warm-sm hover:shadow-hearth-card transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                key={c._id}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-serif text-lg sm:text-xl font-black text-obsidian">#{c.orderNumber}</h3>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-xs text-charcoal/80 font-semibold">
                    {"Ordered on "}
                    {new Date(c.createdAt).toLocaleDateString()}
                    {" at"}{" "}
                    {new Date(c.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <div className="text-xs text-obsidian/85 font-medium">{c.items.map((u) => `${u.quantity}x ${u.name}`).join(" • ")}</div>
                </div>
                <div className="flex items-center justify-between md:justify-end gap-5 pt-4 md:pt-0 border-t md:border-t-0 border-burgundy/15">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] uppercase font-extrabold text-burgundy block">Total Paid</span>
                    <span className="font-serif text-2xl font-black text-obsidian tabular-nums">₹{c.totalAmount.toFixed(2)}</span>
                  </div>
                  <Link
                    href={`/orders/${c.orderNumber}`}
                    className="px-5 py-2.5 rounded-full bg-crimson hover:bg-burgundy text-pearl text-xs font-extrabold transition-all shadow-crimson-glow inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Track Live</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrderHistory />
    </ProtectedRoute>
  );
}
