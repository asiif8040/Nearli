"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";

function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/memories";
  return raw;
}

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = safeNextPath(params.get("next"));
  const { user, loading: authLoading, signup } = useAuth();

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(nextPath);
    }
  }, [authLoading, user, router, nextPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    const res = await signup({
      name: name.trim(),
      city: city.trim() || undefined,
      email: email.trim(),
      password,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Could not create your account.");
      return;
    }
    router.replace(nextPath);
  };

  return (
    <div className="pt-28 pb-20 sm:pt-36 px-4">
      <div className="mx-auto max-w-md rounded-[32px] border border-sand bg-pure-white p-7 sm:p-10 shadow-editorial space-y-6">
        <div className="space-y-2 text-center">
          <span className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#F5D5E5]/75 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C91670]">
            <Sparkles className="h-3 w-3" />
            Keep What Matters
          </span>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-espresso">
            Create your NEARLI account.
          </h1>
          <p className="text-sm text-[#756356]">
            Protect your personal memories, letters, and Art Studio keepsakes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#756356]">
                Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Maya"
                className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-sm text-espresso focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-city" className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#756356]">
                City (optional)
              </label>
              <input
                id="signup-city"
                type="text"
                maxLength={40}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="London"
                className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-sm text-espresso focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-email" className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#756356]">
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-sm text-espresso focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#756356]">
              Password (min 8 characters)
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-sm text-espresso focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-2xl border border-[#C91670]/40 bg-[#F5D5E5]/60 px-4 py-3 text-xs font-medium text-espresso">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C91670] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(201,22,112,0.75)] transition hover:bg-[#A6115B] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating account…</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-[#756356]">
          Already have an account?{" "}
          <Link
            href={`/login?next=${encodeURIComponent(nextPath)}`}
            className="font-semibold text-[#C91670] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="pt-36 text-center text-sm text-[#756356]">Loading…</div>}>
      <SignupForm />
    </Suspense>
  );
}
