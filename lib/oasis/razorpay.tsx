"use client";

/**
 * Razorpay checkout wrapper with the same surface as `new window.Razorpay(options)`.
 * Real keys → official checkout.js. Local test orders → a Razorpay-style test popup
 * whose payment is settled and signed by /api/oasis/payments/test-pay.
 */
import { useState } from "react";
import { createRoot, type Root } from "react-dom/client";

export type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
export type RazorpayOptions = {
  key: string;
  amount: number;
  currency?: string;
  name: string;
  description?: string;
  image?: string;
  order_id: string;
  handler: (r: RazorpayResponse) => void;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
};
type FailedEvent = { error: { description: string; code?: string } };
export type RazorpayInstance = { open: () => void; on: (ev: "payment.failed", cb: (e: FailedEvent) => void) => void };

declare global {
  interface Window {
    Razorpay?: new (o: RazorpayOptions) => RazorpayInstance;
  }
}

function loadScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((res) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => res(true);
    s.onerror = () => res(false);
    document.body.appendChild(s);
  });
}

export async function createRazorpay(options: RazorpayOptions): Promise<RazorpayInstance> {
  if (!options.order_id.startsWith("order_test_")) {
    const ok = await loadScript();
    if (!ok || !window.Razorpay) throw new Error("Razorpay payment gateway SDK failed to load. Please check your internet connection.");
    return new window.Razorpay(options);
  }
  let failed: ((e: FailedEvent) => void) | null = null;
  return {
    on: (_ev, cb) => {
      failed = cb;
    },
    open: () => {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const root: Root = createRoot(host);
      const close = () => {
        root.unmount();
        host.remove();
      };
      root.render(
        <TestGateway
          options={options}
          onClose={() => {
            close();
            options.modal?.ondismiss?.();
          }}
          onSuccess={(r) => {
            close();
            options.handler(r);
          }}
          onFailed={(msg) => failed?.({ error: { description: msg, code: "BAD_REQUEST_ERROR" } })}
        />,
      );
    },
  };
}

function TestGateway({
  options,
  onClose,
  onSuccess,
  onFailed,
}: {
  options: RazorpayOptions;
  onClose: () => void;
  onSuccess: (r: RazorpayResponse) => void;
  onFailed: (msg: string) => void;
}) {
  const [method, setMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [upi, setUpi] = useState("success@razorpay");
  const [card, setCard] = useState("4111 1111 1111 1111");
  const [bank, setBank] = useState("HDFC");
  const [state, setState] = useState<"idle" | "processing" | "success" | "error">("idle");
  const [err, setErr] = useState("");
  const amount = (options.amount / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });

  const pay = async (forceFail = false) => {
    const fail = forceFail || (method === "upi" && upi.trim().toLowerCase() === "failure@razorpay") || (method === "card" && card.replace(/\s/g, "") === "4000000000000002");
    setState("processing");
    await new Promise((r) => setTimeout(r, 1400));
    const res = await fetch("/api/oasis/payments/test-pay", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ orderId: options.order_id, fail }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setErr(data.message || "Payment failed");
      setState("error");
      onFailed(data.message || "Payment failed");
      return;
    }
    setState("success");
    await new Promise((r) => setTimeout(r, 900));
    onSuccess({ razorpay_order_id: data.razorpay_order_id, razorpay_payment_id: data.razorpay_payment_id, razorpay_signature: data.razorpay_signature });
  };

  const tab = (id: typeof method, label: string) => (
    <button
      onClick={() => setMethod(id)}
      className={`flex-1 rounded-lg border-2 py-2.5 text-xs font-bold transition ${method === id ? "border-[#3366ff] bg-[#f2f5ff] text-[#3366ff]" : "border-neutral-200 text-neutral-700"}`}
    >
      {label}
    </button>
  );
  const input = "w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-[#3366ff]";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" data-lenis-prevent>
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-2xl">
        <div className="flex items-center gap-3 bg-gradient-to-br from-[#0b2a6f] to-[#3366ff] p-5 text-white">
          <div className="flex-1">
            <span className="rounded bg-[#ffcc00] px-1.5 py-0.5 text-[9px] font-extrabold tracking-widest text-neutral-900">TEST MODE</span>
            <p className="mt-1 text-base font-bold">{options.name}</p>
            <p className="text-[11px] opacity-80">{options.description}</p>
          </div>
          <p className="text-xl font-extrabold">{amount}</p>
          {state === "idle" || state === "error" ? (
            <button onClick={onClose} className="ml-1 rounded-full p-1 hover:bg-white/15" aria-label="Close">
              ✕
            </button>
          ) : null}
        </div>
        {state === "processing" || state === "success" ? (
          <div className="flex flex-col items-center gap-4 px-6 py-12 text-sm font-semibold">
            {state === "processing" ? (
              <>
                <span className="h-10 w-10 animate-spin rounded-full border-4 border-[#e5ebff] border-t-[#3366ff]" />
                Processing payment…
              </>
            ) : (
              <>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-green-500 text-2xl text-white">✓</span>
                Payment successful!
              </>
            )}
          </div>
        ) : (
          <div className="p-5">
            <p className="text-xs text-neutral-500">Paying as {options.prefill?.contact || options.prefill?.email || "guest"}</p>
            <div className="mt-3 flex gap-2">
              {tab("upi", "UPI")}
              {tab("card", "Card")}
              {tab("netbanking", "NetBanking")}
            </div>
            <div className="mt-4 space-y-2">
              {method === "upi" && (
                <>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-600">UPI ID</label>
                  <input className={input} value={upi} onChange={(e) => setUpi(e.target.value)} />
                  <p className="text-[11px] text-neutral-500">Use success@razorpay or failure@razorpay</p>
                </>
              )}
              {method === "card" && (
                <>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-600">Card number</label>
                  <input className={input} value={card} onChange={(e) => setCard(e.target.value)} />
                  <div className="grid grid-cols-2 gap-2">
                    <input className={input} defaultValue="12/30" aria-label="Expiry" />
                    <input className={input} defaultValue="123" aria-label="CVV" />
                  </div>
                  <p className="text-[11px] text-neutral-500">4111 1111 1111 1111 succeeds · 4000 0000 0000 0002 fails</p>
                </>
              )}
              {method === "netbanking" && (
                <div className="grid grid-cols-2 gap-2">
                  {["HDFC", "ICICI", "SBI", "Axis"].map((b) => (
                    <button
                      key={b}
                      onClick={() => setBank(b)}
                      className={`rounded-lg border-2 py-3 text-xs font-bold ${bank === b ? "border-[#3366ff] text-[#3366ff]" : "border-neutral-200"}`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {state === "error" && <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600">{err}</p>}
            <button onClick={() => pay(false)} className="mt-5 w-full rounded-lg bg-[#3366ff] py-3 text-sm font-bold text-white hover:bg-[#2952cc]">
              Pay {amount}
            </button>
            <button onClick={() => pay(true)} className="mt-2 w-full text-center text-[11px] text-neutral-500 underline">
              Simulate failed payment
            </button>
          </div>
        )}
        <p className="border-t border-neutral-100 py-2.5 text-center text-[10px] text-neutral-400">🔒 Secured by Razorpay · Test credentials only</p>
      </div>
    </div>
  );
}
