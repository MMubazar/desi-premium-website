"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CircleAlert, CircleCheck, Lock } from "lucide-react";
import { api } from "@/lib/oasis/api";
import { useToast } from "@/lib/oasis/providers";
import AuthLayout from "@/components/oasis/account/AuthLayout";

/** Original `ZM`: /reset-password?token=. */
function ResetPasswordPage() {
  const t = useSearchParams();
  const e = t.get("token");
  const { showToast: r } = useToast();
  const [i, a] = useState("");
  const [l, c] = useState("");
  const [u, h] = useState(false);
  const [p, m] = useState<string | null>(null);
  const [x, b] = useState(false);
  const y = async (j: React.FormEvent<HTMLFormElement>) => {
    j.preventDefault();
    if (!e) {
      m("Password reset token is missing from URL.");
      return;
    }
    if (i.length < 6) {
      m("Password must be at least 6 characters.");
      return;
    }
    if (i !== l) {
      m("Passwords do not match.");
      return;
    }
    h(true);
    m(null);
    try {
      const w = await api.post("/auth/reset-password", {
        token: e,
        newPassword: i,
        // The local API shim reads `password`; the original backend read `newPassword`.
        password: i,
      });
      if (w.success) {
        b(true);
        r("Password reset successful! You can now log in.", "success");
      } else m(w.message || "Failed to reset password");
    } catch (w) {
      m((w as Error).message || "Invalid or expired token");
    } finally {
      h(false);
    }
  };
  return (
    <AuthLayout
      eyebrow="Password Update"
      headline="Set a New"
      headlineAccent="Password."
      subtitle="Choose a strong password (minimum 6 characters) to regain full access to your Oasis Pizza account."
      backLink={{ to: "/login", label: "Back to Sign In" }}
    >
      <div className="space-y-1">
        <h2 className="font-headline text-2xl font-black text-obsidian">Set New Password</h2>
        <p className="font-body text-xs text-charcoal/80 font-medium">Enter and confirm your new password below.</p>
      </div>
      {p && (
        <div className="p-3 rounded-xl bg-pearl border border-burgundy text-burgundy text-xs flex items-center gap-2.5">
          <CircleAlert className="w-4 h-4 shrink-0" />
          <p className="font-bold">{p}</p>
        </div>
      )}
      {x ? (
        <div className="p-6 rounded-2xl bg-pearl border border-basil/45 space-y-4 text-center">
          <div className="w-16 h-16 rounded-full bg-basil text-pearl flex items-center justify-center mx-auto shadow-md">
            <CircleCheck className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-2xl font-black text-obsidian">Password Updated!</h3>
          <p className="text-xs text-charcoal/80">Your password has been updated securely. Sign in below to continue.</p>
          <div className="pt-2">
            <Link
              href="/login"
              className="w-full py-3.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-extrabold text-xs inline-flex items-center justify-center gap-2 shadow-crimson-glow transition-all"
            >
              <span>Sign In Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={y} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-label uppercase tracking-wider text-obsidian">New Password (min. 6 characters)</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={i}
                onChange={(j) => a(j.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson focus:ring-2 focus:ring-crimson/20 transition-all"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-label uppercase tracking-wider text-obsidian">Confirm New Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={l}
                onChange={(j) => c(j.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson focus:ring-2 focus:ring-crimson/20 transition-all"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={u}
            className="w-full py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-lg shadow-crimson-glow transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            {u ? (
              <div className="w-4 h-4 border-2 border-pearl border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Update Password</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordPage />
    </Suspense>
  );
}
