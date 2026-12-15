"use client";
import { ArrowRight, RefreshCw, ShieldCheck } from "lucide-react";

export type PaymentInterruptedProps = {
  variant?: "network" | "payment";
  title?: string;
  message?: string;
  onRetry?: () => void;
  onSecondaryAction?: () => void;
  secondaryLabel?: string;
  preservedItemsCount?: number;
};

/** Original `mg`: payment-interrupted / API-offline recovery card. */
export default function PaymentInterrupted({
  variant = "network",
  title,
  message,
  onRetry,
  onSecondaryAction,
  secondaryLabel = "Browse Signature Menu",
  preservedItemsCount,
}: PaymentInterruptedProps) {
  if (variant === "payment")
    return (
      <article className="bg-obsidian text-pearl rounded-xl border-2 border-burgundy/60 shadow-hearth-card p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-champagne text-obsidian font-label text-label-sm uppercase">
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                gpp_maybe
              </span>
              <span>Payment Window Interrupted</span>
            </span>
            <span className="font-label text-label-sm text-champagne">Razorpay Safe Abort</span>
          </div>
          <div className="space-y-2">
            <h2 className="font-headline text-headline-md text-pearl">{title || "Payment Cancelled or Timed Out"}</h2>
            <p className="font-body text-body-md text-pearl/85 text-pretty">
              {message ||
                "Your Razorpay test payment was not completed. No charges were captured and your customized cart items remain locked and ready."}
            </p>
          </div>
          <div className="bg-charcoal rounded-lg p-4 border border-champagne/30 flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-champagne shrink-0" />
            <div className="text-xs space-y-0.5">
              <p className="font-label text-pearl font-bold">Zero Inventory Deducted</p>
              <p className="text-alabaster/85">Server stock deduction only runs after verified HMAC-SHA256 payment signature.</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-burgundy/40">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-lg shadow-crimson-glow transition-colors duration-state-change"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Razorpay Checkout</span>
            </button>
          )}
          {onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-charcoal hover:bg-burgundy/50 text-pearl border border-champagne/40 font-label text-label-lg transition-colors duration-state-change"
            >
              <span>{secondaryLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </article>
    );

  return (
    <article className="bg-alabaster rounded-xl border-2 border-burgundy/35 shadow-hearth-card p-6 sm:p-8 flex flex-col justify-between gap-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-burgundy text-pearl font-label text-label-sm uppercase">
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              wifi_off
            </span>
            <span>API Offline / Timeout</span>
          </span>
          <span className="font-label text-label-sm text-charcoal/80">Safe Retry</span>
        </div>
        <div className="space-y-2">
          <h2 className="font-headline text-headline-md text-obsidian">{title || "Unable to Reach Kitchen Server"}</h2>
          <p className="font-body text-body-md text-charcoal/85 text-pretty">
            {message ||
              "We could not reach the Oasis Pizza server right now. Your cart and delivery address remain saved locally."}
          </p>
        </div>
        {typeof preservedItemsCount === "number" && (
          <div className="bg-pearl rounded-lg p-4 border border-burgundy/20 flex items-center justify-between gap-3">
            <span className="font-label text-label-sm text-charcoal/80 uppercase">Cart Status</span>
            <span className="font-label text-label-lg text-basil">
              Preserved ({preservedItemsCount} {preservedItemsCount === 1 ? "item" : "items"})
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-burgundy/15">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-lg shadow-crimson-glow transition-colors duration-state-change"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Connection</span>
          </button>
        )}
        {onSecondaryAction && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-obsidian hover:bg-charcoal text-pearl font-label text-label-lg transition-colors duration-state-change"
          >
            <span>{secondaryLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  );
}
