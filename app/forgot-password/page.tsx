"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CircleAlert, CircleCheck, Mail } from "lucide-react";
import { api } from "@/lib/oasis/api";
import AuthLayout, { friendlyAuthError } from "@/components/oasis/account/AuthLayout";

/** Original `QM`: /forgot-password. */
export default function ForgotPasswordPage() {
  const [t, e] = useState("");
  const [r, i] = useState(false);
  const [a, l] = useState(false);
  const [c, u] = useState<string | null>(null);
  const [h, p] = useState<string | null>(null);
  const m = async (x: React.FormEvent<HTMLFormElement>) => {
    x.preventDefault();
    if (!t.trim()) return;
    i(true);
    u(null);
    try {
      const b = await api.post<{ resetToken?: string }>("/auth/forgot-password", { email: t });
      if (b.success) {
        l(true);
        if (b.resetToken) p(b.resetToken);
      } else u(b.message || "Failed to dispatch reset request");
    } catch (b) {
      u(friendlyAuthError(b));
    } finally {
      i(false);
    }
  };
  return (
    <AuthLayout
      eyebrow="Account Recovery"
      headline="Recover Your"
      headlineAccent="Access."
      subtitle="Provide your registered email address and we will issue secure password reset instructions."
      backLink={{ to: "/login", label: "Back to Sign In" }}
    >
      <div className="space-y-0.5">
        <h2 className="font-headline text-2xl sm:text-[26px] font-black text-charred leading-tight">Reset Password</h2>
        <p className="font-body text-body-sm text-espresso">Enter your email to receive a secure password reset token.</p>
      </div>
      {c && (
        <div className="p-2.5 rounded-xl bg-surface border border-rust text-rust text-xs flex items-center gap-2">
          <CircleAlert className="w-4 h-4 shrink-0" />
          <p className="font-bold">{c}</p>
        </div>
      )}
      {a ? (
        <div className="p-6 rounded-xl bg-pearl border border-basil/45 space-y-4 text-center">
          <div className="w-16 h-16 rounded-full bg-basil text-pearl flex items-center justify-center mx-auto shadow-md">
            <CircleCheck className="w-8 h-8" />
          </div>
          <h3 className="font-headline text-xl font-black text-obsidian">Reset Link Dispatched!</h3>
          <p className="font-body text-body-sm text-charcoal/80">
            {"If an account registered to "}
            <strong className="text-obsidian">{t}</strong>
            {" exists, instructions have been dispatched."}
          </p>
          {h && (
            <div className="pt-2">
              <Link
                href={`/reset-password?token=${h}`}
                className="w-full py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-sm inline-flex items-center justify-center gap-2 shadow-crimson-glow transition-colors duration-state-change"
              >
                <span>Proceed to Reset Password</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={m} className="space-y-3">
          <div className="space-y-1">
            <label className="block font-label text-label-sm uppercase text-obsidian">Registered Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={t}
                onChange={(x) => e(x.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={r}
            className="w-full py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-lg shadow-crimson-glow transition-colors duration-state-change flex items-center justify-center gap-2"
          >
            {r ? (
              <div className="w-4 h-4 border-2 border-pearl border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Send Reset Link</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
