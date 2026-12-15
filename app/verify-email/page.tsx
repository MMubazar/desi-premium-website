"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CircleCheck, CircleX } from "lucide-react";
import { api } from "@/lib/oasis/api";
import { useAuth } from "@/lib/oasis/providers";
import AuthLayout from "@/components/oasis/account/AuthLayout";

/** Original `XM`: /verify-email?token=. */
function VerifyEmailPage() {
  const t = useSearchParams();
  const e = t.get("token");
  const { refreshUser } = useAuth();
  const [r, i] = useState(true);
  const [a, l] = useState(false);
  const [c, u] = useState("");
  const h = useRef(false);
  useEffect(() => {
    if (!e) {
      i(false);
      l(false);
      u("Missing verification token in link.");
      return;
    }
    if (h.current) return;
    h.current = true;
    (async () => {
      try {
        const m = await api.get(`/auth/verify-email?token=${e}`);
        if (m.success) {
          l(true);
          u(m.message || "Email successfully verified!");
          // Keep the signed-in session's `isEmailVerified` flag in sync (no full page reload in Next).
          refreshUser();
        } else {
          l(false);
          u(m.message || "Verification token is invalid or has expired.");
        }
      } catch (m) {
        l(false);
        u((m as Error).message || "Verification failed");
      } finally {
        i(false);
      }
    })();
  }, [e, refreshUser]);
  return (
    <AuthLayout
      eyebrow="Email Verification"
      headline="Confirm Your"
      headlineAccent="Account."
      subtitle="We validate your verification link to safeguard your account orders and saved addresses."
      backLink={{ to: "/login", label: "Back to Sign In" }}
    >
      <div className="p-6 rounded-2xl bg-alabaster border border-burgundy/25 text-center space-y-4">
        {r ? (
          <div className="space-y-4 py-6">
            <div className="w-12 h-12 border-4 border-crimson border-t-transparent rounded-full animate-spin mx-auto" />
            <h2 className="font-serif text-2xl font-black text-obsidian">Verifying Your Email...</h2>
            <p className="text-xs text-charcoal/80">Securing your Oasis Pizza account credentials.</p>
          </div>
        ) : a ? (
          <div className="space-y-4 py-2">
            <div className="w-16 h-16 rounded-full bg-basil text-pearl flex items-center justify-center mx-auto shadow-md">
              <CircleCheck className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-black text-obsidian">Account Verified!</h2>
            <p className="text-sm text-charcoal/80">{c}</p>
            <div className="pt-3 border-t border-burgundy/20">
              <Link
                href="/menu"
                className="w-full py-3.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-extrabold text-sm shadow-crimson-glow transition-all inline-flex items-center justify-center gap-2"
              >
                <span>Start Ordering Pizzas</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="w-16 h-16 rounded-full bg-burgundy text-pearl flex items-center justify-center mx-auto shadow-md">
              <CircleX className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-black text-obsidian">Verification Failed</h2>
            <p className="text-sm text-crimson font-bold">{c}</p>
            <div className="pt-3 border-t border-burgundy/20">
              <Link
                href="/login"
                className="w-full py-3 rounded-full bg-obsidian text-champagne hover:bg-burgundy font-extrabold text-xs inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Go to Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailPage />
    </Suspense>
  );
}
